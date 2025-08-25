// /app/api/me/route.ts
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { currentUser } from "@clerk/nextjs/server";

export async function GET() {
  const clerkUser = await currentUser();
  console.log("Clerk user:", clerkUser);

  if (!clerkUser || !clerkUser.emailAddresses?.[0]?.emailAddress)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const email = clerkUser.emailAddresses[0].emailAddress;
  const user = await getCurrentUser(email); // <-- Pass email here
  console.log("DB user:", user);

  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    _id: user._id,
    fullName: user.fullName,
    role: user.role,
  });
}
