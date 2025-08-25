"use client";

import { useState, FormEvent, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { addEnvironment } from "@/actions/environment";
import { toast } from "sonner"; // Import Sonner's toast
import { Environment } from "@/types/environments";

type Props = {
  onAdd: (env: Environment) => void;
};

export default function AddEnvironmentModal() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [networkName, setNetworkName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // Add error state
  const modalRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState<{ role: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Reset error before validation
    setError("");

    // Validate Name
    if (name.length < 4) {
      setError("Name must be at least 4 characters long.");
      return;
    }
    if (/^\d+$/.test(name)) {
      setError("Name cannot be all numbers.");
      return;
    }

    // Validate Network Name
    if (networkName.length < 3) {
      setError("Network Name must be at least 3 characters long.");
      return;
    }
    if (/^\d+$/.test(networkName)) {
      setError("Network Name cannot be all numbers.");
      return;
    }

    setLoading(true);
    try {
      await addEnvironment({ name, networkName });
      setName("");
      setNetworkName("");
      setOpen(false);

      toast.success("Environment added!", {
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
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error: any) {
      if (error.message === "Environment with this name already exists") {
        setError("Name already exists. Please choose a different name.");
      } else {
        toast.error("Error adding environment", {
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

  useEffect(() => {
    if (open && modalRef.current) {
      const focusableElements =
        modalRef.current.querySelectorAll("input, button");
      const firstFocusableElement = focusableElements[0] as HTMLElement;
      const lastFocusableElement = focusableElements[
        focusableElements.length - 1
      ] as HTMLElement;

      if (firstFocusableElement) {
        firstFocusableElement.focus();
      }

      const handleTabKey = (e: KeyboardEvent) => {
        if (!focusableElements.length) return;

        if (e.key === "Tab") {
          if (e.shiftKey) {
            if (document.activeElement === firstFocusableElement) {
              lastFocusableElement.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastFocusableElement) {
              firstFocusableElement.focus();
              e.preventDefault();
            }
          }
        }
      };

      document.addEventListener("keydown", handleTabKey);

      document.body.style.overflow = "hidden";

      return () => {
        document.removeEventListener("keydown", handleTabKey);
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);
  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setUser(data);
      });
  }, []);
  return (
    <>
      <div className="space-y-10">
        {user?.role === "admin" && (
          <button
            onClick={() => {
              setOpen(true);
              setError("");
              setName("");
              setNetworkName("");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-2 text-sm font-medium text-white backdrop-blur transition-all hover:bg-white/20 hover:text-white"
          >
            <Plus className="h-4 w-4" />
            Add Environment
          </button>
        )}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            ref={modalRef}
            className="animate-fadeIn relative flex w-full max-w-5xl scale-100 overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition-transform duration-300 ease-out"
            onClick={(e) => e.stopPropagation()}
            tabIndex={-1}
          >
            {/* Left Side - Illustration */}
            <div className="hidden w-1/2 flex-col items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200 px-10 py-16 md:flex">
              <img
                src="/images/network2.png"
                alt="Environment Illustration"
                className="mb-8 w-56 drop-shadow-lg"
              />
              <p className="text-center text-lg font-medium leading-relaxed text-gray-700">
                Add an environment — Give your devices a place to chill and
                connect.
              </p>
            </div>

            {/* Right Side - Form */}
            <div className="w-full px-10 py-16 md:w-1/2">
              <h2 className="mb-6 text-3xl font-bold text-gray-800">
                Add Environment
              </h2>
              <form
                autoComplete="on"
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {error && (
                  <div className="rounded-md bg-red-100 px-4 py-2 text-sm text-red-700 shadow-sm">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block pb-1 text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter environment name"
                    value={name}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 p-4 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block pb-1 text-sm font-medium text-gray-700">
                    Network Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter network name"
                    value={networkName}
                    autoComplete="networkName"
                    onChange={(e) => setNetworkName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 p-4 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    required
                  />
                </div>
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
      )}
    </>
  );
}
