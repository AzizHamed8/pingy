import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const packageName = body.packageName;

    if (!packageName || typeof packageName !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid package name" },
        { status: 400 },
      );
    }

    return new Promise((resolve) => {
      const process = spawn("python", [
        "src/scripts/uninstall_app.py",
        packageName,
      ]);

      let stdout = "";
      let stderr = "";

      process.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      process.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      process.on("close", (code) => {
        if (code === 0) {
          resolve(
            NextResponse.json({
              success: true,
              message: `Uninstalled ${packageName}`,
              output: stdout,
            }),
          );
        } else {
          resolve(
            NextResponse.json(
              {
                success: false,
                error: `Failed to uninstall ${packageName}`,
                output: stdout,
                stderr,
              },
              { status: 500 },
            ),
          );
        }
      });
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", details: (error as Error).message },
      { status: 500 },
    );
  }
}
