"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
      setBusy(false);
    }
  }
  return (
    <div className="login-card">
      <LockKeyhole size={28} />
      <span className="eyebrow">YOUR PORTFOLIO STUDIO</span>
      <h1>Welcome back.</h1>
      <p>Good work deserves a good home. Make yourself at home.</p>
      {!configured ? (
        <div className="notice">
          <strong>Set up your admin account</strong>
          <p>
            Add an admin username and password hash to the MySQL database using
            Workbench, then sign in here.
          </p>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label>
            Username
            <input
              type="text"
              name="username"
              required
              maxLength={100}
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              maxLength={256}
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-dark" disabled={busy}>
            {busy ? "Signing in…" : "Sign in to the studio"}
            <ArrowUpRight size={17} />
          </button>
        </form>
      )}
    </div>
  );
}
