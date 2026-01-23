import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

function safeJsonParse(text: string) {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return { error: text || "Non-JSON response from backend" };
  }
}

async function safeJson(res: Response) {
  const text = await res.text();
  return safeJsonParse(text);
}

export async function GET() {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dashboardSecret = process.env.MAILFORGE_DASHBOARD_SECRET;
  const apiUrl = process.env.MAILFORGE_API_URL;

  if (!dashboardSecret || !apiUrl) {
    return NextResponse.json(
      { error: "Server env missing: MAILFORGE_API_URL or MAILFORGE_DASHBOARD_SECRET" },
      { status: 500 }
    );
  }

  const res = await fetch(`${apiUrl}/dashboard/projects`, {
    headers: {
      "X-DASHBOARD-SECRET": dashboardSecret,
      "X-USER-EMAIL": session.user.email,
    },
    cache: "no-store",
  });

  const data = await safeJson(res);
  return NextResponse.json(data, { status: res.status });
}

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dashboardSecret = process.env.MAILFORGE_DASHBOARD_SECRET;
  const apiUrl = process.env.MAILFORGE_API_URL;

  if (!dashboardSecret || !apiUrl) {
    return NextResponse.json(
      { error: "Server env missing: MAILFORGE_API_URL or MAILFORGE_DASHBOARD_SECRET" },
      { status: 500 }
    );
  }

  const body = await req.json();

  const res = await fetch(`${apiUrl}/dashboard/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-DASHBOARD-SECRET": dashboardSecret,
      "X-USER-EMAIL": session.user.email,
    },
    body: JSON.stringify(body),
  });

  const data = await safeJson(res);
  return NextResponse.json(data, { status: res.status });
}
