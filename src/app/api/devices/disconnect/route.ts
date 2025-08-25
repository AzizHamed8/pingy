import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";

import { Device } from "@/models/Devices";

export async function POST(req: NextRequest) {
  const { ip, port, deviceId } = await req.json();

  if (!ip || !port || !deviceId) {
    return NextResponse.json(
      { error: "Missing IP, port, or device ID" },
      { status: 400 },
    );
  }

  const fullAddress = `${ip}:${port}`;

  return new Promise((resolve) => {
    exec(`adb disconnect ${fullAddress}`, async (error, stdout, stderr) => {
      if (error || stderr) {
        return resolve(
          NextResponse.json(
            { error: stderr || error?.message || "Unknown error" },
            { status: 500 },
          ),
        );
      }

      try {
        const device = await Device.findById(deviceId);

        if (device) {
          device.lastDisconnectedAt = new Date(); // Add this line
          await device.save();
          resolve(
            NextResponse.json({
              success: true,
              message: "Device disconnected and status updated",
            }),
          );
        } else {
          resolve(
            NextResponse.json({ error: "Device not found" }, { status: 404 }),
          );
        }
      } catch (dbError: unknown) {
        const errorMessage =
          dbError instanceof Error ? dbError.message : "Database error";
        resolve(
          NextResponse.json(
            { error: `Database error: ${errorMessage}` },
            { status: 500 },
          ),
        );
      }
    });
  });
}
