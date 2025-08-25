"use client";

import { useEffect, useState } from "react";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

type Settings = {
  checkIntervalConnected: number;
  checkIntervalPaired: number;
  connectivityTimeout: number;
  checkStatusInterval: number;
};

export default function SettingsForm() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<{ role: string } | null>(null);

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const res = await fetch("/api/user-settings");
        const data: Settings = await res.json();
        setSettings(data);
      } catch (err) {
        console.error("Failed to load settings", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings((prev) => prev && { ...prev, [name]: Number(value) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    try {
      const res = await fetch("/api/user-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!res.ok) throw new Error("Failed to save");

      alert("Settings saved!");
    } catch (err) {
      console.error(err);
      alert("Error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = async () => {
    try {
      const res = await fetch("/api/admin-settings");
      if (!res.ok) throw new Error("Failed to fetch admin settings");
      const adminSettings: Settings = await res.json();

      setSettings(adminSettings);

      const saveRes = await fetch("/api/user-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adminSettings),
      });

      if (!saveRes.ok) throw new Error("Failed to save new settings");

      alert("Reset to admin defaults!");
    } catch (err) {
      console.error(err);
      alert("Failed to reset to admin defaults.");
    }
  };
  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setUser(data);
      });
  }, []);
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-500">Loading settings...</p>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-red-600">Failed to load settings.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb pageName="Settings" />
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-md sm:p-8">
        <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
          Device Check Settings
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Configure intervals and timeouts for device connection and pairing
          checks.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {[
            {
              label: "Check Interval (Connected Devices)",
              name: "checkIntervalConnected",
            },
            {
              label: "Check Interval (Paired Devices)",
              name: "checkIntervalPaired",
            },
            { label: "Connectivity Timeout", name: "connectivityTimeout" },
            { label: "Status Check Interval", name: "checkStatusInterval" },
          ].map(({ label, name }) => (
            <div key={name} className="flex flex-col gap-1">
              <label
                htmlFor={name}
                className="text-sm font-medium text-gray-700"
              >
                {label}
              </label>
              <input
                id={name}
                name={name}
                type="number"
                min={0}
                step={1}
                value={settings[name as keyof Settings]}
                onChange={handleChange}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}

          <div className="flex flex-col-reverse gap-4 pt-6 sm:flex-row sm:justify-between">
            {user?.role === "member" && (
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="rounded-md border border-indigo-600 bg-white px-5 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
              >
                Reset to Defaults
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
