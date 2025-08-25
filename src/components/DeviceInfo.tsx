"use client";

import { toast } from "sonner";
import { useTransition, useState, useEffect } from "react";
import { Smartphone, Battery, Cpu, MemoryStick, Calendar } from "lucide-react";

interface Props {
  ip: string;
  port: string;
  deviceId: string;
}

interface DeviceInfo {
  deviceName: string;
  cpu: string;
  ram: string;
  battery: { level: string; status: string };
  lastUpdate: string;
}

export default function DeviceInfo({ ip, port, deviceId }: Props) {
  const [isPending, startTransition] = useTransition();
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDeviceInfo = () => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/device-infos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ip, port, deviceId }),
        });

        const data = await res.json();

        if (res.ok) {
          setDeviceInfo(data.message);
          setError(null);
        } else {
          setError(data.error);
          toast.error(`Failed to fetch device info: ${data.error}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        setError(errorMessage);
        toast.error(errorMessage);
      }
    });
  };

  useEffect(() => {
    fetchDeviceInfo(); // Initial fetch
    const interval = setInterval(fetchDeviceInfo, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval); // Cleanup on unmount
  }, [ip, port, deviceId]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-gray-100 rounded-lg shadow-md">
      
      {deviceInfo && (
        <div className="grid grid-cols-1 gap-4">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-gray-600" />
            <span>
              <strong>Device Name:</strong> {deviceInfo.deviceName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-gray-600" />
            <span>
              <strong>CPU:</strong> {deviceInfo.cpu}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MemoryStick className="h-5 w-5 text-gray-600" />
            <span>
              <strong>RAM:</strong> {deviceInfo.ram}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Battery className="h-5 w-5 text-gray-600" />
            <span>
              <strong>Battery:</strong> {deviceInfo.battery.level}% (
              {deviceInfo.battery.status})
            </span>
          </div>
         
        </div>
      )}
    </div>
  );
}