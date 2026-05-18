"use client";

import { useMemo, useState } from "react";
import { DateStrip } from "@/components/date-strip";
import { Fab } from "@/components/fab";
import { PageHeader } from "@/components/page-header";
import { Timeline } from "@/components/timeline";
import { useSchedule } from "@/context/schedule-context";
import { formatDateKey, formatHeaderDate, parseDateKey, timeToMinutes } from "@/lib/date";

export function HomePage() {
  const { hydrated, getEventsByDate, toggleComplete } = useSchedule();
  const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()));

  const events = useMemo(() => {
    const list = getEventsByDate(selectedDate);
    return [...list].sort(
      (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
    );
  }, [getEventsByDate, selectedDate]);

  const headerDate = formatHeaderDate(parseDateKey(selectedDate));
  const completedCount = events.filter((e) => e.completed).length;

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="我的日程"
        subtitle={headerDate}
        action={
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
            {completedCount}/{events.length} 完成
          </span>
        }
      />
      <DateStrip selected={selectedDate} onSelect={setSelectedDate} />
      <Timeline events={events} onToggleComplete={toggleComplete} />
      <Fab href={`/event/new?date=${selectedDate}`} />
    </>
  );
}
