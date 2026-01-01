import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: "" }));
  const appPassword = process.env.APP_PASSWORD;

  // If no password is set, always allow.
  if (!appPassword) {
    const res = NextResponse.json({ ok: true });
    res.cookies.set("bulk_tagger_auth", "1", { httpOnly: true, sameSite: "lax", secure: true, path: "/" });
    return res;
  }

  if (password !== appPassword) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set("bulk_tagger_auth", "1", { httpOnly: true, sameSite: "lax", secure: true, path: "/" });
  return res;
}
