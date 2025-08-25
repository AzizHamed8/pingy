import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/Users";

export async function getCurrentUser(email: string) {
  await connectToDatabase();
  console.log("Looking for email:", email);
  return User.findOne({ email });
}
