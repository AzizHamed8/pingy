import { connectToDatabase } from "@/lib/db";
import { Log } from "@/models/ActionLog";

interface LogParams {
  userId: string;
  username: string;
  action: "create" | "update" | "delete" | "move";
  targetType: "device" | "environment";
  targetName: string;
}

export async function logAction({
  userId,
  username,
  action,
  targetType,
  targetName,
}: LogParams) {
  await connectToDatabase();

  await Log.create({
    userId,
    username,
    action,
    targetType,
    targetName,
    timestamp: new Date(),
  });
}
