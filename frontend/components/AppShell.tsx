"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Avatar } from "@/components/Avatar";
import { CreateMeetingModal } from "@/components/CreateMeetingModal";
import { FlameIcon, MoonIcon, PlusIcon, SunIcon } from "@/components/Icons";
import { useTheme } from "@/components/providers/ThemeProvider";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const router = useRouter();

  useEffect(() => {
    api.me().then(setUser).catch(() => setUser(null));
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:px-6">
          <Link href="/" className="flex items-center gap-2 md:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-flame text-white">
              <FlameIcon width={18} height={18} />
            </span>
            <span className="font-bold">Fireflies</span>
          </Link>

          <div className="flex flex-1 items-center justify-end gap-2">
            <button
              onClick={toggle}
              className="btn-ghost h-10 w-10 !px-0"
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
            <button className="btn-primary" onClick={() => setCreateOpen(true)}>
              <PlusIcon width={18} height={18} />
              <span className="hidden sm:inline">New Meeting</span>
            </button>
            {user && <Avatar name={user.name} color={user.avatar_color} size={36} />}
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>

      <CreateMeetingModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(m) => {
          setCreateOpen(false);
          router.push(`/meetings/${m.id}`);
        }}
      />
    </div>
  );
}
