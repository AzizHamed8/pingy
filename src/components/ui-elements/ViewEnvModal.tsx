"use client";

import { useEffect, useRef, useState } from "react";

interface Device {
  _id: string;
  name: string;
  environmentId: string;
}

interface Environment {
  name: string;
  networkName: string;
  createdAt: string;
  _id: string;
}

interface ViewEnvironmentModalProps {
  viewModal: boolean;
  setViewModal: (open: boolean) => void;
  selected: Environment | null;
  onAddDevice: () => void;
}

export default function ViewEnvironmentModal({
  viewModal,
  setViewModal,
  selected,
  onAddDevice,
}: ViewEnvironmentModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [devices, setDevices] = useState<Device[]>([]);

  // 🚀 Fetch devices when the modal is opened
  useEffect(() => {
    if (viewModal && selected?._id) {
      fetch("/api/devices/all")
        .then((res) => res.json())
        .then((data) => {
          const filtered = data.filter(
            (device: Device) => device.environmentId === selected._id,
          );
          setDevices(filtered);
        })
        .catch((err) => console.error("Error fetching devices:", err));
    }
  }, [viewModal, selected]);

  // Close modal on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        setViewModal(false);
      }
    };

    if (viewModal) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [viewModal, setViewModal]);

  if (!viewModal || !selected) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => setViewModal(false)}
    >
      <div
        ref={modalRef}
        className="animate-fadeIn relative flex w-full max-w-2xl scale-100 overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition-transform duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <div className="w-full max-w-2xl rounded-3xl bg-white px-10 py-12 text-gray-800 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/network2.png"
              alt="Environment Illustration"
              className="mb-6 w-56 drop-shadow-lg"
            />
            <h2 className="mb-2 text-4xl font-extrabold tracking-tight">
              {selected.name}
            </h2>
            <p className="mb-6 text-lg text-gray-500">{selected.networkName}</p>
          </div>

          <div className="space-y-4 text-base leading-relaxed">
            <p>
              <span className="font-medium text-gray-700">Created At:</span>{" "}
              {new Date(selected.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="mt-8">
            <h3 className="mb-3 text-lg font-semibold text-gray-800">
              Devices ({devices.length})
            </h3>
            <div className="custom-scrollbar max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-4">
              {devices.length === 0 ? (
                <p className="italic text-gray-500">No devices added.</p>
              ) : (
                <ul className="space-y-2">
                  {devices.map((device, index) => (
                    <li key={index} className="text-gray-700">
                      • {device.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-10 flex justify-end gap-4">
            <button
              onClick={() => setViewModal(false)}
              className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 transition hover:bg-blue-400"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
