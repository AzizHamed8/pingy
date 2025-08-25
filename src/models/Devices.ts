import mongoose, { Schema, Document, models, model } from "mongoose";

export interface IDevice extends Document {
  name: string;
  ipaddress: string;
  connexionport: number;
  environmentId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  status: "paired" | "unpaired" | "unreachable" | "reachable" | "connected"; // <-- add this
  lastDisconnectedAt: Date | null;
}

const DeviceSchema = new Schema<IDevice>(
  {
    name: { type: String, required: true },
    ipaddress: { type: String, required: true },
    connexionport: { type: Number, required: true },
    status: {
      type: String,
      enum: ["unreachable", "reachable", "paired", "unpaired", "connected"], // feel free to adjust
      default: "unreachable",
    },
    environmentId: {
      type: Schema.Types.ObjectId,
      ref: "Environment",
      required: true,
    },
    lastDisconnectedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Device = models.Device || model<IDevice>("Device", DeviceSchema);
