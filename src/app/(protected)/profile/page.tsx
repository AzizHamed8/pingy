"use client";

import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { UserProfile } from "@clerk/nextjs";

export default function UserProfilePage() {
  return (
    <div className="mx-auto w-full max-w-[970px]">
      <Breadcrumb pageName="Profile" />

      <UserProfile path={"/profile"} />
    </div>
  );
}
