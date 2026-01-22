"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = React.use(params);



  const [senderEmail, setSenderEmail] = useState("");
  const [apiKey, setApiKey] = useState<string | null>(null);

  const [to, setTo] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [subject, setSubject] = useState("MailForge Test");
  const [text, setText] = useState("Hello from MailForge dashboard!");
  const [html, setHtml] = useState("<h1>MailForge</h1><p>Hello!</p>");

  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function addSender() {
    setErr(null);
    setMsg(null);
  
    const res = await fetch(`/api/projects/${projectId}/senders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: senderEmail }),
    });
  
    const text = await res.text();
  
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { error: text || "Invalid response" };
    }
  
    if (!res.ok) {
      setErr(data?.detail || data?.error || "Failed to add sender");
      return;
    }
  
    setMsg(`Sender added: ${data.email}`);
    setFromEmail(data.email);
  }
  

  async function createApiKey() {
    setErr(null);
    setMsg(null);
  
    const res = await fetch(`/api/projects/${projectId}/api-keys`, {
      method: "POST",
    });
  
    const text = await res.text();
  
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { error: text || "Invalid response" };
    }
  
    if (!res.ok) {
      setErr(data?.detail || data?.error || "Failed to create api key");
      return;
    }
  
    setApiKey(data?.api_key || null);
    setMsg("API key created (copy it now, it won't be shown again).");
  }
  
  

  async function sendTestEmail() {
    setLoading(true);
    setErr(null);
    setMsg(null);

    try {
      if (!apiKey) {
        setErr("Create an API key first.");
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_MAILFORGE_PUBLIC_API}/v1/emails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          to,
          from_email: fromEmail,
          subject,
          text,
          html,
        }),
      });

      const textRes = await res.text();

      let data: any = null;
      try {
        data = textRes ? JSON.parse(textRes) : null;
      } catch {
        data = { error: textRes || "Invalid response" };
      }


      if (!res.ok) {
        setErr(data?.detail || "Failed to queue email");
        return;
      }

      setMsg(`Queued email: ${data.id}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 26, fontWeight: 700 }}>Project</h1>
        <Link href="/dashboard" style={{ color: "#333" }}>
          ← Back
        </Link>
      </div>

      <p style={{ marginTop: 6, color: "#666", fontSize: 13 }}>
        Project ID: <b>{projectId}</b>
      </p>

      <section style={{ marginTop: 18, padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>1) Link Sender Email</h2>

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <input
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            placeholder="yourgmail@gmail.com"
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #ddd",
            }}
          />
          <button
            onClick={addSender}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: "black",
              color: "white",
              border: "none",
              cursor: "pointer",
            }}
          >
            Add
          </button>
        </div>

        <p style={{ marginTop: 8, color: "#666", fontSize: 13 }}>
          (For now it auto-verifies. Later we’ll add real verification.)
        </p>
      </section>

      <section style={{ marginTop: 18, padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>2) Generate API Key</h2>

        <button
          onClick={createApiKey}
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
          Create API Key
        </button>

        {apiKey && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: "#666" }}>API Key (copy now):</div>
            <pre
              style={{
                marginTop: 6,
                padding: 12,
                borderRadius: 10,
                border: "1px solid #eee",
                background: "#fafafa",
                overflowX: "auto",
              }}
            >
              {apiKey}
            </pre>
          </div>
        )}
      </section>

      <section style={{ marginTop: 18, padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>3) Send Test Email</h2>

        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="to@example.com"
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}
          />

          <input
            value={fromEmail}
            onChange={(e) => setFromEmail(e.target.value)}
            placeholder="from_email (must be linked)"
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}
          />

          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}
          />

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Text body"
            rows={3}
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}
          />

          <textarea
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            placeholder="HTML body"
            rows={4}
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}
          />
        </div>

        <button
          onClick={sendTestEmail}
          disabled={loading}
          style={{
            marginTop: 12,
            padding: "10px 14px",
            borderRadius: 10,
            background: "black",
            color: "white",
            border: "none",
            cursor: "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Sending..." : "Send Test Email"}
        </button>
      </section>

      {(msg || err) && (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 12, border: "1px solid #eee" }}>
          {msg && <p style={{ color: "green", margin: 0 }}>{msg}</p>}
          {err && <p style={{ color: "crimson", margin: 0 }}>{err}</p>}
        </div>
      )}
    </main>
  );
}
