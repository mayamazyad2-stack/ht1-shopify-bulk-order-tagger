import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

export function middleware(req: NextRequest) {
  const appPassword = process.env.APP_PASSWORD;

  // If no password is configured, allow access.
  if (!appPassword) return NextResponse.next();

  const url = req.nextUrl.clone();
  const isLogin = url.pathname.startsWith("/login");

  const authCookie = req.cookies.get("bulk_tagger_auth")?.value;

  if (authCookie === "1") {
    if (isLogin) {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (isLogin) return NextResponse.next();

  url.pathname = "/login";
  return NextResponse.redirect(url);
}
