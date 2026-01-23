import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route"

function safeJsonParse(text) {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return { error: text || "Non-JSON response from backend" };
  }
}

async function safeJson(res) {
  const text = await res.text();
  return safeJsonParse(text);
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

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
  } catch (err) {
    console.error("GET /api/projects failed:", err);
    return NextResponse.json(
      { error: "Fetch crashed", message: err?.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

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
  } catch (err) {
    console.error("POST /api/projects failed:", err);
    return NextResponse.json(
      { error: "Fetch crashed", message: err?.message },
      { status: 500 }
    );
  }
}
