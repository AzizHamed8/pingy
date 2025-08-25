"use client";

import React, { useState } from "react";
import {
  Trash2,
  Search,
  X,
  UploadCloud,
  AppWindow,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface AppInfo {
  package: string;
  apkPath: string;
  versionCode: string;
  versionName: string;
}

export default function AppManagement() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AppInfo[]>([]);
  const [error, setError] = useState<string>("");
  const [apkInstalled, setApkInstalled] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 2;
  const totalPages = Math.ceil(results.length / resultsPerPage);
  const paginatedResults = results.slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  );

  const resetSearch = () => {
    setQuery("");
    setResults([]);
    setError("");
  };

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setResults([]);

    try {
      const res = await fetch(
        `/api/app-manager?q=${encodeURIComponent(query)}`,
      );
      const data = await res.json();

      if (res.ok && data.results) {
        setResults(data.results);
        setCurrentPage(1);
      } else {
        setError(data.error || "Unexpected error");
      }
    } catch {
      setError("Failed to fetch results");
    } finally {
      setLoading(false);
    }
  }

  async function handleUninstall(packageName: string) {
    try {
      toast.info(`Uninstalling ${packageName}...`);
      const res = await fetch(`/api/uninstall-app`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageName }),
      });

      if (res.ok) {
        setResults((prev) => prev.filter((app) => app.package !== packageName));
        toast.success(`App ${packageName} uninstalled successfully!`);
      } else {
        toast.error(`Failed to uninstall app`);
      }
    } catch {
      toast.error(`Error`);
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-7xl px-4 font-sans">
      <div className="flex flex-col gap-8 md:flex-row">
        {/* Left Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full rounded-xl border border-gray-200 bg-white/60 p-6 shadow-lg backdrop-blur-md dark:border-gray-700 dark:bg-gray-900/60 md:w-1/2"
        >
          <div className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800 dark:text-white">
            <Search size={20} />
            Search App
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search for an app"
              className="flex-grow rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              <Search size={16} />
              {loading ? "Searching..." : "Search"}
            </button>
            {results.length > 0 && (
              <button
                onClick={resetSearch}
                className="rounded-md p-2 text-gray-500 transition hover:scale-110 hover:text-red-500 dark:text-gray-400 dark:hover:text-white"
                title="Clear search"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          {paginatedResults.length > 0 ? (
            <ul className="mt-6 space-y-4">
              {paginatedResults.map((app) => (
                <li
                  key={app.package}
                  className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-md font-semibold text-gray-900 dark:text-white">
                        {app.package}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Path: <code>{app.apkPath}</code>
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Version: {app.versionName} (Code: {app.versionCode})
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleUninstall(app.package)}
                    className="mt-1 inline-flex items-center gap-1 rounded-md bg-red-100 px-3 py-1 text-sm text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-300 dark:hover:bg-red-800"
                  >
                    <Trash2 size={16} />
                    Uninstall
                  </button>
                </li>
              ))}
              <div className="mt-4 flex justify-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded border px-3 py-1 text-sm disabled:opacity-40 dark:border-gray-600"
                >
                  Prev
                </button>
                <span className="text-sm dark:text-gray-300">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="rounded border px-3 py-1 text-sm disabled:opacity-40 dark:border-gray-600"
                >
                  Next
                </button>
              </div>
            </ul>
          ) : (
            !loading &&
            !error && (
              <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
                No apps found.
              </p>
            )
          )}
        </motion.div>

        {/* Right Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="w-full rounded-xl border border-gray-200 bg-white/60 p-6 shadow-lg backdrop-blur-md dark:border-gray-700 dark:bg-gray-900/60 md:w-1/2"
        >
          <div className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800 dark:text-white">
            <UploadCloud size={20} />
            Install APK
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setApkInstalled(false);

              const form = e.currentTarget;
              const fileInput = form.apk as HTMLInputElement;
              const file = fileInput.files?.[0];

              if (!file) {
                toast.error("Please select an APK file.");
                return;
              }

              const formData = new FormData();
              formData.append("apk", file);
              const toastId = toast.loading("Installing APK...");

              try {
                const res = await fetch("/api/install-apk", {
                  method: "POST",
                  body: formData,
                });
                const data = await res.json();

                if (res.ok) {
                  toast.success(data.message || "APK installed!", {
                    id: toastId,
                  });
                  setApkInstalled(true);
                } else {
                  toast.error(data.error || "Failed to install APK.", {
                    id: toastId,
                  });
                }
              } catch {
                toast.error("Installation failed.", { id: toastId });
              } finally {
                form.reset();
              }
            }}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="file"
                accept=".apk"
                name="apk"
                className="w-full cursor-pointer rounded border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
              <button
                type="submit"
                className="mt-2 inline-flex items-center justify-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 sm:mt-0"
              >
                Install
              </button>
              {apkInstalled && (
                <CheckCircle2
                  size={22}
                  className="ml-2 mt-2 text-green-500 sm:mt-0"
                />
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
