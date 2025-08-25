import { exec } from "child_process";
import { NextRequest, NextResponse } from "next/server";
import { Device } from "@/models/Devices"; // Adjust path as needed
import "@/lib/db"; // Ensure DB is connected

export async function POST(req: NextRequest) {
  const { ip, port, command, deviceId } = await req.json();

  if (!ip || !port || !deviceId || !["reboot", "shutdown"].includes(command)) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const cmd = `python src/scripts/device_control.py ${ip} ${port} ${command}`;

  return new Promise((resolve) => {
    exec(cmd, async (error, stdout, stderr) => {
      if (error) {
        resolve(
          NextResponse.json(
            { error: stderr || error.message },
            { status: 500 },
          ),
        );
      } else {
        try {
          const device = await Device.findById(deviceId);
          if (device) {
            device.status = "paired";
            await device.save();
          }

          resolve(NextResponse.json({ message: stdout }));
        } catch (dbError: unknown) {
          const errorMessage =
            dbError instanceof Error ? dbError.message : "Database error";
          resolve(
            NextResponse.json(
              { error: `Database update failed: ${errorMessage}` },
              { status: 500 },
            ),
          );
        }
      }
    });
  });
}
