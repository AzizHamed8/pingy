import mongoose, { Schema, models } from "mongoose";

const logSchema = new Schema({
  userId: { type: String, required: true },
  username: { type: String, required: true },
  action: {
    type: String,
    enum: ["create", "update", "delete", "move"],
    required: true,
  },
  targetType: { type: String, enum: ["device", "environment"], required: true },
  targetName: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

export const Log = models?.Log || mongoose.model("Log", logSchema);
