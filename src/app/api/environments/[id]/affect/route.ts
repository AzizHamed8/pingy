// app/api/environments/[id]/affect/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db"; // your Mongoose helper
import { ObjectId } from "mongodb";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const { id: environmentId } = params;
  const { userId } = await req.json();

  if (!userId || !environmentId) {
    return NextResponse.json(
      { message: "Missing userId or environmentId" },
      { status: 400 },
    );
  }

  try {
    // 1) connect via Mongoose
    const mongoose = await connectToDatabase();
    // 2) grab native Db
    const db = mongoose.connection.db;

    // 3) find the user
    const user = await db.collection("users").findOne({ _id: userId });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // 4) check assignedEnvironments exists, dedupe
    const assignedEnvIds = Array.isArray(user.assignedEnvironments)
      ? user.assignedEnvironments
      : [];
    const already = assignedEnvIds.some(
      (oid: ObjectId | string) => oid.toString() === environmentId,
    );

    if (!already) {
      // 5) push new ObjectId
      await db.collection("users").updateOne(
        { _id: userId },
        {
          $push: {
            assignedEnvironments: new ObjectId(environmentId),
          },
        },
      );
    }

    // 6) fetch updated user (to get imageUrl)
    const updated = await db.collection("users").findOne({ _id: userId });
    const imageUrl = updated?.imageUrl || "/default-avatar.png";

    return NextResponse.json({ imageUrl });
  } catch (err) {
    console.error("Error assigning environment:", err);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
