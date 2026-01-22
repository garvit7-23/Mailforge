"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";

export default function HomePage() {
  const { data: session, status } = useSession();

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <h1 style={{ fontSize: 32, fontWeight: 700 }}>MailForge</h1>
      <p style={{ marginTop: 8, color: "#555" }}>
        Dashboard to create projects, link sender emails, generate API keys, and
        send emails.
      </p>

      <div style={{ marginTop: 24, padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
        {status === "loading" ? (
          <p>Loading session...</p>
        ) : session?.user ? (
          <>
            <p>
              Logged in as <b>{session.user.email}</b>
            </p>

            <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
              <Link
                href="/dashboard"
                style={{
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: "black",
                  color: "white",
                  textDecoration: "none",
                }}
              >
                Go to Dashboard →
              </Link>

              <button
                onClick={() => signOut()}
                style={{
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: "#eee",
                  border: "1px solid #ddd",
                  cursor: "pointer",
                }}
              >
                Sign out
              </button>
            </div>
          </>
        ) : (
          <>
            <p>You are not logged in.</p>
            <button
              onClick={() => signIn("google")}
              style={{
                marginTop: 12,
                padding: "10px 14px",
                borderRadius: 10,
                background: "black",
                color: "white",
                border: "none",
                cursor: "pointer",
              }}
            >
              Sign in with Google
            </button>
          </>
        )}
      </div>
    </main>
  );
}
