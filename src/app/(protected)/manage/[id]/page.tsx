import { Metadata } from "next";
import { getEnvironmentById, getDevicesByEnvironmentId } from "@/lib/data";
import EnvironmentPage from "@/components/EnvironmentEdit";
import { notFound } from "next/navigation";
import BackButton from "@/components/ui-elements/BackButton";

export const metadata: Metadata = {
  title: "Manage Environment",
};

interface PageProps {
  params: {
    id: string;
  };
}

function toPlainObject<T = any>(doc: any): T {
  return JSON.parse(JSON.stringify(doc));
}

const ManageEnvironmentsPage = async ({ params }: PageProps) => {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  const rawEnvironment = await getEnvironmentById(id);
  if (!rawEnvironment) return notFound();

  const environment = toPlainObject(rawEnvironment);
  const devices = (await getDevicesByEnvironmentId(id)).map(toPlainObject);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-900 sm:px-8">
      <div className="max-w-6xl justify-end">
        <BackButton className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow hover:bg-gray-100 hover:text-black dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:hover:text-white" />
      </div>
      <EnvironmentPage environment={environment} initialDevices={devices} />
    </main>
  );
};

export default ManageEnvironmentsPage;
