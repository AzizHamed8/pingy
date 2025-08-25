// /app/api/logs/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Log } from "@/models/ActionLog";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { currentUser } from "@clerk/nextjs/server";

export async function GET() {
  await connectToDatabase();

  // Get the authenticated Clerk user
  const clerkUser = await currentUser();
  if (!clerkUser || !clerkUser.emailAddresses?.[0]?.emailAddress) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Extract email
  const email = clerkUser.emailAddresses[0].emailAddress;

  // Look up the user in your DB
  const user = await getCurrentUser(email);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch logs depending on role
  let logs;
  if (user.role === "admin") {
    logs = await Log.find().sort({ timestamp: -1 }).limit(100).lean();
  } else {
    logs = await Log.find({ userId: user._id })
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();
  }

  return NextResponse.json(logs);
}
