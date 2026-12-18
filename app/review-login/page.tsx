"use client";

// A plain password login, used only by the Shopify App Store reviewer. Shopify's test-account
// policy forbids OTP/2FA/SSO logins, and this app otherwise has no password login at all — see
// POST /seller-auth/test-login in notmade-backend. Not linked from anywhere in the product.

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, setToken } from "../lib/seller-api";

export default function ReviewLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api.testLogin(password);
      setToken(res.token);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      <form onSubmit={submit} style={{ width: 320, padding: 32, border: "1px solid #e5e5e5", borderRadius: 12 }}>
        <h1 style={{ fontSize: 18, margin: "0 0 4px" }}>NOTMADE Seller — reviewer login</h1>
        <p style={{ fontSize: 13, color: "#666", margin: "0 0 20px" }}>For Shopify App Store review only.</p>
        <input
          type="password"
          autoFocus
          autoComplete="current-password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", fontSize: 14, border: "1px solid #ccc", borderRadius: 8, marginBottom: 12 }}
        />
        {error && <p style={{ color: "#c0392b", fontSize: 13, margin: "0 0 12px" }}>{error}</p>}
        <button
          type="submit"
          disabled={busy || !password}
          style={{ width: "100%", padding: "10px 12px", fontSize: 14, fontWeight: 600, borderRadius: 8, border: "none", background: "#111", color: "#fff", cursor: busy ? "default" : "pointer" }}
        >
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
    </div>
  );
}
