"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { Environment } from "@/types/environments";
import { useRouter } from "next/navigation";
import Image from "next/image";

type Props = {
  selected: Environment | null;
  affectModal: boolean;
  setAffectModal: (open: boolean) => void;
  onAssign?: (user: {
    _id: string;
    fullName: string;
    imageUrl: string;
  }) => void; // new
};

interface User {
  _id: string;
  fullName: string;
  imageUrl: string;
}

export default function AffectEnvironmentModal({
  selected,
  affectModal,
  setAffectModal,
  onAssign,
}: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/api/users");
        const data = await response.json();
        setUsers(data);
      } catch {
        toast.error("Failed to fetch users");
      }
    };

    if (affectModal) {
      fetchUsers();
      setSelectedUserId(null); // reset selection
    }
  }, [affectModal]);

  const handleAffect = async () => {
    if (!selected || !selectedUserId) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/environments/${selected._id}/affect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: selectedUserId }),
      });

      if (response.ok) {
        const assignedUser = users.find((u) => u._id === selectedUserId);
        toast.success("Environment assigned successfully!");

        if (assignedUser && onAssign) {
          onAssign(assignedUser); // notify parent
        }

        setAffectModal(false);
        router.refresh();
      } else {
        toast.error("Failed to assign environment");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!affectModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
            Assign Environment
          </h2>
          <button
            onClick={() => setAffectModal(false)}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            ✕
          </button>
        </div>

        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Select User
          </label>
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {users.map((user) => (
              <button
                key={user._id}
                onClick={() => setSelectedUserId(user._id)}
                className={`flex w-full items-center gap-3 rounded-md px-4 py-2 text-left transition-colors ${
                  selectedUserId === user._id
                    ? "border border-blue-500 bg-blue-100 dark:border-blue-400 dark:bg-blue-900"
                    : "border border-gray-200 bg-white hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700"
                }`}
              >
                <Image
                  src={user.imageUrl}
                  alt={`${user.fullName}'s avatar`}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  {user.fullName}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button
            onClick={() => setAffectModal(false)}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleAffect}
            disabled={!selectedUserId || loading}
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Assigning..." : "Assign"}
          </button>
        </div>
      </div>
    </div>
  );
}
