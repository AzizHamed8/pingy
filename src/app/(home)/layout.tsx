"use client";

// CSS Imports
import "@/css/satoshi.css";
import "@/css/style.css";
import "jsvectormap/dist/jsvectormap.css";
import "flatpickr/dist/flatpickr.css";
// Clerk and Next.js Providers
import { ClerkProvider } from "@clerk/nextjs";
import { Providers } from "@/app/providers";

// Components

import NextTopLoader from "nextjs-toploader";
import ParticlesBackground from "@/components/ParticlesBackground";
import SyncUserOnLogin from "@/components/SyncUserOnLogin";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          {/* Wrap the entire layout with Providers for context */}
          <Providers>
            {/* Loader for smoother navigation */}
            <NextTopLoader showSpinner={false} />

            {/* Main Layout Section */}
            <div className="flex min-h-screen w-full flex-col bg-gray-2 dark:bg-[#020d1a]">
              <ParticlesBackground />
              {/* Main Content */}
              <SyncUserOnLogin />
              <main className="flex-1">{children}</main>
            </div>
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
