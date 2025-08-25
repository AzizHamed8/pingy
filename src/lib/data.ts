// lib/data.ts
import { ObjectId } from "mongodb";
import { Environment } from "@/models/Environments";
import { connectToDatabase } from "@/lib/db";

export async function getEnvironmentById(id: string) {
  await connectToDatabase(); // ✅ Make sure you're connected before using models
  return JSON.parse(JSON.stringify(await Environment.findById(id)));
}

export async function getDevicesByEnvironmentId(environmentId: string) {
  await connectToDatabase();
  const { Device } = await import("@/models/Devices");
  return JSON.parse(JSON.stringify(await Device.find({ environmentId })));
}

export async function getDeviceById(id: string) {
  await connectToDatabase();
  const { Device } = await import("@/models/Devices");
  return Device.findById(id);
}
