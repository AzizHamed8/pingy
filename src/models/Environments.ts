import mongoose, { Schema, Document, models, model } from "mongoose";

export interface IEnvironment extends Document {
  name: string;
  networkName: string;
  createdAt: Date;
  updatedAt: Date;
  __v?: number;
  deviceCount?: number;
}

const EnvironmentSchema = new Schema<IEnvironment>(
  {
    name: { type: String, required: true },
    networkName: { type: String, required: true },
  },
  { timestamps: true },
);

export const Environment =
  mongoose.models.Environment || model("Environment", EnvironmentSchema);
