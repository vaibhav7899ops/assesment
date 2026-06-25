"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useTheme } from "@/components/providers/ThemeProvider";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0 dark:border-slate-800">
      <span className="text-sm font-medium">{label}</span>
      <div className="text-sm text-slate-500 dark:text-slate-400">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { theme, toggle } = useTheme();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    api.me().then(setUser).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-7 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile and workspace preferences.
        </p>
      </div>

      <div className="card mb-5 p-5">
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Profile
        </h2>
        {user && (
          <div className="flex items-center gap-4 py-3">
            <Avatar name={user.name} color={user.avatar_color} size={56} />
            <div>
              <p className="text-lg font-semibold">{user.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            </div>
          </div>
        )}
      </div>

      <div className="card p-5">
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Preferences
        </h2>
        <Row label="Appearance">
          <button className="btn-outline !py-1.5" onClick={toggle}>
            {theme === "dark" ? "Dark" : "Light"} mode · switch
          </button>
        </Row>
        <Row label="Email notifications">
          <span className="chip bg-slate-100 dark:bg-slate-800">Coming soon</span>
        </Row>
        <Row label="Default language">English (US)</Row>
        <Row label="Workspace plan">Free</Row>
      </div>
    </div>
  );
}
