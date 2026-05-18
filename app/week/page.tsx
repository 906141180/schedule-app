"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { useSchedule } from "@/context/schedule-context";
import {
  addDays,
  formatDateKey,
  formatWeekdayShort,
  getWeekDays,
  isToday,
  parseDateKey,
  timeToMinutes,
} from "@/lib/date";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/types";

export default function WeekPage() {
  const { hydrated, events, settings, toggleComplete } = useSchedule();
  const [anchor, setAnchor] = useState(() => new Date());

  const weekDays = useMemo(
    () => getWeekDays(anchor, settings.weekStartsOn),
    [anchor, settings.weekStartsOn],
  );

  const weekLabel = `${weekDays[0].getMonth()}月${weekDays[0].getDate()}日 – ${weekDays[6].getMonth()}月${weekDays[6].getDate()}日`;

  const eventsByDay = useMemo(() => {
    const map = new Map<string, typeof events>();
    for (const day of weekDays) {
      const key = formatDateKey(day);
      const dayEvents = events
        .filter((e) => e.date === key)
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
      map.set(key, dayEvents);
    }
    return map;
  }, [events, weekDays]);

  if (!hydrated) {
    return <Loading />;
  }

  return (
    <>
      <PageHeader
        title="周视图"
        subtitle={weekLabel}
        action={
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setAnchor(addDays(anchor, -7))}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              aria-label="上一周"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setAnchor(new Date())}
              className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
            >
              本周
            </button>
            <button
              type="button"
              onClick={() => setAnchor(addDays(anchor, 7))}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              aria-label="下一周"
            >
              ›
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-7 gap-1 border-b border-slate-200 bg-white px-2 py-3">
        {weekDays.map((day) => {
          const key = formatDateKey(day);
          const today = isToday(day);
          const count = eventsByDay.get(key)?.length ?? 0;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                const el = document.getElementById(`day-${key}`);
                el?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`flex flex-col items-center rounded-xl py-2 ${
                today ? "bg-indigo-600 text-white" : "text-slate-600"
              }`}
            >
              <span className="text-[10px]">{formatWeekdayShort(day)}</span>
              <span className="text-sm font-bold">{day.getDate()}</span>
              {count > 0 ? (
                <span
                  className={`mt-0.5 text-[10px] ${today ? "text-indigo-100" : "text-indigo-600"}`}
                >
                  {count}
                </span>
              ) : (
                <span className="mt-0.5 h-3" />
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-4 px-4 py-4">
        {weekDays.map((day) => {
          const key = formatDateKey(day);
          const dayEvents = eventsByDay.get(key) ?? [];
          const today = isToday(day);

          return (
            <section
              key={key}
              id={`day-${key}`}
              className="scroll-mt-24 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  {day.getMonth() + 1}月{day.getDate()}日 {formatWeekdayShort(day)}
                  {today ? (
                    <span className="ml-2 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] text-indigo-600">
                      今天
                    </span>
                  ) : null}
                </h2>
                <Link
                  href={`/event/new?date=${key}`}
                  className="text-xs font-medium text-indigo-600"
                >
                  + 添加
                </Link>
              </div>

              {dayEvents.length === 0 ? (
                <p className="py-4 text-center text-sm text-slate-400">暂无日程</p>
              ) : (
                <ul className="space-y-2">
                  {dayEvents.map((event) => (
                    <li key={event.id}>
                      <Link
                        href={`/event/${event.id}`}
                        className={`flex items-center gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-slate-100 ${
                          event.completed ? "opacity-60" : ""
                        }`}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            toggleComplete(event.id);
                          }}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            event.completed
                              ? "border-emerald-500 bg-emerald-500"
                              : "border-slate-300"
                          }`}
                        >
                          {event.completed ? (
                            <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none">
                              <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          ) : null}
                        </button>
                        <div
                          className={`h-8 w-1 shrink-0 rounded-full ${CATEGORY_COLORS[event.category]}`}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-medium text-slate-900 ${
                              event.completed ? "line-through" : ""
                            }`}
                          >
                            {event.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {event.startTime} – {event.endTime} ·{" "}
                            {CATEGORY_LABELS[event.category]}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
    </div>
  );
}
