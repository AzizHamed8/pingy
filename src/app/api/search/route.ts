// app/api/search/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db"; // your Mongo connection
import { Environment } from "@/models/Environments";
import { Device } from "@/models/Devices";
import { Types } from "mongoose";

export async function GET(req: Request) {
  try {
    await connectToDatabase(); // Connect to MongoDB

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();

    if (!q) return NextResponse.json([]);

    // 1. Search environments directly
    const envsByName = await Environment.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { networkName: { $regex: q, $options: "i" } },
      ],
    });

    // 2. Search for devices whose name matches
    const matchingDevices = await Device.find({
      name: { $regex: q, $options: "i" },
    });

    // 3. Extract environment IDs from devices
    const deviceEnvIds = matchingDevices.map((device) =>
      device.environmentId.toString(),
    );

    // 4. Remove environments already in envsByName
    const existingEnvIds = new Set(envsByName.map((env) => env._id.toString()));
    const remainingIds = deviceEnvIds.filter((id) => !existingEnvIds.has(id));

    const envsFromDevices = await Environment.find({
      _id: { $in: remainingIds.map((id) => new Types.ObjectId(id)) },
    });

    // Combine and return all unique environments
    const allEnvs = [...envsByName, ...envsFromDevices];

    return NextResponse.json(allEnvs);
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
