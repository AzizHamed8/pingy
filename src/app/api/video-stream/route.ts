import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";

let videoProcess: any = null;

export async function POST(req: NextRequest) {
  try {
    const { action } = await req.json();
    
    if (action === "start") {
      if (videoProcess) {
        return NextResponse.json({ status: "already_running" });
      }
      
      const scriptPath = path.join(process.cwd(), "src", "scripts", "simple_video.py");
      videoProcess = spawn("python", [scriptPath]);
      
      // Wait a bit for server to start
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      return NextResponse.json({ 
        status: "started", 
        streamUrl: "http://localhost:8080/stream" 
      });
      
    } else if (action === "stop") {
      if (videoProcess) {
        videoProcess.kill();
        videoProcess = null;
      }
      return NextResponse.json({ status: "stopped" });
    }
    
  } catch (error) {
    console.error("Video stream error:", error);
    return NextResponse.json({ error: "Failed to manage video stream" }, { status: 500 });
  }
}

