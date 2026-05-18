"use client";

import { useEffect, useRef } from "react";
import {
  formatDateKey,
  formatWeekdayShort,
  getDateStrip,
  isToday,
  parseDateKey,
} from "@/lib/date";

interface DateStripProps {
  selected: string;
  onSelect: (dateKey: string) => void;
}

export function DateStrip({ selected, onSelect }: DateStripProps) {
  const center = parseDateKey(selected);
  const days = getDateStrip(center, 14);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [selected]);

  return (
    <div className="border-b border-slate-200/80 bg-white px-2 py-3">
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {days.map((day) => {
          const key = formatDateKey(day);
          const active = key === selected;
          const today = isToday(day);

          return (
            <button
              key={key}
              ref={active ? selectedRef : undefined}
              type="button"
              onClick={() => onSelect(key)}
              className={`flex min-w-[3.25rem] shrink-0 flex-col items-center rounded-2xl px-3 py-2.5 transition ${
                active
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : today
                    ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="text-[10px] font-medium opacity-80">
                {formatWeekdayShort(day)}
              </span>
              <span className="mt-0.5 text-lg font-bold leading-none">
                {day.getDate()}
              </span>
              {today && !active ? (
                <span className="mt-1 h-1 w-1 rounded-full bg-indigo-500" />
              ) : (
                <span className="mt-1 h-1 w-1" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
