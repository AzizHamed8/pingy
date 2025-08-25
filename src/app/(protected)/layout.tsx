import "@/css/satoshi.css";
import "@/css/style.css";
import { Sidebar } from "@/components/Layouts/sidebar";
import "jsvectormap/dist/jsvectormap.css";
import "flatpickr/dist/flatpickr.css";
import { Header } from "@/components/Layouts/header";
import type { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import type { PropsWithChildren } from "react";
import { Providers } from "../providers";
import { ClerkProvider, SignIn } from "@clerk/nextjs";
import { Toaster } from "sonner";
import SyncUserOnLogin from "@/components/SyncUserOnLogin";

export const metadata: Metadata = {
  title: {
    template: "%s | NextAdmin - Next.js Dashboard Kit",
    default: "NextAdmin - Next.js Dashboard Kit",
  },
  description:
    "Next.js admin dashboard toolkit with 200+ templates, UI components, and integrations for fast dashboard development.",
};

export default function Layout({ children }: PropsWithChildren) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          <Providers>
            <NextTopLoader showSpinner={false} />

            <div className="flex min-h-screen">
              <Sidebar />

              <div className="w-full overflow-visible bg-gray-2 dark:bg-[#020d1a]">
                <div id="portal-root"></div>
                <Header />
                <SyncUserOnLogin />
                <main className="isolate mx-auto w-full max-w-screen-2xl overflow-visible p-4 md:p-6 2xl:p-10">
                  {children}
                </main>
              </div>
            </div>
            <Toaster />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
