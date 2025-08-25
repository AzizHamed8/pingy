"use client";
import { useState, useEffect } from "react";
import { Trash2, Smartphone, Plus, Pencil, Server, Repeat } from "lucide-react";
import { Environment } from "@/types/environments";
import { toast } from "sonner";
import MoveDeviceModal from "@/components/ui-elements/MoveDeviceModal";
import useSWR, { mutate } from "swr";
import AddDeviceModal from "@/components/AddDeviceModal";
import PairDeviceModal from "@/components/PairDeviceModal";
import EditDeviceModal from "./ui-elements/EditDevModal";
import { io, Socket } from "socket.io-client";

type Device = {
  _id: string;
  name: string;
  ipaddress: string;
  connexionport: number;
  environmentId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  status: "paired" | "unpaired" | "connected" | "unreachable" | "reachable";
};

type Props = {
  environment: Environment;
  initialDevices: Device[];
};

export default function EnvironmentPage({
  environment,
  initialDevices,
}: Props) {
  const [devices, setDevices] = useState<Device[]>(initialDevices);
  const [openModal, setOpenModal] = useState(false);
  const [openPairModal, setOpenPairModal] = useState(false);
  const [selectedDeviceIp, setSelectedDeviceIp] = useState<string>("");
  const [editModal, setEditModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const { data: environments } = useSWR("/api/environments");

  useEffect(() => {
    // Initialize Socket.IO connection
    const socket = io({
      path: "/socket.io",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      randomizationFactor: 0.5,
    });

    // Connection event handlers
    socket.on("connect", () => {
      console.log("Socket.IO connected");
      toast.success("Real-time updates connected");
    });

    socket.on("connect_error", (error) => {
      console.error("Socket.IO connection error:", error);
      toast.error("Real-time updates connection error");
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket.IO disconnected:", reason);
      toast.error("Real-time updates disconnected");
    });

    // Listen for device status updates
    socket.on("status_update", (update) => {
      console.log("Received status update:", update);
      setDevices((prevDevices) =>
        prevDevices.map((device) =>
          device._id === update.deviceId
            ? { ...device, status: update.status }
            : device,
        ),
      );
      toast.info(`${update.name} status: ${update.status}`);
    });

    // Cleanup on unmount
    return () => {
      console.log("Cleaning up Socket.IO connection");
      socket.disconnect();
    };
  }, []); // Empty dependency array since we want this to run once on mount

  const refreshDevices = async () => {
    try {
      // First run the device status check
      await fetch("/api/check-device-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ environmentId: environment._id }),
      });

      // Then get the updated devices
      const response = await fetch(
        `/api/devices/all?environmentId=${environment._id}`,
      );
      const data = await response.json();
      setDevices(data);
    } catch (error) {
      console.error("Error refreshing devices:", error);
      toast.error("Failed to refresh devices");
    }
  };

  const connectToDevice = async (ip: string, port: number) => {
    try {
      const response = await fetch("/api/connect-device", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip, port }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("✅ Device connected!");
        refreshDevices();
      } else {
        toast.error("❌ Failed to connect: " + data.output);
      }
    } catch (err) {
      toast.error("❌ Error connecting to device.");
    }
  };

  const handleDelete = async (deviceId: string, version: number) => {
    try {
      const response = await fetch(`/api/devices/${deviceId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version }),
      });

      if (response.ok) {
        toast.success("Device deleted successfully ✅");
        setTimeout(() => window.location.reload(), 1500);
      } else if (response.status === 409) {
        toast.error("Version mismatch! Please refresh the page.");
      } else {
        toast.error("Failed to delete the device.");
      }
    } catch (err) {
      toast.error("An error occurred.");
    }
  };

  const handleEditClick = (device: Device) => {
    setSelectedDevice(device);
    setEditModal(true);
  };
  const fetcher = (url: string) => fetch(url).then((res) => res.json());

  const { data: environmentList } = useSWR("/api/getEnvironments", fetcher);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-12">
      {/* ✨ Header */}
      <div className="relative flex flex-wrap items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-blue-400 via-blue-600 to-blue-800 px-6 py-5 shadow-lg">
        <div className="flex items-center gap-3">
          <Server className="h-6 w-6 text-white" />
          <div>
            <h1 className="text-xl font-semibold text-white">
              Devices in{" "}
              <span className="underline decoration-white/30">
                {environment.name}
              </span>
            </h1>
            <p className="text-sm text-white/80">
              Manage your connected devices with ease.
            </p>
          </div>
        </div>

        <button
          onClick={() => setOpenModal(true)}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-2 text-sm font-medium text-white backdrop-blur transition-all hover:bg-white/20 hover:text-white dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:hover:text-white"
        >
          <Plus className="h-4 w-4" />
          Add Device
        </button>
      </div>

      {/* 🧠 Device List */}
      <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:text-white">
        {devices.length === 0 ? (
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            No devices added yet.
          </p>
        ) : (
          <ul className="scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 max-h-[500px] divide-y divide-gray-100 overflow-y-auto pr-1 dark:divide-gray-700">
            {devices.map((device) => (
              <li
                key={device._id}
                className="group flex flex-wrap items-center justify-between gap-4 px-1 py-4 transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Smartphone className="h-6 w-6 text-gray-700 group-hover:text-indigo-600 dark:text-gray-300 dark:group-hover:text-indigo-400" />
                    <span
                      className={`absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white ${
                        device.status === "unreachable"
                          ? "bg-gray-400"
                          : device.status === "reachable"
                            ? "bg-red-300"
                            : device.status === "paired"
                              ? "bg-orange-500"
                              : device.status === "connected"
                                ? "bg-green-600"
                                : "bg-gray-300"
                      }`}
                      title={device.status}
                    />
                  </div>

                  <div>
                    <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                      {device.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {device.ipaddress}:{device.connexionport}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {/* Pair */}
                  <button
                    onClick={() => {
                      setOpenPairModal(true);
                      setSelectedDeviceIp(device.ipaddress);
                    }}
                    disabled={device.status === "paired"}
                    className={`rounded-md px-3 py-1.5 font-medium shadow transition-all ${
                      device.status === "reachable"
                        ? "bg-blue-500 text-white hover:bg-blue-600"
                        : "cursor-not-allowed bg-gray-200 text-gray-400 dark:cursor-not-allowed dark:bg-gray-600 dark:text-gray-300"
                    }`}
                  >
                    Pair
                  </button>

                  {/* Connect */}
                  <button
                    onClick={() =>
                      connectToDevice(device.ipaddress, device.connexionport)
                    }
                    disabled={device.status === "unpaired"}
                    className={`rounded-md px-3 py-1.5 font-medium shadow transition-all ${
                      device.status === "paired"
                        ? "bg-green-500 text-white hover:bg-green-600"
                        : "cursor-not-allowed bg-gray-200 text-gray-400 dark:cursor-not-allowed dark:bg-gray-600 dark:text-gray-300"
                    }`}
                  >
                    Connect
                  </button>

                  {/* Manage */}
                  <button
                    onClick={() =>
                      (window.location.href = `/manage-device/${device._id}`)
                    }
                    disabled={device.status !== "connected"}
                    className={`rounded-md px-3 py-1.5 font-medium shadow transition-all ${
                      device.status === "connected"
                        ? "bg-yellow-500 text-white hover:bg-yellow-600"
                        : "cursor-not-allowed bg-gray-200 text-gray-400 dark:cursor-not-allowed dark:bg-gray-600 dark:text-gray-300"
                    }`}
                  >
                    Manage
                  </button>
                  <button
                    onClick={() => {
                      setSelectedDevice(device);
                      setShowMoveModal(true);
                    }}
                  >
                    <Repeat className="text-gray-400 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-500" />
                  </button>

                  {/* Edit */}
                  <button
                    onClick={() => handleEditClick(device)}
                    title="Edit"
                    className="text-gray-400 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-500"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(device._id, device.__v)}
                    title="Delete"
                    className="text-gray-400 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Modals */}
      <AddDeviceModal
        environmentId={environment._id}
        open={openModal}
        setOpen={setOpenModal}
      />
      <PairDeviceModal
        open={openPairModal}
        setOpen={setOpenPairModal}
        deviceIp={selectedDeviceIp}
        onSuccess={refreshDevices}
      />
      <EditDeviceModal
        editModal={editModal}
        setEditModal={setEditModal}
        selected={selectedDevice}
        setDevices={setDevices}
      />
      <MoveDeviceModal
        isOpen={showMoveModal}
        onClose={() => setShowMoveModal(false)}
        deviceId={selectedDevice?._id || ""}
        environments={environmentList || []}
        onSuccess={() => mutate("/api/devices")}
      />
    </div>
  );
}
