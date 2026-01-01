"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error || "Wrong password.");
      return;
    }

    window.location.href = "/";
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-center gap-2 mb-4">
          <Icon name="shield" />
          <div className="text-lg font-semibold">Bulk Order Tagger</div>
        </div>

        <p className="text-sm text-zinc-600 mb-6">
          Enter the app password to continue.
        </p>

        <form onSubmit={onSubmit} className="space-y-3">
          <input
            className="input"
            type="password"
            placeholder="App password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />

          {error ? (
            <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </div>
          ) : null}

          <button className="button buttonPrimary w-full" disabled={loading || !password}>
            {loading ? "Checking..." : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
