import { getAuth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/Users";
import { NextResponse, NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  await connectToDatabase();

  const { userId } = getAuth(req);
  const currentUser = await User.findById(userId);
  const adminUser = await User.findOne({ role: "admin" });

  const userSettings = currentUser?.settings || {};
  const adminDefaults = adminUser.settings || {};

  const finalSettings = {
    checkIntervalConnected:
      userSettings.checkIntervalConnected ??
      adminDefaults.checkIntervalConnected,
    checkIntervalPaired:
      userSettings.checkIntervalPaired ?? adminDefaults.checkIntervalPaired,
    connectivityTimeout:
      userSettings.connectivityTimeout ?? adminDefaults.connectivityTimeout,
    checkStatusInterval:
      userSettings.checkStatusInterval ?? adminDefaults.checkStatusInterval,
  };

  return NextResponse.json(finalSettings);
}

export async function POST(req: NextRequest) {
  await connectToDatabase();

  const { userId } = getAuth(req);
  const newSettings = await req.json();

  const adminUser = await User.findOne({ role: "admin" });
  const adminDefaults = adminUser.settings || {};

  // Replace missing values in newSettings with admin defaults
  const mergedSettings = {
    checkIntervalConnected:
      newSettings.checkIntervalConnected ??
      adminDefaults.checkIntervalConnected,
    checkIntervalPaired:
      newSettings.checkIntervalPaired ?? adminDefaults.checkIntervalPaired,
    connectivityTimeout:
      newSettings.connectivityTimeout ?? adminDefaults.connectivityTimeout,
    checkStatusInterval:
      newSettings.checkStatusInterval ?? adminDefaults.checkStatusInterval,
  };

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { settings: mergedSettings },
    { new: true },
  );

  return NextResponse.json(updatedUser.settings);
}
