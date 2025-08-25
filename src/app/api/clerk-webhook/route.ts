import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/Users";

export async function POST(req: Request) {
  const body = await req.json();

  // Only handle user.created events
  if (body.type === "user.created") {
    await connectToDatabase();

    const { id, email_addresses, first_name, last_name, image_url } = body.data;
    const email = email_addresses?.[0]?.email_address || "";
    const fullName = [first_name, last_name].filter(Boolean).join(" ");

    // Always set role to "admin"
    await User.create({
      _id: id,
      fullName,
      imageUrl: image_url,
      email,
      role: "admin", // <-- force admin role
      assignedEnvironments: [],
      settings: {},
    });
  }

  return NextResponse.json({ success: true });
}