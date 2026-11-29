// SECURITY: Global middleware for security headers, CSRF protection, and authentication enforcement.

import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// SECURITY: Public routes that don't require authentication
const publicRoutes = [
  "/",
  "/login",
  "/auth/login",
  "/signup",
  "/auth/register",
  "/api/auth",
  "/api/shared",
  "/api/reviews",
  "/extra/contact",
  "/extra/about",
];

// SECURITY: Check if route is public
function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/"),
  );
}

// Public media and font assets must remain available to anonymous pages.
// Keep this limited to static extensions so application and API routes remain
// protected by the authentication check below.
function isPublicAsset(pathname: string): boolean {
  return /\.(?:avif|gif|ico|jpe?g|mp4|png|svg|webm|webp|woff2?)$/i.test(pathname);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // SECURITY: Authentication enforcement
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  const isAuthenticated = !!token;

  // Redirect unauthenticated users to login for protected routes
  if (!isAuthenticated && !isPublicRoute(pathname) && !isPublicAsset(pathname)) {
    const loginUrl = new URL("/auth/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  const isApiRoute = pathname.startsWith("/api");
  const isNextAuthRoute = pathname.startsWith("/api/auth");

  // SECURITY: Use a per-request nonce for Next.js inline runtime scripts and
  // styles instead of allowing arbitrary inline code or eval-like execution.
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const cspHeader = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data: blob: https://images.unsplash.com https://upload.wikimedia.org https://*.fbcdn.net https://*.ufs.sh https://utfs.io",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("Content-Security-Policy", cspHeader);

  // User-specific API and authenticated page responses must not be stored or
  // replayed from a shared browser/CDN cache.
  if (isApiRoute || (isAuthenticated && !isPublicRoute(pathname))) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Vary", "Cookie");
  }

  // SECURITY: CSRF protection for custom API routes.
  const method = request.method.toUpperCase();
  const isMutatingMethod =
    method === "POST" ||
    method === "PUT" ||
    method === "PATCH" ||
    method === "DELETE";

  if (isApiRoute && !isNextAuthRoute && isMutatingMethod) {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    const requestOrigin = origin ?? (referer ? new URL(referer).origin : null);
    const appOrigin = request.nextUrl.origin;

    // If we have an origin and it doesn't match our own, reject.
    if (requestOrigin && requestOrigin !== appOrigin) {
      return new NextResponse(
        JSON.stringify({ success: false, message: "Invalid CSRF token" }),
        {
          status: 403,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    }
  }

  return response;
}

export const config = {
  // SECURITY: Apply to all routes except static files and Next.js internals
  matcher: [
    // Match all paths except static files
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
