"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ResponsiveRadialBar } from "@nivo/radial-bar";
import { ResponsivePie } from "@nivo/pie";
import { ResponsiveLine } from "@nivo/line";
import { motion } from "framer-motion";
import SimpleVideoStream from "./SimpleVideoStream";
interface DeviceInfo {
  basic: {
    serial: string;
    model: string;
    manufacturer: string;
    android_version: string;
  };
  uptime_load: { uptime_seconds: number };
  storage: { total: string; used: string; avail: string; pct: string };
  network: { rx_bytes: string; tx_bytes: string };
  cpu_temp: { cpu_temp_c: number | null };
  screenshot_b64: string;
}

type NetPoint = { x: string; y: number };
type NetSeries = { id: "RX" | "TX"; data: NetPoint[] };

export default function DeviceDashboard() {
  const [data, setData] = useState<DeviceInfo | null>(null);
  const [uptime, setUptime] = useState(0);
  const [netSeries, setNetSeries] = useState<NetSeries[]>([
    { id: "RX", data: [] },
    { id: "TX", data: [] },
  ]);
  const [error, setError] = useState<string | null>(null);

  // Fetch device data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/device-info");
        if (!res.ok) throw new Error("Failed to fetch device data");
        const json: DeviceInfo = await res.json();
        setData(json);
        setUptime(json.uptime_load.uptime_seconds);
      } catch (err: any) {
        setError(err.message);
      }
    };
    fetchData();
  }, []);

  // Uptime counter
  useEffect(() => {
    if (!data) return;
    const interval = setInterval(() => setUptime((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [data]);

  // Live network data (RX/TX)
  useEffect(() => {
    if (!data) return;
    const interval = setInterval(() => {
      const now = new Date().toLocaleTimeString();
      setNetSeries((prev) =>
        prev.map((line) => {
          const bytesStr =
            data.network[
              `${line.id.toLowerCase()}_bytes` as keyof typeof data.network
            ];
          const bytes = parseInt(bytesStr || "0", 10);
          const updatedData = [...line.data, { x: now, y: bytes }];
          // Keep only last 15 points
          const trimmed = updatedData.slice(-15);
          return { id: line.id, data: trimmed };
        }),
      );
    }, 3000);
    return () => clearInterval(interval);
  }, [data]);

  if (error)
    return <div className="p-10 text-center text-red-500">Error: {error}</div>;

  if (!data)
    return (
      <div className="p-10 text-center text-gray-500">
        Loading device data...
      </div>
    );

  const cpuTemp = data.cpu_temp.cpu_temp_c ?? 0;
  const uptimeHours = Math.floor(uptime / 3600) % 24;
  const storagePct = parseFloat(data.storage.pct || "0");

  const radialData = [
    { id: "CPU", data: [{ x: "Temp", y: cpuTemp }] },
    { id: "Uptime", data: [{ x: "Hours", y: uptimeHours }] },
  ];

  const pieData = [
    { id: "Used", value: storagePct, label: `${storagePct.toFixed(1)}%` },
    {
      id: "Free",
      value: 100 - storagePct,
      label: `${(100 - storagePct).toFixed(1)}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
      {/* Left Column: System Overview and Device Uptime stacked */}
      <div className="flex flex-col space-y-6 lg:col-span-1">
        {/* System Overview */}
        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }}>
          <Card className="rounded-2xl shadow-lg">
            <CardHeader>
              <CardTitle>System Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-800 dark:text-gray-200">
              <div>
                <strong>Model:</strong> {data.basic.model}
              </div>
              <div>
                <strong>Manufacturer:</strong> {data.basic.manufacturer}
              </div>
              <div>
                <strong>Android Version:</strong> {"10"}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Device Uptime */}
        <motion.div
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="flex h-40 flex-col items-center justify-center rounded-3xl border border-gray-300 bg-white shadow-md transition-shadow duration-300 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="text-lg font-semibold tracking-wide text-gray-700 dark:text-gray-200">
                Device Uptime
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center space-x-4 font-mono text-5xl font-bold text-gray-900 dark:text-gray-100">
              {/* Hours */}
              <div className="flex flex-col items-center">
                <span>{Math.floor(uptime / 3600)}</span>
                <small className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Hours
                </small>
              </div>
              <span className="text-gray-400 dark:text-gray-600">:</span>
              {/* Minutes */}
              <div className="flex flex-col items-center">
                <span>
                  {String(Math.floor((uptime % 3600) / 60)).padStart(2, "0")}
                </span>
                <small className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Minutes
                </small>
              </div>
              <span className="text-gray-400 dark:text-gray-600">:</span>
              {/* Seconds */}
              <div className="flex flex-col items-center">
                <span>
                  {String(uptime % 60)
                    .padStart(2, "0")
                    .slice(0, 2)}
                </span>
                <small className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Seconds
                </small>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Right Column: Storage Usage */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="lg:col-span-2"
      >
        <Card className="h-96 rounded-2xl p-4 shadow-lg">
          <CardHeader>
            <CardTitle>Storage Usage</CardTitle>
          </CardHeader>
          <CardContent className="h-full">
            <ResponsivePie
              data={pieData}
              margin={{ top: 40, right: 40, bottom: 40, left: 40 }}
              innerRadius={0.6}
              padAngle={2}
              cornerRadius={5}
              activeOuterRadiusOffset={8}
              colors={{ scheme: "paired" }}
              enableArcLabels
              arcLinkLabelsSkipAngle={10}
              motionConfig="gentle"
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Live Video full width below */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="lg:col-span-3"
      >
        <SimpleVideoStream />
      </motion.div>
    </div>
  );
}
