"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_DATA } from "./data";
import { ChevronUp } from "./icons";
import { MenuItem } from "./menu-item";
import { useSidebarContext } from "./sidebar-context";
import Image from "next/image";

export function Sidebar() {
  const pathname = usePathname();
  const { setIsOpen, isOpen, isMobile, toggleSidebar } = useSidebarContext();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  const toggleExpanded = (title: string) => {
    setExpandedItems((prev) => (prev.includes(title) ? [] : [title]));
  };

  useEffect(() => {
    NAV_DATA.some((section) =>
      section.items.some((item) =>
        item.items.some((subItem) => {
          if (subItem.url === pathname) {
            if (!expandedItems.includes(item.title)) {
              toggleExpanded(item.title);
            }
            return true;
          }
        }),
      ),
    );
  }, [pathname]);

  return (
    <>
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          collapsed ? "w-[72px]" : "w-[290px]",
          "overflow-hidden border-r border-gray-200 bg-white transition-all duration-200 ease-linear dark:border-gray-800 dark:bg-gray-900",
          isMobile ? "fixed bottom-0 top-0 z-50" : "sticky top-0 h-screen",
        )}
        aria-label="Main navigation"
      >
        {/* Collapse Toggle Button */}
        <div className="flex items-center justify-between px-4 py-4">
          <Link
            href="/"
            onClick={() => isMobile && toggleSidebar()}
            className="flex items-center gap-2"
          >
            <Image
              src="/images/favicon.ico"
              alt="Logo"
              width={30}
              height={30}
              className="object-contain"
            />
            {!collapsed && (
              <span className="text-xl font-bold text-black dark:text-white">
                PinGy
              </span>
            )}
          </Link>

          {!isMobile && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400"
              aria-label="Toggle Sidebar"
            >
              {collapsed ? "›" : "‹"}
            </button>
          )}
        </div>

        <div className="flex h-full flex-col pl-3 pr-2">
          <div className="relative z-[9999] pr-1">
            <div className="custom-scrollbar mt-4 flex-1 overflow-y-auto">
              {NAV_DATA.map((section) => (
                <div key={section.label} className="mb-6">
                  {!collapsed && (
                    <h2 className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                      {section.label}
                    </h2>
                  )}

                  <nav role="navigation" aria-label={section.label}>
                    <ul className="space-y-2">
                      {section.items.map((item) => (
                        <li key={item.title}>
                          {item.items.length ? (
                            <div>
                              <MenuItem
                                isActive={item.items.some(
                                  ({ url }) => url === pathname,
                                )}
                                onClick={() => toggleExpanded(item.title)}
                              >
                                <item.icon className="size-6 shrink-0" />
                                {!collapsed && <span>{item.title}</span>}
                                {!collapsed && (
                                  <ChevronUp
                                    className={cn(
                                      "ml-auto transition-transform duration-200",
                                      expandedItems.includes(item.title)
                                        ? "rotate-0"
                                        : "rotate-180",
                                    )}
                                  />
                                )}
                              </MenuItem>

                              {!collapsed &&
                                expandedItems.includes(item.title) && (
                                  <ul className="ml-9 mt-1 space-y-1.5">
                                    {item.items.map((subItem) => (
                                      <li key={subItem.title}>
                                        <MenuItem
                                          as="link"
                                          href={subItem.url}
                                          isActive={pathname === subItem.url}
                                        >
                                          <span>{subItem.title}</span>
                                        </MenuItem>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                            </div>
                          ) : (
                            (() => {
                              const href =
                                "url" in item
                                  ? item.url + ""
                                  : "/" +
                                    item.title
                                      .toLowerCase()
                                      .split(" ")
                                      .join("-");

                              return (
                                <MenuItem
                                  className="flex items-center gap-3 py-3"
                                  as="link"
                                  href={href}
                                  isActive={pathname === href}
                                >
                                  <item.icon className="size-6 shrink-0" />
                                  {!collapsed && <span>{item.title}</span>}
                                </MenuItem>
                              );
                            })()
                          )}
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
