"use client";
import Image from "next/image";
import { UserInfo } from "@/components/Layouts/header/user-info";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import Link from "next/link";
import { ThemeToggleSwitch } from "@/components/Layouts/header/theme-toggle";
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-100 dark:bg-gray-900">
      {/* Logo on Top Left */}
      <div className="absolute left-6 top-6 flex items-center gap-2">
        <Image src="/favicon.ico" alt="Logo" width={40} height={40} />
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
          PinGy
        </h1>
      </div>
      {/* themes on Top right */}
      <div className="absolute right-6 top-6 flex items-center gap-2">
        <SignedOut>
          <Link href="/sign-in">
            <span className="relative z-10 rounded-md bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600">
              Log In
            </span>
          </Link>
          <Link href="/sign-up">
            <span className="relative z-10 rounded-md bg-[#00BFFF] px-4 py-2 text-sm font-medium text-white shadow hover:bg-[#00A0CC]">
              Sign Up
            </span>
          </Link>
        </SignedOut>
        <ThemeToggleSwitch />
        <SignedIn>
          <div className="shrink-0">
            <UserInfo />
          </div>
        </SignedIn>
      </div>

      <main className="mt-18 flex flex-col items-center justify-center px-4 text-center md:px-10">
        <h1 className="text-5xl font-extrabold leading-tight text-gray-900 dark:text-white">
          Welcome to{" "}
          <span className="text-[#00BFFF] dark:text-[#00BFFF]">PinGy</span>{" "}
          Dashboard
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-xl text-gray-600 dark:text-gray-300">
          Connect and control all your devices with just a click.
        </p>
        <div className="mb-5 mr-16 mt-25">
          <Image
            src="/images/home/frog-join.png"
            alt="Frog"
            width={350} // Set the width
            height={250} // Set the height
            className="rounded-md" // Optional: add some styling (rounded corners)
          />
        </div>
        <SignedOut>
          <Link href="/sign-up">
            <span className="relative z-10 transform rounded-full bg-gray-600 px-12 py-4 text-xl font-semibold text-white shadow-xl transition-all duration-300 hover:bg-gray-400 hover:shadow-2xl">
              Get Started
            </span>
          </Link>
        </SignedOut>
        <SignedIn>
          <Link href="/environments">
            <span className="relative z-10 transform rounded-full bg-gray-600 px-12 py-4 text-xl font-semibold text-white shadow-xl transition-all duration-300 hover:bg-gray-400 hover:shadow-2xl">
              Dashboard
            </span>
          </Link>
        </SignedIn>
      </main>
      <footer className="mt-35 bg-gray-100 py-8 text-center text-gray-600 dark:bg-gray-800 dark:text-gray-300">
        <p>&copy; 2025 PinGy. All rights reserved.</p>
      </footer>
    </div>
  );
}
