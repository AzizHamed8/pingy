// app/api/device-info/route.ts
import { NextResponse } from "next/server";
import { execFileSync } from "child_process";
import { exec } from "child_process";
import { NextRequest } from "next/server";
import { Device } from "@/models/Devices"; // Adjust path as needed
import "@/lib/db"; // Ensure DB is connected

export async function GET() {
  const raw = execFileSync("python", ["src/scripts/Data.py"], {
    encoding: "utf8",
  });
  const data = JSON.parse(raw);
  return NextResponse.json(data);
}
export async function POST(req: NextRequest) {
  const { ip, port, deviceId } = await req.json();

  if (!ip || !port || !deviceId) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const cmd = `python src/scripts/device_info.py`;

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

          const data = JSON.parse(stdout);
          resolve(NextResponse.json({ message: data.results }));
        } catch (err: unknown) {
          const errorMessage =
            err instanceof Error ? err.message : "Unknown error";
          resolve(
            NextResponse.json(
              { error: `Failed to process response: ${errorMessage}` },
              { status: 500 },
            ),
          );
        }
      }
    });
  });
}