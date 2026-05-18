"use client";

import { BottomNav } from "./bottom-nav";

export function MobileShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg bg-slate-50">
      <main className="pb-24 pt-[env(safe-area-inset-top)]">{children}</main>
      <BottomNav />
    </div>
  );
}
