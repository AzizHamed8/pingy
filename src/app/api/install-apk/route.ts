import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import { mkdirSync, existsSync } from "fs";
import path from "path";
import { exec } from "child_process";

export const dynamic = "force-dynamic"; // Required for file handling

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("apk") as File;

    if (!file || !file.name.endsWith(".apk")) {
      return NextResponse.json({ error: "Invalid APK file" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Save to /tmp directory
    const uploadDir = path.join(process.cwd(), "tmp");
    if (!existsSync(uploadDir)) mkdirSync(uploadDir);

    const filePath = path.join(uploadDir, file.name);
    await writeFile(filePath, buffer);

    const pythonScript = path.join(process.cwd(), "src/scripts/install_apk.py");

    return new Promise((resolve) => {
      exec(
        `python "${pythonScript}" "${filePath}"`,
        (error, stdout, stderr) => {
          if (error) {
            console.error("Script error:", stderr);
            return resolve(
              NextResponse.json(
                { error: stderr || error.message },
                { status: 500 },
              ),
            );
          }

          try {
            const result = JSON.parse(stdout);
            if (result.success) {
              return resolve(NextResponse.json({ message: result.message }));
            } else {
              return resolve(
                NextResponse.json(
                  { error: result.error || "Install failed" },
                  { status: 500 },
                ),
              );
            }
          } catch {
            return resolve(
              NextResponse.json(
                { error: "Invalid Python output" },
                { status: 500 },
              ),
            );
          }
        },
      );
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
