export function serializeEnvironment(env: any) {
  return {
    id: env._id?.toString() ?? "",
    name: env.name,
    networkName: env.networkName,
    createdAt: env.createdAt?.toISOString() ?? "",
    updatedAt: env.updatedAt?.toISOString() ?? "",
    iconUrl: env.iconUrl || null,
  };
}
export function serializeDevice(device: any) {
  return {
    id: device._id?.toString() ?? "",
    name: device.name,
    ipAddress: device.ipAddress,
    connectionPort: device.connectionPort,
    environmentId: device.environmentId?.toString() ?? "",
    createdAt: device.createdAt?.toISOString() ?? "",
    updatedAt: device.updatedAt?.toISOString() ?? "",
  };
}
