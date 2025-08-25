import { Metadata } from "next";
import { getDeviceById } from "@/lib/data";
import { notFound } from "next/navigation";
import BackButton from "@/components/ui-elements/BackButton";
import { Smartphone } from "lucide-react";
import DeviceDashboard from "@/components/Data";
import AppManagement from "@/components/app_manager";
import DeviceInfo from "@/components/DeviceInfo";
import ManageDeviceClient from "@/components/ManageDeviceClient"; // Import client component

export const metadata: Metadata = {
  title: "Manage Device",
};

interface PageProps {
  params: {
    id: string;
  };
}

function toPlainObject<T = any>(doc: any): T {
  return JSON.parse(JSON.stringify(doc));
}

export default async function ManageDevicePage({ params }: PageProps) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  const rawDevice = await getDeviceById(id);
  if (!rawDevice) return notFound();

  const device = toPlainObject(rawDevice);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-900 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Header: Back */}
        <div className="flex items-center justify-between">
          <BackButton className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm hover:bg-gray-100 hover:text-black dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:hover:text-white" />
        </div>

        {/* Device Info Card */}
        <section className="rounded-2xl border border-gray-100 bg-white p-8 shadow-xl dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-start justify-between">
            {/* Left: Device Icon and Info */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <Smartphone className="h-8 w-8 text-gray-700 dark:text-gray-300" />
                <span
                  className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-green-500"
                  title="Connected"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {device.name}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {device.ipaddress}:{device.connexionport}
                </p>
              </div>
            </div>

            {/* Right: Device Actions, Disconnect, and Statistics Button */}
            <ManageDeviceClient
              ip={device.ipaddress}
              port={device.connexionport}
              deviceId={device._id}
            />
          </div>
        </section>

        {/* Applications Management Section */}
        <section className="mt-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Applications Management
          </h2>
          <AppManagement />
        </section>

        {/* Device Dashboard Section */}
        <section className="mt-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Device Dashboard
          </h2>
          <DeviceDashboard />
        </section>

        {/* Device Info Section */}
        <section className="mt-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Additional Device Info
          </h2>
          <DeviceInfo
            ip={device.ipaddress}
            port={device.connexionport}
            deviceId={device._id}
          />
        </section>
      </div>
    </main>
  );
}