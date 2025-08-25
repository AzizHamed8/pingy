import { connectToDatabase } from "@/lib/db";
import { Environment } from "@/models/Environments";
import { Device } from "@/models/Devices";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { currentUser } from "@clerk/nextjs/server";

export async function getEnvironmentTableData() {
  await connectToDatabase();

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress;
  const user = email ? await getCurrentUser(email) : null;
  if (!user) return [];

  let environments;

  if (user.role === "admin") {
    environments = await Environment.find().lean();
  } else {
    environments = await Environment.find({
      _id: { $in: user.assignedEnvironments },
    }).lean();
  }

  const enrichedEnvironments = await Promise.all(
    environments.map(async (env: any) => {
      const deviceCount = await Device.countDocuments({
        environmentId: env._id,
      });

      const status = deviceCount > 0 ? `${deviceCount} device(s)` : "Empty";

      return {
        _id: String(env._id),
        name: env.name || "Unknown",
        networkName: env.networkName || "Unknown",
        createdAt: env.createdAt?.toISOString() ?? new Date().toISOString(),
        __v: env.__v ?? 0,
        status,
        assignedTo: env.assignedTo || null,
        imageUrl: env.imageUrl ? env.imageUrl.replace(/^public/, "") : null,
      };
    }),
  );

  return enrichedEnvironments;
}

export async function getDeviceTableData() {
  await connectToDatabase();

  const data = await Device.find().lean();

  return data.map((device: any) => ({
    _id: String(device._id),
    name: device.name || "Unnamed",
    ipaddress: device.ipaddress || "N/A", // Map ipaddress from the DB field
    connexionport: device.connexionport || "N/A", // Map connexionport from the DB field
    environmentId: device.environmentId ? String(device.environmentId) : "N/A",
    createdAt: device.createdAt?.toISOString() ?? new Date().toISOString(),
    updatedAt: device.updatedAt?.toISOString() ?? new Date().toISOString(),
    __v: device.__v ?? 0,
  }));
}
