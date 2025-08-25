import EnvironmentTableClient from "@/components/Tables/EnvTableClient";
import { Metadata } from "next";
import { getEnvironmentTableData } from "@/components/Tables/fetch";
import AddEnvironmentModal from "@/components/AddEnvironmentModal";
import { Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "Environments",
};

const EnvironmentsPage = async () => {
  const environments = await getEnvironmentTableData();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* ✨ Header */}
      <div className="relative mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-blue-400 via-blue-600 to-blue-800 px-6 py-5 shadow-lg">
        <div className="flex items-center gap-3">
          <Globe className="h-6 w-6 text-white" />
          <div>
            <h1 className="text-xl font-semibold text-white">Environments</h1>
            <p className="text-sm text-white/80">
              Manage your connected environments and configurations.
            </p>
          </div>
        </div>
        <div>
          <AddEnvironmentModal />
        </div>
      </div>

      {/* 📊 Table */}
      <EnvironmentTableClient environments={environments} />
    </main>
  );
};

export default EnvironmentsPage;
