"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "今日", icon: TodayIcon },
  { href: "/week", label: "周视图", icon: WeekIcon },
  { href: "/stats", label: "统计", icon: StatsIcon },
  { href: "/settings", label: "设置", icon: SettingsIcon },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function BottomNav() {
  const pathname = usePathname();

  const hidden =
    pathname.startsWith("/event/") && pathname !== "/event/new";

  if (hidden) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-white/90 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pt-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-w-[4.5rem] flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? "text-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon active={active} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function TodayIcon({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? "stroke-indigo-600" : "stroke-current"}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={active ? 2.2 : 1.8}
    >
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <path d="M3 10h18M8 2v4M16 2v4" />
      <circle cx="12" cy="15" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WeekIcon({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? "stroke-indigo-600" : "stroke-current"}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={active ? 2.2 : 1.8}
    >
      <path d="M4 6h16M4 12h16M4 18h10" />
      <rect x="3" y="3" width="18" height="18" rx="3" />
    </svg>
  );
}

function StatsIcon({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? "stroke-indigo-600" : "stroke-current"}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={active ? 2.2 : 1.8}
    >
      <path d="M6 20V10M12 20V4M18 20v-7" strokeLinecap="round" />
    </svg>
  );
}

function SettingsIcon({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? "stroke-indigo-600" : "stroke-current"}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={active ? 2.2 : 1.8}
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
