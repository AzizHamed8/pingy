"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  ip: string;
  port: string;
  deviceId: string;
};

export default function DisconnectButton({ ip, port, deviceId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDisconnect = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/devices/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip, port, deviceId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Disconnection failed");
      }

      alert("Device disconnected and status updated");
      router.back();
    } catch (err: any) {
      alert(err.message || "Error disconnecting device");
      console.error("ADB disconnect error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDisconnect}
      disabled={loading}
      aria-live="polite"
      className="relative flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-all duration-300 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white dark:focus:ring-indigo-400"
    >
      {loading && (
        <svg
          className="h-5 w-5 animate-spin text-gray-600 dark:text-gray-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          ></path>
        </svg>
      )}
      {loading ? "Disconnecting..." : "Disconnect"}
    </button>
  );
}
