"use client";

import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export function UserInfo() {
  return (
    <div className="flex items-center gap-3">
      <UserButton
        afterSignOutUrl="/"
        appearance={{
          elements: {
            avatarBox: "size-12", // Adjust the size of the avatar
          },
        }}
      />
    </div>
  );
}
