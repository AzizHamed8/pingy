import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Devices";
export async function POST(req: NextRequest) {
  try {
    const { ip, port, code } = await req.json();

    if (!ip || !port || !code) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // We call your Python script and pass the parameters
    const process = spawn("python", [
      "src/scripts/pair_device.py",
      ip,
      port,
      code,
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

    // Detect if pairing was successful based on output text
    const success = output.includes("Successfully paired");
    if (success) {
      await connectToDatabase(); // connect first

      await Device.updateOne(
        { ipaddress: ip }, // search by ipaddress
        { $set: { status: "paired", updatedAt: new Date() } },
      );
    }
    await Device.updateMany(
      { status: { $exists: false } },
      { $set: { status: "unpaired" } },
    );

    return NextResponse.json({ success, output });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
