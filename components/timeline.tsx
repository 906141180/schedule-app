"use client";

import Link from "next/link";
import { formatDuration, timeToMinutes } from "@/lib/date";
import type { ScheduleEvent } from "@/lib/types";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/types";

const HOUR_START = 6;
const HOUR_END = 23;
const HOUR_HEIGHT = 56;

interface TimelineProps {
  events: ScheduleEvent[];
  onToggleComplete: (id: string) => void;
}

export function Timeline({ events, onToggleComplete }: TimelineProps) {
  const hours = Array.from(
    { length: HOUR_END - HOUR_START + 1 },
    (_, i) => HOUR_START + i,
  );
  const totalHeight = (HOUR_END - HOUR_START) * HOUR_HEIGHT;

  const positioned = events.map((event) => {
    const start = Math.max(timeToMinutes(event.startTime), HOUR_START * 60);
    const end = Math.min(timeToMinutes(event.endTime), (HOUR_END + 1) * 60);
    const top = ((start - HOUR_START * 60) / 60) * HOUR_HEIGHT;
    const height = Math.max(((end - start) / 60) * HOUR_HEIGHT, 44);
    return { event, top, height };
  });

  return (
    <div className="relative px-4 py-4">
      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
          <p className="text-slate-500">这一天还没有日程</p>
          <Link
            href="/event/new"
            className="mt-4 rounded-full bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-sm"
          >
            添加第一条日程
          </Link>
        </div>
      ) : (
        <div className="relative" style={{ minHeight: totalHeight }}>
          <div className="absolute inset-0 left-12">
            {hours.map((hour, index) => (
              <div
                key={hour}
                className="absolute left-0 right-0 border-t border-slate-100"
                style={{ top: index * HOUR_HEIGHT }}
              >
                <span className="absolute -left-12 -top-2.5 w-10 text-right text-[11px] text-slate-400">
                  {String(hour).padStart(2, "0")}:00
                </span>
              </div>
            ))}
          </div>

          <div className="absolute inset-0 left-12 pl-2">
            {positioned.map(({ event, top, height }) => (
              <EventBlock
                key={event.id}
                event={event}
                top={top}
                height={height}
                onToggleComplete={onToggleComplete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EventBlock({
  event,
  top,
  height,
  onToggleComplete,
}: {
  event: ScheduleEvent;
  top: number;
  height: number;
  onToggleComplete: (id: string) => void;
}) {
  const color = CATEGORY_COLORS[event.category];

  return (
    <div
      className={`absolute right-0 left-0 overflow-hidden rounded-xl border border-white/60 bg-white shadow-sm ring-1 ring-slate-100 ${
        event.completed ? "opacity-60" : ""
      }`}
      style={{ top, height }}
    >
      <div className="flex h-full">
        <div className={`w-1 shrink-0 ${color}`} />
        <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5">
          <div>
            <div className="flex items-start gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onToggleComplete(event.id);
                }}
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                  event.completed
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-slate-300"
                }`}
                aria-label={event.completed ? "标记未完成" : "标记完成"}
              >
                {event.completed ? (
                  <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : null}
              </button>
              <Link href={`/event/${event.id}`} className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-semibold text-slate-900 ${
                    event.completed ? "line-through" : ""
                  }`}
                >
                  {event.title}
                </p>
                <p className="text-[11px] text-slate-500">
                  {event.startTime} – {event.endTime}
                  {formatDuration(event.startTime, event.endTime)
                    ? ` · ${formatDuration(event.startTime, event.endTime)}`
                    : ""}
                </p>
              </Link>
            </div>
            {event.description && height > 56 ? (
              <p className="mt-1 line-clamp-2 pl-6 text-[11px] text-slate-500">
                {event.description}
              </p>
            ) : null}
          </div>
          <span
            className={`mt-1 inline-flex w-fit rounded-md px-1.5 py-0.5 text-[10px] font-medium text-white ${color}`}
          >
            {CATEGORY_LABELS[event.category]}
          </span>
        </div>
      </div>
    </div>
  );
}
