"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import { addDevice } from "@/actions/device";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type AddDeviceModalProps = {
  environmentId?: string;
  open: boolean;
  setOpen: (open: boolean) => void;
};

type Environment = {
  _id: string;
  name: string;
  networkName: string;
};

export default function AddDeviceModal({
  environmentId: initialEnvId,
  open,
  setOpen,
}: AddDeviceModalProps) {
  const [name, setName] = useState("");
  const [ipaddress, setIpAddress] = useState("");
  const [connexionport, setConnexionPort] = useState("");
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [environmentId, setEnvironmentId] = useState(initialEnvId || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const openDeveloperOptions = () => {
    window.open(
      "https://www.youtube.com/watch?v=tQBhXjiWkgU&ab_channel=HardReset.Info",
      "_blank",
    );
  };
  useEffect(() => {
    const fetchEnvironments = async () => {
      try {
        const res = await fetch("/api/getEnvironments");
        const data = await res.json();
        setEnvironments(data);
      } catch (err) {
        toast.error("Failed to fetch environments");
      }
    };
    fetchEnvironments();
  }, []);

  useEffect(() => {
    if (!open) return;

    const focusableElements = modalRef.current?.querySelectorAll(
      "input, button, select",
    );
    const first = focusableElements?.[0] as HTMLElement;
    const last = focusableElements?.[
      focusableElements.length - 1
    ] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" && first && last) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    first?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (name.length < 4) return setError("Name must be at least 4 characters.");
    if (/^\d+$/.test(name)) return setError("Name cannot be all numbers.");

    const ipRegex =
      /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
    if (!ipRegex.test(ipaddress)) return setError("Invalid IP address format.");

    if (!/^\d{5}$/.test(connexionport))
      return setError("Connection port must be exactly 5 digits.");

    setLoading(true);
    try {
      await addDevice({
        name,
        ipaddress,
        connexionport: parseInt(connexionport, 10),
        environmentId,
      });

      toast.success("Device added!", {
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

      setName("");
      setIpAddress("");
      setConnexionPort("");
      if (!initialEnvId) setEnvironmentId("");
      setOpen(false);

      setTimeout(() => window.location.reload(), 1500);
    } catch (error: any) {
      if (error.message === "DeviceAlreadyExists") {
        setError("A device with this name or IP address already exists.");
      } else {
        toast.error("Error adding device", {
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
        ref={modalRef}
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
              <strong>Step 1:</strong> Enable Developer Options by following{" "}
              <button
                onClick={openDeveloperOptions}
                className="text-blue-600 hover:underline"
              >
                this link
              </button>
              .
            </p>
            <p>
              <strong>Step 2:</strong> Enable Wireless Debugging by scrolling
              down to "Wireless debugging" in Developer Options and toggling it
              ON.
            </p>
            <img
              src="/images/wireless-debugging.jpg"
              alt="Wireless Debugging Screenshot"
              className="mx-auto mt-4 w-48 rounded-lg shadow-md"
            />
          </div>
        </div>

        {/* Form section */}
        <div className="w-full px-10 py-16 md:w-1/2">
          <h2 className="mb-6 text-3xl font-bold text-gray-800">Add Device</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <p className="text-red-600">{error}</p>}

            <input
              type="text"
              placeholder="Device Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              placeholder="IP Address"
              value={ipaddress}
              onChange={(e) => setIpAddress(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              placeholder="Connection Port (5 digits)"
              value={connexionport}
              onChange={(e) => setConnexionPort(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <select
              value={environmentId}
              onChange={(e) => setEnvironmentId(e.target.value)}
              disabled={!!initialEnvId}
              className="w-full rounded-lg border px-4 py-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">
                {initialEnvId ? "Environment pre-filled" : "Select Environment"}
              </option>
              {environments.map((env) => (
                <option key={env._id} value={env._id}>
                  {env.name} - {env.networkName}
                </option>
              ))}
            </select>

            <div className="flex justify-end gap-3 pt-6">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                {loading ? "Adding..." : "Add"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
