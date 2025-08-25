  "use client";

  import { useState } from "react";
  import AddDeviceModal from "@/components/AddDeviceModal"; // adjust the path if needed

  export default function AddDeviceTrigger() {
    const [open, setOpen] = useState(false);

    return (
      <div className="flex justify-end">
        <button
          onClick={() => setOpen(true)}
          className="mb-4 rounded bg-blue-600 px-4 py-2 text-white"
        >
          + Add Device
        </button>
        <AddDeviceModal open={open} setOpen={setOpen} />
      </div>
    );
  }
