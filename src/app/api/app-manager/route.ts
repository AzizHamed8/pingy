import { NextResponse } from "next/server";
import { execFile } from "child_process";
import path from "path";

async function runScript(searchName: string) {
  const scriptPath = path.resolve(process.cwd(), "src/scripts/app_manager.py");

  return new Promise((resolve, reject) => {
    execFile("python", [scriptPath, searchName], (error, stdout, stderr) => {
      if (error) {
        console.error(stderr);
        reject(stderr || error.message);
        return;
      }
      try {
        const data = JSON.parse(stdout);
        resolve(data);
      } catch (e) {
        reject("Failed to parse script output");
      }
    });
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  if (!query) {
    return NextResponse.json(
      { error: "Missing query parameter 'q'" },
      { status: 400 },
    );
  }

  try {
    const data = await runScript(query);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const query = body.searchName || "";

  if (!query) {
    return NextResponse.json(
      { error: "Missing 'searchName' in request body" },
      { status: 400 },
    );
  }

  try {
    const data = await runScript(query);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || String(error) },
      { status: 500 },
    );
  }
}
