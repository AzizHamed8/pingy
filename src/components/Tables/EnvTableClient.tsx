"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { Eye, Trash2, Pencil, UserPlus } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { Environment } from "@/types/environments";
import ViewEnvironmentModal from "@/components/ui-elements/ViewEnvModal";
import EditEnvironmentModal from "@/components/ui-elements/EditEnvModal";
import AffectEnvironmentModal from "@/components/ui-elements/AffectEnvModal";

type Props = {
  environments: Environment[];
};

export default function EnvTableClient({ environments: initialEnvs }: Props) {
  const { user, isLoaded: isUserLoaded } = useUser();
  const [envs, setEnvs] = useState<Environment[]>(initialEnvs);
  const [assignedImages, setAssignedImages] = useState<Record<string, string>>({});
  const [selectedEnv, setSelectedEnv] = useState<Environment | null>(null);
  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [affectModal, setAffectModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const role = user?.publicMetadata?.role;
  const isAdmin = role === "admin";

  const perPage = 6;
  const totalPages = Math.ceil(envs.length / perPage);
  const paginated = envs.slice((page - 1) * perPage, page * perPage);

  useEffect(() => {
    const fetchAssignedImages = async () => {
      const mapping: Record<string, string> = {};

      for (const env of envs) {
        if ((env as any).assignedUserId) {
          try {
            const res = await fetch(`/api/users/${(env as any).assignedUserId}`);
            if (res.ok) {
              const user = await res.json();
              mapping[env._id] = user.imageUrl || "/default-avatar.png";
            }
          } catch (error) {
            console.error("Failed to fetch user image for env:", env._id);
          }
        }
      }

      setAssignedImages(mapping);
    };

    fetchAssignedImages();
  }, [envs]);

  const handleView = (e: Environment) => {
    setSelectedEnv(e);
    setViewModal(true);
  };

  const handleEdit = (e: Environment) => {
    setSelectedEnv(e);
    setEditModal(true);
  };

  const handleAffect = (e: Environment) => {
    setSelectedEnv(e);
    setAffectModal(true);
  };

  const handleDelete = async () => {
    if (!confirmDeleteId || !selectedEnv) return;
    try {
      const res = await fetch(`/api/environments/${confirmDeleteId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: selectedEnv.__v }),
      });
      if (res.ok) {
        setEnvs((prev) => prev.filter((x) => x._id !== confirmDeleteId));
        toast.success("Environment deleted!");
      } else {
        toast.error("Delete failed");
      }
    } catch {
      toast.error("Unexpected error");
    }
    setConfirmDeleteId(null);
    setSelectedEnv(null);
  };

  if (!isUserLoaded) {
    return <div>Loading user…</div>;
  }

  return (
    <>
      <div className="overflow-visible rounded-lg bg-white p-6 shadow-lg dark:bg-gray-900 sm:p-8">
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((env) => (
            <div
              key={env._id}
              className="group relative min-h-[320px] rounded-2xl border border-gray-200 bg-white p-8 shadow-md transition-transform duration-300 hover:scale-[1.02] hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex h-full flex-col">
                <div className="mb-8">
                  {env.imageUrl && (
                    <div className="mb-4 flex justify-center">
                      <div className="flex h-22 w-22 items-center justify-center overflow-hidden rounded bg-white/10">
                        <img
                          src={env.imageUrl}
                          alt={env.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    </div>
                  )}
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {assignedImages[env._id] && (
                        <div className="relative">
                          <Image
                            src={assignedImages[env._id]}
                            alt="Assigned user avatar"
                            width={64}
                            height={64}
                            className="h-16 w-16 rounded-full object-cover shadow-md transition-transform group-hover:scale-105"
                          />
                          <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white bg-green-500 dark:border-gray-800" />
                        </div>
                      )}
                      <div>
                        <Link
                          href={`/manage/${env._id}`}
                          className="block text-2xl font-semibold text-gray-800 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                        >
                          {env.name}
                        </Link>
                        <p className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                          {env.networkName}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-5 py-2 text-sm font-semibold tracking-wide ${
                        env.status === "Empty"
                          ? "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                          : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      }`}
                    >
                      {env.status}
                    </span>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-gray-100 pt-6 dark:border-gray-700">
                  <button
                    onClick={() => handleView(env)}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                  >
                    <Eye className="h-6 w-6" />
                    <span className="text-base">View</span>
                  </button>
                  <button
                    onClick={() => handleEdit(env)}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20"
                  >
                    <Pencil className="h-6 w-6" />
                    <span className="text-base">Edit</span>
                  </button>
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => handleAffect(env)}
                        className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20"
                      >
                        <UserPlus className="h-6 w-6" />
                        <span className="text-base">Assign</span>
                      </button>
                      <button
                        onClick={() => {
                          setConfirmDeleteId(env._id);
                          setSelectedEnv(env);
                        }}
                        className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="h-6 w-6" />
                        <span className="text-base">Delete</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="rounded bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300 disabled:opacity-50 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-300">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="rounded bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300 disabled:opacity-50 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
          >
            Next
          </button>
        </div>
      </div>
      <ViewEnvironmentModal
        viewModal={viewModal}
        setViewModal={setViewModal}
        selected={selectedEnv}
        onAddDevice={() => {}}
      />
      <EditEnvironmentModal
        editModal={editModal}
        setEditModal={setEditModal}
        selected={selectedEnv}
      />
      <AffectEnvironmentModal
        selected={selectedEnv}
        affectModal={affectModal}
        setAffectModal={setAffectModal}
        onAssign={({ imageUrl }) => {
          if (!selectedEnv) return;
          setAssignedImages((prev) => ({
            ...prev,
            [selectedEnv._id]: imageUrl,
          }));
        }}
      />
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Are you sure you want to delete this environment?
            </h2>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => {
                  setConfirmDeleteId(null);
                  setSelectedEnv(null);
                }}
                className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}