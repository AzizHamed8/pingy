"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Device } from "@/types/Devices";

interface EditModalProps {
  editModal: boolean;
  setEditModal: (value: boolean) => void;
  selected: Device | null;
  setDevices: React.Dispatch<React.SetStateAction<Device[]>>;
}

export default function EditDeviceModal({
  editModal,
  setEditModal,
  selected,
  setDevices,
}: EditModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [ipaddress, setIpAddress] = useState("");
  const [connexionport, setPort] = useState("");

  useEffect(() => {
    if (selected) {
      setName(selected.name);
      setIpAddress(selected.ipaddress);
      setPort(selected.connexionport?.toString() || "");
    }
  }, [selected]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditModal(false);
      }
    };
    if (editModal) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [editModal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    const data = {
      name,
      ipaddress,
      connexionport: parseInt(connexionport),
      version: selected.__v, // for optimistic locking if applicable
    };

    try {
      const res = await fetch(`/api/devices/${selected._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setDevices((prev) =>
          prev.map((d) =>
            d._id === selected._id
              ? { ...d, name, ipaddress, port: parseInt(connexionport) }
              : d,
          ),
        );
        toast.success("Device updated!", {
          position: "top-center",
          style: {
            backgroundColor: "#C8E6C9",
            color: "#219653",
            borderRadius: "10px",
            padding: "12px 24px",
            fontSize: "16px",
          },
          icon: "✅",
        });
        setEditModal(false);
        window.location.reload();
      } else {
        toast.error("Error updating device", {
          position: "top-center",
          style: {
            backgroundColor: "#FFEBEE",
            color: "#F44336",
            borderRadius: "10px",
            padding: "12px 24px",
            fontSize: "16px",
          },
          icon: "❌",
        });
      }
    } catch (error) {
      toast.error("Something went wrong!", {
        position: "top-center",
        style: {
          backgroundColor: "#FFEBEE",
          color: "#F44336",
          borderRadius: "10px",
          padding: "12px 24px",
          fontSize: "16px",
        },
        icon: "❌",
      });
    }
  };

  if (!editModal || !selected) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => setEditModal(false)}
    >
      <div
        ref={modalRef}
        className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl transition-all duration-300 ease-in-out"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <img
          src="/images/android.png"
          alt="Edit Device"
          className="mx-auto mb-4 h-20 w-20 object-contain"
        />
        <h2 className="mb-6 text-2xl font-semibold text-gray-800">
          Edit Device
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-gray-600"
            >
              Device Name
            </label>
            <input
              id="name"
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>
          <div>
            <label
              htmlFor="ipaddress"
              className="mb-1 block text-sm font-medium text-gray-600"
            >
              IP Address
            </label>
            <input
              id="ipaddress"
              type="text"
              name="ipAddress"
              value={ipaddress}
              onChange={(e) => setIpAddress(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>
          <div>
            <label
              htmlFor="connexionport"
              className="mb-1 block text-sm font-medium text-gray-600"
            >
              Connection Port
            </label>
            <input
              id="connexionport"
              type="number"
              name="port"
              value={connexionport}
              onChange={(e) => setPort(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setEditModal(false)}
              className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
