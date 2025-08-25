import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Devices"; // adjust if path differs

export async function GET(req: Request) {
  try {
    await connectToDatabase();

    // Get environmentId from URL search params
    const { searchParams } = new URL(req.url);
    const environmentId = searchParams.get("environmentId");

    // Build query based on environmentId
    const query = environmentId ? { environmentId } : {};

    const devices = await Device.find(query).lean();

    const data = devices.map((device: any) => ({
      _id: String(device._id),
      name: device.name || "Unnamed",
      ipaddress: device.ipaddress,
      connexionport: device.connexionport,
      environmentId: String(device.environmentId),
      createdAt: device.createdAt?.toISOString(),
      updatedAt: device.updatedAt?.toISOString(),
      __v: device.__v,
      status: device.status || "unreachable",
    }));

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching devices:", error);
    return new NextResponse("Failed to fetch devices", { status: 500 });
  }
}
