import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    if (session) {
      return NextResponse.redirect(new URL(`/${session.user.id}`, request.url));
    }
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  const session = await auth.api.getSession({
    headers: request.headers,
  });
  if (!session) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/((?!api|_next/static|_next/image|favicon.ico|auth).*)"],
};
