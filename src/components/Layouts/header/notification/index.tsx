"use client";

import {
  Dropdown,
  DropdownContent,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { BellIcon } from "./icons";
import { createPortal } from "react-dom";

interface NotificationItem {
  id: string;
  image: string; // You might want to assign a default icon here since backend doesn't send image
  title: string;
  subTitle: string;
}

export function Notification() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isDotVisible, setIsDotVisible] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const socket: Socket = io("http://localhost:3000"); // your backend URL

    socket.on("connect", () => {
      console.log("Socket connected");
    });

    // Listen for the backend "status_update" event (your Python backend emits this)
    socket.on(
      "status_update",
      (data: {
        deviceId: string;
        name: string;
        status: string;
        timestamp: string;
      }) => {
        const newNotification: NotificationItem = {
          id: data.deviceId + "-" + data.timestamp, // unique id based on device and timestamp
          image: "/icons/device-icon.png", // use a default device icon or change as you want
          title: `Device ${data.name} status update`,
          subTitle: `Status changed to: ${data.status} at ${new Date(data.timestamp).toLocaleTimeString()}`,
        };
        setNotifications((prev) => [newNotification, ...prev]);
        setIsDotVisible(true);
      },
    );

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  function handleSetIsOpen(value: React.SetStateAction<boolean>) {
    setIsOpen((prev) => {
      const newValue = typeof value === "function" ? value(prev) : value;
      if (!newValue) setIsDotVisible(false);
      return newValue;
    });
  }

  return (
    <Dropdown isOpen={isOpen} setIsOpen={handleSetIsOpen}>
      <DropdownTrigger
        className="z-[999] grid size-12 place-items-center rounded-full border bg-gray-2 text-dark outline-none hover:text-primary focus-visible:border-primary focus-visible:text-primary dark:border-dark-4 dark:bg-dark-3 dark:text-white dark:focus-visible:border-primary"
        aria-label="View Notifications"
      >
        <span className="relative">
          <BellIcon />

          {isDotVisible && (
            <span
              className={cn(
                "absolute right-0 top-0 z-1 size-2 rounded-full bg-red-light ring-2 ring-gray-2 dark:ring-dark-3",
              )}
            >
              <span className="absolute inset-0 -z-1 animate-ping rounded-full bg-red-light opacity-75" />
            </span>
          )}
        </span>
      </DropdownTrigger>
      {isOpen &&
        createPortal(
          <DropdownContent className="fixed right-4 top-16 z-[999] -ml-4 max-h-[23rem] w-64 border border-stroke bg-white px-3.5 py-3 shadow-md dark:border-dark-3 dark:bg-gray-dark min-[350px]:min-w-[16rem]">
            <div className="mb-1 flex items-center justify-between px-2 py-1.5">
              <span className="text-lg font-medium text-dark dark:text-white">
                Notifications
              </span>
              <span className="rounded-md bg-primary px-[9px] py-0.5 text-xs font-medium text-white">
                {notifications.length} new
              </span>
            </div>
            <ul className="mb-3 max-h-[23rem] space-y-1.5 overflow-y-auto">
              {notifications.length === 0 ? (
                <li className="text-center text-sm text-gray-500 dark:text-gray-400">
                  No notifications
                </li>
              ) : (
                notifications.map((item) => (
                  <li key={item.id} role="menuitem">
                    <Link
                      href="#"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-4 rounded-lg px-2 py-1.5 outline-none hover:bg-gray-2 focus-visible:bg-gray-2 dark:hover:bg-dark-3 dark:focus-visible:bg-dark-3"
                    >
                      <div>
                        <strong className="block text-sm font-medium text-dark dark:text-white">
                          {item.title}
                        </strong>

                        <span className="truncate text-sm font-medium text-dark-5 dark:text-dark-6">
                          {item.subTitle}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </DropdownContent>,
          document.getElementById("portal-root")!,
        )}
    </Dropdown>
  );
}
