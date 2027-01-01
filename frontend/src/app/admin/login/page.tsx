"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import styles from "@/components/admin/admin.module.css";

export default function AdminLoginPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    // Check if already authenticated first
    apiFetch("/api/auth/me")
      .then(() => {
        if (active) router.replace("/admin");
      })
      .catch(async () => {
        try {
          const status = await apiFetch<{ setupRequired: boolean }>("/api/auth/status");
          if (active) setSetupRequired(status.setupRequired);
        } catch {
          // Keep the login screen clean; errors will surface on submit if API is offline
        } finally {
          if (active) setChecking(false);
        }
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (setupRequired) {
        await apiFetch("/api/auth/setup", {
          method: "POST",
          body: JSON.stringify({ name, email, password }),
        });
      } else {
        await apiFetch("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
      }
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className={styles.authPage}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div className={styles.spinner} />
          <p style={{ margin: 0, color: "#64748b", fontSize: 13.5 }}>Loading admin portal…</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <div className={styles.authBrand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/csec-logo.png" alt="CSEC ASTU" className={styles.authLogo} />
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "3px 9px",
              borderRadius: 999,
              background: "#ecfeff",
              color: "#0891b2",
              fontSize: 11.5,
              fontWeight: 600,
              border: "1px solid #a5f3fc",
            }}
          >
            <ShieldCheck size={13} />
            Admin Console
          </span>
        </div>

        <h1 className={styles.authTitle} style={{ marginBottom: setupRequired ? 8 : 22 }}>
          {setupRequired ? "Create super admin account" : "Sign in"}
        </h1>
        {setupRequired && (
          <p className={styles.authSub}>
            Complete this one-time setup to create the first administrator account.
          </p>
        )}

        {setupRequired && (
          <div className={`${styles.authAlert} ${styles.authAlertInfo}`}>
            This setup endpoint locks permanently after the first admin account is created.
          </div>
        )}

        {error && <div className={`${styles.authAlert} ${styles.authAlertError}`}>{error}</div>}

        <form onSubmit={(e) => void handleSubmit(e)} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {setupRequired && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="admin-name">
                Full name
              </label>
              <input
                id="admin-name"
                type="text"
                className={styles.input}
                required
                minLength={2}
                placeholder="e.g. Club President"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-email">
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              className={styles.input}
              required
              autoComplete="email"
              placeholder="admin@csec-astu.edu.et"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-password">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              className={styles.input}
              required
              minLength={setupRequired ? 8 : 1}
              autoComplete={setupRequired ? "new-password" : "current-password"}
              placeholder={setupRequired ? "At least 8 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className={`${styles.btn} ${styles.btnPrimary}`}
            style={{ width: "100%", height: 42, marginTop: 4 }}
            disabled={submitting}
          >
            {submitting
              ? setupRequired
                ? "Creating account…"
                : "Signing in…"
              : setupRequired
                ? "Create Admin Account"
                : "Sign In"}
          </button>
        </form>

        <Link href="/" className={styles.authBack}>
          <ArrowLeft size={14} />
          Back to public website
        </Link>
      </div>
    </div>
  );
}
