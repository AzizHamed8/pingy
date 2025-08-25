import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Devices";

export async function POST(req: NextRequest) {
  try {
    const { ip, port } = await req.json();

    if (!ip || !port) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Call the Python script with the parameters
    const process = spawn("python", [
      "src/scripts/connect_device.py",
      ip,
      port.toString(),
    ]);

    let output = "";
    let errorOutput = "";

    process.stdout.on("data", (data) => {
      output += data.toString();
    });

    process.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    await new Promise((resolve) => process.on("close", resolve));

    if (errorOutput) {
      console.error("Error:", errorOutput);
      return NextResponse.json(
        { success: false, error: errorOutput },
        { status: 500 },
      );
    }

    // Check if connection was successful
    const success =
      output.includes("successfully connected") ||
      output.includes("already connected");

    if (success) {
      await connectToDatabase();

      // Update device status in database
      await Device.updateOne(
        { ipaddress: ip },
        { $set: { status: "connected", updatedAt: new Date() } },
      );
    }

    return NextResponse.json({ success, output });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
