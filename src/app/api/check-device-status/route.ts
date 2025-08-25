import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Devices";
import { spawn } from "child_process";
import path from "path";

export async function POST(request: Request) {
  try {
    const { environmentId } = await request.json();

    if (!environmentId) {
      return NextResponse.json(
        { error: "Environment ID is required" },
        { status: 400 },
      );
    }

    // Get the absolute path to the Python script
    const scriptPath = path.join(
      process.cwd(),
      "src",
      "scripts",
      "check_device_status.py",
    );

    // Run the Python script as a child process
    const pythonProcess = spawn("python", [scriptPath]);

    // Handle script output
    pythonProcess.stdout.on("data", (data) => {
      console.log(`Python script output: ${data}`);
    });

    pythonProcess.stderr.on("data", (data) => {
      console.error(`Python script error: ${data}`);
    });

    // Handle script completion
    pythonProcess.on("close", (code) => {
      console.log(`Python script exited with code ${code}`);
    });

    // Get updated devices for the environment
    await connectToDatabase();
    const devices = await Device.find({ environmentId });

    return NextResponse.json(devices);
  } catch (error) {
    console.error("Error checking device status:", error);
    return NextResponse.json(
      { error: "Failed to check device status" },
      { status: 500 },
    );
  }
}
