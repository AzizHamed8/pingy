import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // Clerk user ID
    fullName: String,
    imageUrl: String,
    email: String,
    role: { type: String, default: "user" },
    assignedEnvironments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Environment",
      },
    ],
    settings: {
      checkIntervalConnected: Number,
      checkIntervalPaired: Number,
      checkStatusInterval: Number,
      connectivityTimeout: Number,
    },
  },
  { timestamps: true },
);

export const User = mongoose.models.User || mongoose.model("User", UserSchema);
