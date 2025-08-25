"use client";

import { toast } from "sonner";
import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Power, RotateCw } from "lucide-react";

interface Props {
  ip: string;
  port: string;
  deviceId: string;
  className?: string;
}

export default function DeviceActions({ ip, port, deviceId, className }: Props) {
  const [isPending, startTransition] = useTransition();
  const [isLocked, setIsLocked] = useState(false);
  const router = useRouter();

  const handleDeviceCommand = (
    ip: string,
    port: string,
    command: "reboot" | "shutdown",
    deviceId: string,
  ) => {
    startTransition(async () => {
      const actionText = command === "reboot" ? "rebooting" : "shutting down";

      try {
        const res = await fetch("/api/device-control", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ip, port, command, deviceId }),
        });

        const data = await res.json();

        if (res.ok) {
          // Show immediate toast
          toast.info(`Device is ${actionText}...`);

          // Lock the page with full blur
          setIsLocked(true);

          // Wait 5 seconds
          setTimeout(() => {
            router.back(); // Go back to previous page
          }, 5000);
        } else {
          toast.error(`Failed to ${command}: ${data.error}`);
        }
      } catch (error) {
        toast.error("Something went wrong");
      }
    });
  };

  return (
    <div className={`flex items-center gap-4${className ? ` ${className}` : ""}`}>
      {isLocked && (
        <div className="fixed inset-0 z-50 bg-white/30 backdrop-blur-sm" />
      )}

      <div className="flex items-center gap-4">
        <button
          onClick={() => handleDeviceCommand(ip, port, "shutdown", deviceId)}
          disabled={isPending || isLocked}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          <Power className="h-4 w-4" />
          Shutdown
        </button>
        <button
          onClick={() => handleDeviceCommand(ip, port, "reboot", deviceId)}
          disabled={isPending || isLocked}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          <RotateCw className="h-4 w-4" />
          Reboot
        </button>
      </div>
    </div>
  );
}
