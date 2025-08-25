// /pages/api/sync-user.ts (or /app/api/sync-user/route.ts in Next.js 13+)

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { clerkClient } from "@clerk/clerk-sdk-node";
import { connectToDatabase } from "@/lib/db";
import { User as MongoUser } from "@/models/Users";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    await connectToDatabase();

    const existingUser = await MongoUser.findById(userId);
    if (existingUser) {
      return NextResponse.json({ message: "User already synced" });
    }

    const clerkUser = await clerkClient.users.getUser(userId);

    const newUser = new MongoUser({
      _id: clerkUser.id,
      fullName:
        `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim(),
      imageUrl: clerkUser.imageUrl ?? "",
      email: clerkUser.emailAddresses?.[0]?.emailAddress ?? "",
      role: clerkUser.publicMetadata?.role ?? "admin",
      environments: [], // initialize environment IDs array
    });

    await newUser.save();

    return NextResponse.json({ message: "User synced successfully" });
  } catch (error) {
    console.error("[SYNC_USER]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
