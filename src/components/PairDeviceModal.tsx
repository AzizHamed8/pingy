"use client";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  deviceIp: string; // <-- new!
  onSuccess?: () => void; // Add this prop
};

const PairDeviceModal = ({ open, setOpen, deviceIp, onSuccess }: Props) => {
  const [pairingCode, setPairingCode] = useState("");
  const [pairingPort, setPairingPort] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");

    if (!/^\d{6}$/.test(pairingCode)) {
      return setError("Pairing code must be exactly 6 digits.");
    }

    if (!/^\d{5}$/.test(pairingPort)) {
      return setError("Pairing port must be exactly 5 digits.");
    }

    setLoading(true);
    try {
      const response = await fetch("/api/pair-device", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          port: pairingPort,
          ip: deviceIp,
          code: pairingCode,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Device paired successfully! ✅");
        onSuccess?.(); // Call the callback after successful pairing
      } else {
        toast.error(`Pairing failed ❌: ${result.output || "Unknown error"}`);
      }

      setPairingCode("");
      setPairingPort("");
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Error pairing device ❌");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="animate-fadeIn relative flex w-full max-w-4xl scale-100 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition-transform duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        {/* Image section */}
        <div className="hidden w-1/2 flex-col items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200 px-6 py-10 md:flex">
          <img
            src="/images/android.png"
            alt="Android Logo"
            className="mb-6 w-32 drop-shadow-lg" // smaller logo (w-32 instead of w-56)
          />
          <div className="mt-4 space-y-4 text-center text-base font-medium leading-relaxed text-gray-700">
            <p>
              <strong>Step 1:</strong> Tap "Pair device with pairing code" and
              keep the screen open.
            </p>
            <p>
              <strong>Step 2:</strong> Fill out the form using the pairing code
              and pairing port shown on your device.
            </p>
          </div>
        </div>

        {/* Form section */}
        <div className="w-full px-10 py-16 md:w-1/2">
          <h2 className="mb-6 text-3xl font-bold text-gray-800">Pair Device</h2>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            {error && <p className="text-red-600">{error}</p>}

            <input
              type="text"
              placeholder="Pairing Code (6 digits)"
              value={pairingCode}
              onChange={(e) => setPairingCode(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              placeholder="Pairing Port (5 digits)"
              value={pairingPort}
              onChange={(e) => setPairingPort(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            <div className="flex justify-end gap-3 pt-6">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                {loading ? "Pairing..." : "Pair"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PairDeviceModal;
