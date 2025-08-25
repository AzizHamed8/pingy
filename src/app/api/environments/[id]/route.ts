import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Environment } from "@/models/Environments";
import { Device } from "@/models/Devices";
import { Log } from "@/models/ActionLog";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { currentUser } from "@clerk/nextjs/server";

export async function DELETE(
  req: NextRequest,
  context: { params: { id: string } },
) {
  const { id } = context.params;
  const data = await req.json();
  await connectToDatabase();

  const env = await Environment.findById(id);
  if (!env) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (env.__v !== data.version) {
    return NextResponse.json({ error: "Version mismatch" }, { status: 409 });
  }

  // 🧹 Delete all devices tied to this environment
  await Device.deleteMany({ environmentId: id });

  // 🗑️ Delete the environment itself
  await Environment.findByIdAndDelete(id);

  // 📝 Log the deletion
  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress;
  const user = email ? await getCurrentUser(email) : null;
  if (user) {
    await Log.create({
      userId: user._id,
      username: user.fullName,
      action: "delete",
      targetType: "environment",
      targetName: env.name,
      timestamp: new Date(),
    });
  }

  return NextResponse.json({ success: true });
}

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } },
) {
  const { id } = context.params;
  const data = await req.json();

  await connectToDatabase();

  const env = await Environment.findById(id);
  if (!env) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (env.__v !== data.version) {
    return NextResponse.json({ error: "Version mismatch" }, { status: 409 });
  }

  await Environment.findByIdAndUpdate(id, data);

  // 📝 Log the update
  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress;
  const user = email ? await getCurrentUser(email) : null;
  if (user) {
    await Log.create({
      userId: user._id,
      username: user.fullName,
      action: "update",
      targetType: "environment",
      targetName: env.name,
      timestamp: new Date(),
    });
  }

  return NextResponse.json({ success: true });
}
