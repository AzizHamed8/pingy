import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { Device } from "@/models/Devices"; // Adjust path as needed
import "@/lib/db"; // Ensure DB is connected

export async function POST(req: NextRequest) {
  const { ip, port, deviceId } = await req.json();

  if (!ip || !port || !deviceId) {
    console.error("Invalid parameters received:", { ip, port, deviceId });
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const deviceSerial = `${ip}:${port}`;
  const connectCmd = `adb connect ${deviceSerial}`;
  const scriptCmd = `python src/scripts/device_info.py ${deviceSerial}`;

  return new Promise((resolve) => {
    // Step 1: Ensure ADB server is running
    exec("adb start-server", { timeout: 5000 }, (startError, startStdout, startStderr) => {
      if (startError) {
        console.error(`ADB server start error: ${startStderr || startError.message}`);
        resolve(
          NextResponse.json(
            { error: `Failed to start ADB server: ${startStderr || startError.message}` },
            { status: 500 },
          ),
        );
        return;
      }

      // Step 2: Connect to the device via ADB
      exec(connectCmd, { timeout: 5000 }, (connectError, connectStdout, connectStderr) => {
        if (connectError) {
          console.error(`ADB connect error for ${deviceSerial}: ${connectStderr || connectError.message}`);
          resolve(
            NextResponse.json(
              { error: `Failed to connect to device: ${connectStderr || connectError.message}` },
              { status: 500 },
            ),
          );
          return;
        }

        if (!connectStdout.includes("connected to")) {
          console.error(`ADB connection failed for ${deviceSerial}: ${connectStdout}`);
          resolve(
            NextResponse.json(
              { error: `ADB could not connect to ${deviceSerial}: ${connectStdout}` },
              { status: 500 },
            ),
          );
          return;
        }

        console.log(`Successfully connected to ${deviceSerial} at ${new Date().toISOString()}`); // Detailed connection log

        // Step 3: Run the device_info.py script
        exec(scriptCmd, { timeout: 10000 }, async (error, stdout, stderr) => {
          if (error) {
            console.error(`Script execution error for ${deviceSerial}: ${stderr || error.message}`);
            resolve(
              NextResponse.json(
                { error: stderr || error.message },
                { status: 500 },
              ),
            );
            return;
          }

          try {
            const device = await Device.findById(deviceId);
            if (device) {
              device.status = "paired";
              await device.save();
            }

            const data = JSON.parse(stdout);
            console.log(`Data fetched from ${deviceSerial} at ${new Date().toISOString()}, connection remains open`); // Detailed fetch log
            resolve(NextResponse.json({ message: data.results }));
          } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : "Unknown error";
            console.error(`Response processing error for ${deviceSerial}: ${errorMessage} at ${new Date().toISOString()}`);
            resolve(
              NextResponse.json(
                { error: `Failed to process response: ${errorMessage}` },
                { status: 500 },
              ),
            );
          }
        });
      });
    });
  });
}