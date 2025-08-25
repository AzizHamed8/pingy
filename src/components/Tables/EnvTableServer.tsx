// EnvironmentTableServer.tsx
import { getEnvironmentTableData } from "./fetch";
import EnvironmentTableClient from "./EnvTableClient";

export default async function EnvironmentTableServer() {
  const environments = await getEnvironmentTableData();
  return <EnvironmentTableClient environments={environments} />;
}
