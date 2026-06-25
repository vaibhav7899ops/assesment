"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import {
  FlameIcon,
  HomeIcon,
  IntegrationsIcon,
  MeetingsIcon,
  SearchIcon,
  SettingsIcon,
  UploadIcon,
} from "@/components/Icons";
import type { User } from "@/lib/types";

const NAV = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/meetings", label: "My Meetings", icon: MeetingsIcon },
  { href: "/upload", label: "Upload", icon: UploadIcon },
  { href: "/search", label: "Search", icon: SearchIcon },
  { href: "/integrations", label: "Integrations", icon: IntegrationsIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar({ user }: { user: User | null }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside className="sticky top-0 hidden h-screen w-60 flex-shrink-0 flex-col border-r border-slate-200 bg-white px-3 py-4 dark:border-slate-800 dark:bg-slate-900 md:flex">
      <Link href="/" className="mb-6 flex items-center gap-2 px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-flame text-white">
          <FlameIcon width={20} height={20} />
        </span>
        <span className="text-lg font-bold tracking-tight">Fireflies</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive(href)
                ? "bg-brand-50 text-brand-700 dark:bg-brand-600/15 dark:text-brand-200"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Icon width={19} height={19} />
            {label}
          </Link>
        ))}
      </nav>

      {user && (
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5 dark:border-slate-800">
          <Avatar name={user.name} color={user.avatar_color} size={34} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-slate-400">Free workspace</p>
          </div>
        </div>
      )}
    </aside>
  );
}
