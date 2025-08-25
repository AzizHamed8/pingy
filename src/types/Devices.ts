export type Device = {
  _id: string;
  name: string;
  ipaddress: string;
  connexionport: number;
  environmentId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  status: "paired" | "unpaired" | "connected" | "unreachable" | "reachable";
};
