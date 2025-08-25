"use client";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="ml-w-full max-w-4xl">
        <SignUp
          routing="hash"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/environments"
        />
      </div>
    </div>
  );
}
