"use client";

import { useState } from "react";
import DeviceStatistics from "@/components/DeviceStatistics";
import DisconnectButton from "@/components/DisconnectDev";
import DeviceActions from "@/components/DeviceActions";

interface ManageDeviceClientProps {
  ip: string;
  port: string;
  deviceId: string;
}

export default function ManageDeviceClient({ ip, port, deviceId }: ManageDeviceClientProps) {
  const [showStatistics, setShowStatistics] = useState(false);

  return (
    <div className="space-y-6">
      {/* Buttons Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <DeviceActions
          ip={ip}
          port={port}
          deviceId={deviceId}
          className="w-full sm:w-auto px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-200"
        />
        <DisconnectButton

          ip={ip}
          port={port}
          deviceId={deviceId}
        />
        <button           
        className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition duration-200 ease-in-out"
          onClick={() => setShowStatistics(!showStatistics)}
        >
          {showStatistics ? "Hide Statistics" : "Show Statistics"}
        </button>
      </div>

      {/* Statistics Section */}
      {showStatistics && (
        <section className="mt-6 p-6 bg-white rounded-xl shadow-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700 w-full max-w-none flex justify-center">
          <div className="w-full max-w-6xl">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Device Statistics Overview</h2>
            <div className="w-full max-w-6xl">
              <DeviceStatistics ip={ip} port={port} deviceId={deviceId} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}