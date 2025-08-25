"use client";

import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Props {
  ip: string;
  port: string;
  deviceId: string;
}

interface DeviceInfo {
  deviceName: string;
  cpu: string; // Changed from cpuUsage to match API response
  ram: string;
  ramUsage: string;
  temperature: string;
  battery: { level: string; status: string };
  lastUpdate: string;
  timestamp: number | null;
}

export default function DeviceStatistics({ ip, port, deviceId }: Props) {
  const [data, setData] = useState<{
    battery: Array<{ x: number; y: number }>;
    cpu: Array<{ x: number; y: number }>;
    ram: Array<{ x: number; y: number }>;
    temperature: Array<{ x: number; y: number }>;
  }>({
    battery: [{ x: Date.now(), y: 50 }, { x: Date.now() + 2000, y: 60 }],
    cpu: [{ x: Date.now(), y: 0 }, { x: Date.now() + 2000, y: 10 }],
    ram: [{ x: Date.now(), y: 0 }, { x: Date.now() + 2000, y: 20 }],
    temperature: [{ x: Date.now(), y: 25 }, { x: Date.now() + 2000, y: 30 }],
  });
  const [error, setError] = useState<string | null>(null);
  const lastBatteryLevel = useRef<number | null>(null);
  const lastCpuUsage = useRef<number | null>(null);
  const lastRamUsage = useRef<number | null>(null);
  const lastTemperature = useRef<number | null>(null);
  const isMounted = useRef(true);

  const fetchDeviceInfo = async () => {
    if (!isMounted.current) return;

    try {
      const res = await fetch("/api/device-infos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip, port, deviceId }),
      });

      const result = await res.json();
      console.log("API Response:", result);

      if (res.ok) {
        const deviceInfo = result.message as DeviceInfo;
        console.log("Processed Device Info:", deviceInfo);

        let timestamp = Date.now();
        if (deviceInfo.timestamp !== null && deviceInfo.timestamp !== undefined) {
          const tempTimestamp = deviceInfo.timestamp * 1000;
          timestamp = isNaN(tempTimestamp) ? Date.now() : tempTimestamp;
          console.log("Timestamp:", timestamp);
        } else {
          console.warn("Timestamp is null or undefined, using fallback:", timestamp);
        }

        const batteryLevel = deviceInfo.battery?.level
          ? parseInt(deviceInfo.battery.level, 10)
          : data.battery.length > 0 ? data.battery[data.battery.length - 1].y : 50;
        if (isNaN(batteryLevel)) {
          console.warn("Invalid battery level, using fallback:", 50);
          setError("Invalid battery data received");
        }

        // Updated CPU parsing logic to use deviceInfo.cpu
        let cpuUsage = 0;
        if (deviceInfo.cpu) {
          if (deviceInfo.cpu.startsWith("Usage: ")) {
            cpuUsage = parseFloat(deviceInfo.cpu.replace("Usage: ", "").replace("%", ""));
          } else {
            const cpuMatch = deviceInfo.cpu.match(/(\d+(?:\.\d+)?)/);
            if (cpuMatch) {
              cpuUsage = parseFloat(cpuMatch[1]);
            } else {
              cpuUsage = data.cpu.length > 0 ? data.cpu[data.cpu.length - 1].y : 0;
            }
          }
        } else {
          cpuUsage = data.cpu.length > 0 ? data.cpu[data.cpu.length - 1].y : 0;
        }

        if (isNaN(cpuUsage)) {
          console.warn("Invalid CPU usage, using fallback:", 0);
          setError("Invalid CPU data received");
        }

        // RAM usage parsing
        let ramUsage = 0;
        if (deviceInfo.ramUsage) {
          if (deviceInfo.ramUsage.startsWith("Usage: ")) {
            ramUsage = parseFloat(deviceInfo.ramUsage.replace("Usage: ", ""));
          } else {
            const ramMatch = deviceInfo.ramUsage.match(/(\d+(?:\.\d+)?)/);
            if (ramMatch) {
              ramUsage = parseFloat(ramMatch[1]);
            } else {
              ramUsage = data.ram.length > 0 ? data.ram[data.ram.length - 1].y : 0;
            }
          }
        } else {
          ramUsage = data.ram.length > 0 ? data.ram[data.ram.length - 1].y : 0;
        }

        if (isNaN(ramUsage)) {
          console.warn("Invalid RAM usage, using fallback:", 0);
          setError("Invalid RAM data received");
        }

        // Temperature parsing
        let temperature = 0;
        if (deviceInfo.temperature) {
          if (deviceInfo.temperature.startsWith("Temperature: ")) {
            temperature = parseFloat(deviceInfo.temperature.replace("Temperature: ", "").replace("°C", ""));
          } else {
            const tempMatch = deviceInfo.temperature.match(/(\d+(?:\.\d+)?)/);
            if (tempMatch) {
              temperature = parseFloat(tempMatch[1]);
            } else {
              temperature = data.temperature.length > 0 ? data.temperature[data.temperature.length - 1].y : 25;
            }
          }
        } else {
          temperature = data.temperature.length > 0 ? data.temperature[data.temperature.length - 1].y : 25;
        }

        if (isNaN(temperature)) {
          console.warn("Invalid temperature, using fallback:", 25);
          setError("Invalid temperature data received");
        }

        if (!isNaN(batteryLevel) && !isNaN(cpuUsage) && !isNaN(ramUsage) && !isNaN(temperature)) {
          const batteryChanged = lastBatteryLevel.current === null || Math.abs(batteryLevel - lastBatteryLevel.current) > 0.1;
          const cpuChanged = lastCpuUsage.current === null || Math.abs(cpuUsage - lastCpuUsage.current) > 0.1;
          const ramChanged = lastRamUsage.current === null || Math.abs(ramUsage - lastRamUsage.current) > 0.1;
          const temperatureChanged = lastTemperature.current === null || Math.abs(temperature - lastTemperature.current) > 0.1;

          console.log("Current values - Battery:", batteryLevel, "CPU:", cpuUsage, "RAM:", ramUsage, "Temp:", temperature);
          console.log("Last values - Battery:", lastBatteryLevel.current, "CPU:", lastCpuUsage.current, "RAM:", lastRamUsage.current, "Temp:", lastTemperature.current);
          console.log("Changes detected - Battery:", batteryChanged, "CPU:", cpuChanged, "RAM:", ramChanged, "Temp:", temperatureChanged);

          if (batteryChanged || cpuChanged || ramChanged || temperatureChanged) {
            console.log("Values changed - Battery:", batteryLevel, "CPU:", cpuUsage, "RAM:", ramUsage, "Temp:", temperature, "at:", timestamp);
            
            setData((prev) => ({
              battery: batteryChanged 
                ? [...prev.battery, { x: timestamp, y: batteryLevel }].slice(-20)
                : prev.battery,
              cpu: cpuChanged 
                ? [...prev.cpu, { x: timestamp, y: cpuUsage }].slice(-20)
                : prev.cpu,
              ram: ramChanged 
                ? [...prev.ram, { x: timestamp, y: ramUsage }].slice(-20)
                : prev.ram,
              temperature: temperatureChanged 
                ? [...prev.temperature, { x: timestamp, y: temperature }].slice(-20)
                : prev.temperature,
            }));

            if (batteryChanged) lastBatteryLevel.current = batteryLevel;
            if (cpuChanged) lastCpuUsage.current = cpuUsage;
            if (ramChanged) lastRamUsage.current = ramUsage;
            if (temperatureChanged) lastTemperature.current = temperature;
          } else {
            console.log("No value changes detected, skipping update");
          }
        }
        setError(null);
      } else {
        setError(result.error);
        toast.error(`Failed to fetch device info: ${result.error}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Something went wrong";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    isMounted.current = true;
    fetchDeviceInfo();
    const interval = setInterval(fetchDeviceInfo, 6000);
    return () => {
      isMounted.current = false;
      clearInterval(interval);
    };
  }, [ip, port, deviceId]);

  // Chart.js data format for battery
  const batteryChartData = {
    labels: data.battery.map(point => new Date(point.x).toLocaleTimeString()),
    datasets: [
      {
        label: "Battery Level (%)",
        data: data.battery.map(point => point.y),
        borderColor: "rgb(34, 197, 94)",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgb(34, 197, 94)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  // Chart.js data format for CPU
  const cpuChartData = {
    labels: data.cpu.map(point => new Date(point.x).toLocaleTimeString()),
    datasets: [
      {
        label: "CPU Usage (%)",
        data: data.cpu.map(point => point.y),
        borderColor: "rgb(239, 68, 68)",
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgb(239, 68, 68)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  // Chart.js data format for RAM
  const ramChartData = {
    labels: data.ram.map(point => new Date(point.x).toLocaleTimeString()),
    datasets: [
      {
        label: "RAM Usage (%)",
        data: data.ram.map(point => point.y),
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgb(59, 130, 246)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  // Chart.js data format for Temperature
  const temperatureChartData = {
    labels: data.temperature.map(point => new Date(point.x).toLocaleTimeString()),
    datasets: [
      {
        label: "Temperature (°C)",
        data: data.temperature.map(point => point.y),
        borderColor: "rgb(245, 158, 11)",
        backgroundColor: "rgba(245, 158, 11, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgb(245, 158, 11)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top" as const,
      },
      tooltip: {
        mode: "index" as const,
        intersect: false,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: "Time",
          color: "#666",
        },
        grid: {
          display: false,
        },
        ticks: {
          color: "#666",
          maxRotation: 45,
        },
      },
      y: {
        display: true,
        title: {
          display: true,
          text: "Percentage (%)",
          color: "#666",
        },
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          color: "#666",
          callback: function(value: any) {
            return value + "%";
          },
        },
        min: 0,
        max: 100,
      },
    },
    interaction: {
      mode: "nearest" as const,
      axis: "x" as const,
      intersect: false,
    },
    animation: {
      duration: 750,
      easing: "easeInOutQuart" as const,
    },
  };

  const temperatureChartOptions = {
    ...chartOptions,
    scales: {
      ...chartOptions.scales,
      y: {
        display: true,
        title: {
          display: true,
          text: "Temperature (°C)",
          color: "#666",
        },
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          color: "#666",
          callback: function(value: any) {
            return value + "°C";
          },
        },
        min: 0,
        max: 100,
      },
    },
  };

  return (
    <div className="space-y-6 w-full">
      {error && <p className="text-red-600 text-sm bg-red-100 p-2 rounded">{error}</p>}
      <div className="h-96 bg-white rounded-lg overflow-hidden shadow-inner p-4 w-full">
        <h3 className="text-md font-semibold text-gray-700 mb-4">Battery Degradation</h3>
        <div className="h-80 w-full">
          <Line data={batteryChartData} options={chartOptions} />
        </div>
      </div>
      <div className="h-96 bg-white rounded-lg overflow-hidden shadow-inner p-4 w-full">
        <h3 className="text-md font-semibold text-gray-700 mb-4">CPU Usage</h3>
        <div className="h-80 w-full">
          <Line data={cpuChartData} options={chartOptions} />
        </div>
      </div>
      <div className="h-96 bg-white rounded-lg overflow-hidden shadow-inner p-4 w-full">
        <h3 className="text-md font-semibold text-gray-700 mb-4">RAM Usage</h3>
        <div className="h-80 w-full">
          <Line data={ramChartData} options={chartOptions} />
        </div>
      </div>
      <div className="h-96 bg-white rounded-lg overflow-hidden shadow-inner p-4 w-full">
        <h3 className="text-md font-semibold text-gray-700 mb-4">Temperature</h3>
        <div className="h-80 w-full">
          <Line data={temperatureChartData} options={temperatureChartOptions} />
        </div>
      </div>
    </div>
  );
}