// app/api/users/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db"; // your Mongoose helper
import { ObjectId } from "mongodb";

type RawUser = {
  _id: ObjectId;
  fullName: string;
  imageUrl?: string;
  role: string;
};

export async function GET() {
  try {
    // 1) Get the connected Mongoose instance
    const mongoose = await connectToDatabase();

    // 2) Grab the native Db from mongoose.connection
    const db = mongoose.connection.db;

    // 3) Query the 'users' collection for members
    const users = await db
      .collection("users") // no generic here
      .find({ role: "member" })
      .toArray();

    // 4) Format for the client
    const formatted = (users as RawUser[]).map((u) => ({
      _id: u._id.toString(),
      fullName: u.fullName,
      imageUrl: u.imageUrl ?? "/default-avatar.png",
    }));

    return NextResponse.json(formatted);
  } catch (err) {
    console.error("Failed to fetch users:", err);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
