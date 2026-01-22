"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";

type Project = {
  id: string;
  name: string;
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function loadProjects() {
    setErr(null);
  
    const res = await fetch("/api/projects", { cache: "no-store" });
  
    // safe parse (handles empty body)
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
  
    if (!res.ok) {
      setErr(data?.error || "Failed to load projects");
      return;
    }
  
    setProjects(Array.isArray(data) ? data : []);
  }
  


  async function createProject() {
    if (!name.trim()) return;
  
    setLoading(true);
    setErr(null);
  
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
  
      // safe parse (handles empty body)
      const text = await res.text();
      const data = text ? JSON.parse(text) : null;
  
      if (!res.ok) {
        setErr(data?.error || "Failed to create project");
        return;
      }
  
      setName("");
      await loadProjects();
    } catch (e: any) {
      setErr(e?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }
  

  useEffect(() => {
    if (status === "authenticated") {
      loadProjects();
    }
  }, [status]);

  if (status === "loading") {
    return (
      <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
        <p>Loading...</p>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Dashboard</h1>
        <p style={{ marginTop: 8 }}>You must login to continue.</p>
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
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Projects</h1>
        <Link href="/" style={{ color: "#333" }}>
          ← Home
        </Link>
      </div>

      <p style={{ marginTop: 6, color: "#555" }}>
        Logged in as <b>{session.user.email}</b>
      </p>

      <section style={{ marginTop: 20, padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Create a new project</h2>

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project name (e.g. Demo)"
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #ddd",
            }}
          />
          <button
            onClick={createProject}
            disabled={loading}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: "black",
              color: "white",
              border: "none",
              cursor: "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>

        {err && <p style={{ marginTop: 10, color: "crimson" }}>{err}</p>}
      </section>

      <section style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Your projects</h2>

        {projects.length === 0 ? (
          <p style={{ marginTop: 10, color: "#666" }}>No projects yet.</p>
        ) : (
          <div style={{ marginTop: 10, display: "grid", gap: 12 }}>
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/project/${p.id}`}
                style={{
                  display: "block",
                  padding: 14,
                  borderRadius: 12,
                  border: "1px solid #eee",
                  textDecoration: "none",
                  color: "black",
                }}
              >
                <div style={{ fontWeight: 700 }}>{p.name}</div>
                <div style={{ marginTop: 6, color: "#666", fontSize: 13 }}>{p.id}</div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
