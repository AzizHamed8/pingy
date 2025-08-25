"use client";

import { useEffect, useRef, useState } from "react";

interface Device {
  name: string;
  ipaddress: string;
  connexionport: number;
  environmentId: string;
  createdAt: string;
  status?: string;
}

interface Environment {
  _id: string;
  name: string;
}

interface ViewDeviceModalProps {
  viewModal: boolean;
  setViewModal: (open: boolean) => void;
  selected: Device | null;
}

export default function ViewDeviceModal({
  viewModal,
  setViewModal,
  selected,
}: ViewDeviceModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [environmentName, setEnvironmentName] = useState<string>("");

  // Fetch environment name
  useEffect(() => {
    if (viewModal && selected?.environmentId) {
      fetch("/api/getEnvironments")
        .then((res) => res.json())
        .then((envs: Environment[]) => {
          console.log("Selected environmentId:", selected.environmentId);
          console.log("Available environment IDs:", envs.map((e) => e._id));
          const matchedEnv = envs.find(
            (env) => env._id === selected.environmentId
          );
          if (matchedEnv) {
            setEnvironmentName(matchedEnv.name);
          } else {
            console.warn("No matching environment found!");
            setEnvironmentName("Unknown");
          }
        })
        .catch((err) => {
          console.error("Error fetching environments:", err);
          setEnvironmentName("Unknown");
        });
    }
  }, [viewModal, selected]);

  // Handle outside click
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
        className="animate-fadeIn relative flex w-full max-w-xl scale-100 overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition-transform duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <div className="w-full rounded-3xl bg-white px-10 py-12 text-gray-800 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/android.png"
              alt="Device Illustration"
              className="mb-6 w-48 drop-shadow-lg"
            />
            <h2 className="mb-2 text-3xl font-extrabold tracking-tight">
              {selected.name}
            </h2>
            <p className="mb-6 text-sm text-gray-500">
              Environment: {environmentName || "Loading..."}
            </p>
          </div>

          <div className="space-y-3 text-base leading-relaxed">
            <p>
              <span className="font-medium text-gray-700">IP Address:</span>{" "}
              {selected.ipaddress}
            </p>
            <p>
              <span className="font-medium text-gray-700">Port:</span>{" "}
              {selected.connexionport}
            </p>
            <p>
              <span className="font-medium text-gray-700">Status:</span>{" "}
              {selected.status || "Unknown"}
            </p>
            <p>
              <span className="font-medium text-gray-700">Created At:</span>{" "}
              {new Date(selected.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="mt-10 flex justify-end">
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
