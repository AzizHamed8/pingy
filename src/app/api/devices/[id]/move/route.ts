// src/app/api/devices/[id]/move/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Devices";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { Log } from "@/models/ActionLog";

interface Params {
  params: { id: string };
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = params;

  try {
    await connectToDatabase();

    const { environmentId } = await request.json();

    const updated = await Device.findByIdAndUpdate(
      id,
      { environmentId, updatedAt: new Date() },
      { new: true },
    );

    if (!updated) {
      return NextResponse.json({ error: "Device not found" }, { status: 404 });
    }

    const user = await getCurrentUser();

    if (user) {
      await Log.create({
        userId: user._id,
        username: user.fullName,
        action: "move",
        targetType: "device",
        targetName: updated.name,
        timestamp: new Date(),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("MoveDevice error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
