// app/api/admin-settings/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db"; // adjust to your DB connect file
import { User } from "@/models/Users"; // adjust to your user model

export async function GET() {
  try {
    await connectToDatabase();

    const adminUser = await User.findOne({ role: "admin"});

    if (!adminUser || !adminUser.settings) {
      return NextResponse.json(
        { error: "Admin settings not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(adminUser.settings);
  } catch (err) {
    console.error("Error fetching admin settings:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
