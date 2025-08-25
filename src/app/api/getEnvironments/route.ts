import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Environment } from "@/models/Environments";
import { Device } from "@/models/Devices";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { currentUser } from "@clerk/nextjs/server";

export interface EnvironmentType {
  _id: string;
  name: string;
  networkName: string;
  createdAt: string;
  __v: number;
  status: string;
  iconUrl?: string;
}

export async function GET() {
  await connectToDatabase();

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress;
  const user = email ? await getCurrentUser(email) : null;
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  console.log("User role:", user.role);

  // Remove role check and always return all environments
  const environments = await Environment.find().lean();

  console.log("Environments returned:", environments);

  const enrichedEnvironments = await Promise.all(
    environments.map(async (envRaw) => {
      const env = envRaw as EnvironmentType;

      const deviceCount = await Device.countDocuments({
        environmentId: env._id,
      });

      const status = deviceCount > 0 ? `${deviceCount} device(s)` : "Empty";

      return {
        ...env,
        _id: env._id.toString(),
        status,
        iconUrl: (envRaw as any).iconUrl || undefined,
      };
    }),
  );

  console.log("Environments to be shown:", enrichedEnvironments);

  return NextResponse.json(enrichedEnvironments);
}

export async function getEnvironmentTableData() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/getEnvironments`, {
    cache: "no-store",
    // You may need to pass cookies/headers for auth if running server-side
  });
  if (!res.ok) return [];
  return await res.json();
}
