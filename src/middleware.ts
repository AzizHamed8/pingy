import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
const isPublicRoute = createRouteMatcher(["/", "/sign-in(.*)", "/sign-up(.*)"]);
export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    // Check if the user is authenticated
    const authObject = await auth();

    if (!authObject.userId) {
      const signInUrl = new URL("/sign-in", req.nextUrl.origin);
      signInUrl.searchParams.set("redirect_url", req.nextUrl.pathname); // Preserve return URL

      return NextResponse.redirect(signInUrl);
    }
  }
});
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public|api/healthcheck|.*\\.(?:json|ico|png|jpg|jpeg|svg|css|js)).*)",
    "/(api|trpc)(.*)",
  ],
};
