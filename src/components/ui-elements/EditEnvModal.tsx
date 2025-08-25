"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Settings } from "lucide-react";
import { Environment } from "@/types/environments";
import { useRouter } from "next/navigation";

type Props = {
  selected: Environment | null;
  editModal: boolean;
  setEditModal: (open: boolean) => void;
};

export default function EditEnvironmentModal({
  selected,
  editModal,
  setEditModal,
}: Props) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [networkName, setNetworkName] = useState("");

  useEffect(() => {
    if (selected) {
      setName(selected.name);
      setNetworkName(selected.networkName);
    }
  }, [selected]);

  if (!editModal || !selected) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch(`/api/environments/${selected._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, networkName, version: selected.__v }),
      });

      if (response.ok) {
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
        setTimeout(() => {
          window.location.reload();
        }, 1500);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => setEditModal(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl transition-all duration-300 ease-in-out"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <div className="mb-6 flex items-center gap-2">
          <Settings className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-semibold text-gray-800">
            Edit Environment
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-gray-600"
            >
              Environment Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="networkName"
              className="mb-1 block text-sm font-medium text-gray-600"
            >
              Network Name
            </label>
            <input
              id="networkName"
              type="text"
              value={networkName}
              onChange={(e) => setNetworkName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setEditModal(false)}
              className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
