"use server";

import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Devices";
import { serializeDevice } from "@/lib/serialize";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { Log } from "@/models/ActionLog";

export async function addDevice(data: {
  name: string;
  ipaddress: string;
  connexionport: number;
  environmentId: string;
}) {
  await connectToDatabase();

  // Check if a device with the same name or IP address already exists
  const existingDevice = await Device.findOne({
    $or: [{ name: data.name }, { ipaddress: data.ipaddress }],
  });

  if (existingDevice) {
    throw new Error("DeviceAlreadyExists");
  }

  const dev = await Device.create(data);

  // Log the creation action
  const user = await getCurrentUser();
  if (user) {
    await Log.create({
      userId: user._id,
      username: user.fullName,
      action: "create",
      targetType: "device",
      targetName: dev.name,
      timestamp: new Date(),
    });
  }

  return serializeDevice(dev.toObject());
}
