// actions/environment.ts
"use server";

import { connectToDatabase } from "@/lib/db";
import { Environment } from "@/models/Environments";
import { serializeEnvironment } from "@/lib/serialize";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { Log } from "@/models/ActionLog";

export async function addEnvironment(data: {
  name: string;
  networkName: string;
}) {
  await connectToDatabase();

  // Check if the environment name already exists
  const existingEnvironment = await Environment.findOne({ name: data.name });
  if (existingEnvironment) {
    throw new Error("Environment with this name already exists");
  }

  // Create the new environment
  const env = await Environment.create(data);

  // Log the action
  const user = await getCurrentUser();
  if (user) {
    await Log.create({
      userId: user._id,
      username: user.fullName,
      action: "create",
      targetType: "environment",
      targetName: env.name,
      timestamp: new Date(),
    });
  }

  // Return the serialized environment object
  return serializeEnvironment(env.toObject());
}
