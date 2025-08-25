import { Device } from "./Devices";
export interface Environment {
  _id: string;
  name: string;
  networkName: string;
  createdAt: string;
  __v: number;
  status?: string; // Make __v required
  devices?: Device[];
  assignedUserId?: string;
  imageUrl?: string;
}
export interface IEnvironment {
  _id: string;
  name: string;
  networkName: string;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
}
export interface IDevice {
  _id: string;
  name: string;
  ipaddress: string;
  connexionport: number;
  environmentId: string;
  createdAt: string;
  updatedAt: string;
  status: string;
}
