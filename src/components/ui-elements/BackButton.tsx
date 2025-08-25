"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface Props {
  className?: string;
}

export default function BackButton({ className = "" }: Props) {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className={`inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-100 hover:text-black focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    >
      <ArrowLeft className="h-4 w-4" />
      <span>Back</span>
    </button>
  );
}
