"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import { useSchedule } from "@/context/schedule-context";
import {
  formatDateKey,
  getMonthRange,
  getWeekRange,
  timeToMinutes,
} from "@/lib/date";
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  type ScheduleCategory,
} from "@/lib/types";

export default function StatsPage() {
  const { hydrated, events } = useSchedule();
  const today = new Date();
  const todayKey = formatDateKey(today);
  const weekRange = getWeekRange(today, 1);
  const monthRange = getMonthRange(today);

  const stats = useMemo(() => {
    const weekEvents = events.filter(
      (e) => e.date >= weekRange.start && e.date <= weekRange.end,
    );
    const monthEvents = events.filter(
      (e) => e.date >= monthRange.start && e.date <= monthRange.end,
    );
    const upcoming = events.filter(
      (e) => e.date >= todayKey && !e.completed,
    );
    const completed = events.filter((e) => e.completed).length;
    const total = events.length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byCategory = (Object.keys(CATEGORY_LABELS) as ScheduleCategory[]).map(
      (cat) => ({
        category: cat,
        count: events.filter((e) => e.category === cat).length,
      }),
    );

    const totalMinutes = events.reduce((sum, e) => {
      const diff = timeToMinutes(e.endTime) - timeToMinutes(e.startTime);
      return sum + Math.max(diff, 0);
    }, 0);

    const busiest = [...events].reduce<Record<string, number>>((acc, e) => {
      acc[e.date] = (acc[e.date] ?? 0) + 1;
      return acc;
    }, {});
    const busiestDay = Object.entries(busiest).sort((a, b) => b[1] - a[1])[0];

    return {
      weekCount: weekEvents.length,
      monthCount: monthEvents.length,
      upcomingCount: upcoming.length,
      completionRate,
      byCategory,
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      busiestDay,
    };
  }, [events, weekRange, monthRange, todayKey]);

  if (!hydrated) {
    return (
      <motionSafe className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </motionSafe>
    );
  }

  const maxCategory = Math.max(...stats.byCategory.map((c) => c.count), 1);

  return (
    <>
      <PageHeader title="统计分析" subtitle="了解你的日程习惯" />

      <div className="space-y-4 px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="本周日程" value={String(stats.weekCount)} unit="条" />
          <StatCard label="本月日程" value={String(stats.monthCount)} unit="条" />
          <StatCard
            label="待完成"
            value={String(stats.upcomingCount)}
            unit="条"
            accent
          />
          <StatCard
            label="完成率"
            value={String(stats.completionRate)}
            unit="%"
          />
        </div>

        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          <h2 className="text-sm font-bold text-slate-900">总计划时长</h2>
          <p className="mt-2 text-3xl font-bold text-indigo-600">
            {stats.totalHours}
            <span className="ml-1 text-base font-medium text-slate-500">小时</span>
          </p>
        </section>

        {stats.busiestDay ? (
          <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <h2 className="text-sm font-bold text-slate-900">最忙的一天</h2>
            <p className="mt-2 text-slate-600">
              <span className="text-lg font-semibold text-slate-900">
                {stats.busiestDay[0]}
              </span>
              <span className="ml-2 text-sm">共 {stats.busiestDay[1]} 条日程</span>
            </p>
          </section>
        ) : null}

        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-4 text-sm font-bold text-slate-900">分类分布</h2>
          <ul className="space-y-3">
            {stats.byCategory.map(({ category, count }) => (
              <li key={category}>
                <motionSafe className="mb-1 flex justify-between text-sm">
                  <span className="text-slate-600">{CATEGORY_LABELS[category]}</span>
                  <span className="font-medium text-slate-900">{count}</span>
                </motionSafe>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${CATEGORY_COLORS[category]}`}
                    style={{ width: `${(count / maxCategory) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function StatCard({
  label,
  value,
  unit,
  accent,
}: {
  label: string;
  value: string;
  unit: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-4 shadow-sm ring-1 ${
        accent
          ? "bg-indigo-600 text-white ring-indigo-500"
          : "bg-white text-slate-900 ring-slate-100"
      }`}
    >
      <p className={`text-xs ${accent ? "text-indigo-100" : "text-slate-500"}`}>
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold">
        {value}
        <span
          className={`ml-0.5 text-sm font-medium ${accent ? "text-indigo-100" : "text-slate-400"}`}
        >
          {unit}
        </span>
      </p>
    </div>
  );
}
