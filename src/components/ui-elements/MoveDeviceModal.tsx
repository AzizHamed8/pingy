import React, { useState } from "react";
import { toast } from "sonner";

interface MoveDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  environments: { _id: string; name: string }[];
  onSuccess?: () => void;
}

export default function MoveDeviceModal({
  isOpen,
  onClose,
  deviceId,
  environments,
  onSuccess,
}: MoveDeviceModalProps) {
  const [selectedEnvId, setSelectedEnvId] = useState("");

  const handleMove = async () => {
    try {
      const res = await fetch(`/api/devices/${deviceId}/move`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ environmentId: selectedEnvId }),
      });

      if (!res.ok) throw new Error("Failed to move device");

      toast.success("Device moved successfully");
      onClose();
      onSuccess?.();
    } catch (err) {
      toast.error("Failed to move device");
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-xl font-semibold">Move Device</h2>

        <label className="mb-2 block text-sm">Select new environment:</label>
        <select
          value={selectedEnvId}
          onChange={(e) => setSelectedEnvId(e.target.value)}
          className="mb-4 w-full rounded border px-3 py-2"
        >
          <option value="">Select environment</option>
          {environments.map((env) => (
            <option key={env._id} value={env._id}>
              {env.name}
            </option>
          ))}
        </select>

        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            disabled={!selectedEnvId}
            onClick={handleMove}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Move
          </button>
        </div>
      </div>
    </div>
  );
}
