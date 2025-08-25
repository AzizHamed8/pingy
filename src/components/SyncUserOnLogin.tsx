"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

export default function SyncUserOnLogin() {
  const { isSignedIn, isLoaded } = useUser();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetch("/api/sync-user")
        .then((res) => res.json())
        .then((data) => console.log("Sync user:", data.message))
        .catch((err) => {
          console.error("Failed to sync user", err);
        });
    }
  }, [isLoaded, isSignedIn]);

  return null;
}
