import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.MAILFORGE_API_URL) {
    return NextResponse.json({ error: "MAILFORGE_API_URL missing" }, { status: 500 });
  }

  if (!process.env.MAILFORGE_DASHBOARD_SECRET) {
    return NextResponse.json(
      { error: "MAILFORGE_DASHBOARD_SECRET missing" },
      { status: 500 }
    );
  }

  const res = await fetch(
    `${process.env.MAILFORGE_API_URL}/dashboard/projects/${id}/api-keys`,
    {
      method: "POST",
      headers: {
        "X-DASHBOARD-SECRET": process.env.MAILFORGE_DASHBOARD_SECRET,
        "X-USER-EMAIL": session.user.email,
      },
      cache: "no-store",
    }
  );

  const text = await res.text();

  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || "Invalid response from MailForge API" };
  }

  return NextResponse.json(data, { status: res.status });
}
