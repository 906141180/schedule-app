"use client";

import { ScheduleProvider } from "@/context/schedule-context";
import { MobileShell } from "./mobile-shell";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ScheduleProvider>
      <MobileShell>{children}</MobileShell>
    </ScheduleProvider>
  );
}
