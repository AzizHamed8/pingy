import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Devices";
import { logAction } from "@/lib/logAction";
import { getCurrentUser } from "@/lib/getCurrentUser"; // adjust this if you use a different method

export async function DELETE(
  req: NextRequest,
  context: { params: { id: string } },
) {
  const { id } = context.params;
  const data = await req.json();

  await connectToDatabase();

  const device = await Device.findById(id);
  if (!device) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (device.__v !== data.version) {
    return NextResponse.json({ error: "Version mismatch" }, { status: 409 });
  }

  await Device.findByIdAndDelete(id);

  const user = await getCurrentUser();
  await logAction({
    userId: user._id,
    username: user?.fullName || "Unknown",
    action: "delete",
    targetType: "device",
    targetName: device.name,
  });

  return NextResponse.json({ success: true });
}

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } },
) {
  const { id } = context.params;
  const data = await req.json();

  await connectToDatabase();

  const device = await Device.findById(id);
  if (!device) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (device.__v !== data.version) {
    return NextResponse.json({ error: "Version mismatch" }, { status: 409 });
  }

  await Device.findByIdAndUpdate(id, data, { new: true });

  const user = await getCurrentUser();
  await logAction({
    userId: user._id,
    username: user?.fullName || "Unknown",
    action: "update",
    targetType: "device",
    targetName: device.name,
  });

  return NextResponse.json({ success: true });
}
