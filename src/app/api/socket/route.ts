import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const io = (global as any).io;
  if (!io) {
    return new NextResponse("Socket server not initialized", { status: 500 });
  }

  return new NextResponse("Socket server is running");
}

export async function POST(req: Request) {
  return GET(req);
}
