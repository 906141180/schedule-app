"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDateKey } from "@/lib/date";
import type { ScheduleCategory, ScheduleEvent } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { useSchedule } from "@/context/schedule-context";

const CATEGORIES = Object.keys(CATEGORY_LABELS) as ScheduleCategory[];

const REMINDER_OPTIONS = [
  { value: 0, label: "不提醒" },
  { value: 5, label: "提前 5 分钟" },
  { value: 10, label: "提前 10 分钟" },
  { value: 15, label: "提前 15 分钟" },
  { value: 30, label: "提前 30 分钟" },
  { value: 60, label: "提前 1 小时" },
];

interface EventFormProps {
  mode: "create" | "edit";
  initial?: ScheduleEvent;
  defaultDate?: string;
}

export function EventForm({ mode, initial, defaultDate }: EventFormProps) {
  const router = useRouter();
  const { addEvent, updateEvent, deleteEvent, settings } = useSchedule();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [date, setDate] = useState(
    initial?.date ?? defaultDate ?? formatDateKey(new Date()),
  );
  const [startTime, setStartTime] = useState(initial?.startTime ?? "09:00");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "10:00");
  const [category, setCategory] = useState<ScheduleCategory>(
    initial?.category ?? "work",
  );
  const [reminderMinutes, setReminderMinutes] = useState(
    initial?.reminderMinutes ?? settings.defaultReminderMinutes,
  );
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("请填写日程标题");
      return;
    }
    if (startTime >= endTime) {
      setError("结束时间必须晚于开始时间");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      date,
      startTime,
      endTime,
      category,
      reminderMinutes,
      completed: initial?.completed ?? false,
    };

    if (mode === "create") {
      addEvent(payload);
      router.push("/");
    } else if (initial) {
      updateEvent(initial.id, payload);
      router.push("/");
    }
  };

  const handleDelete = () => {
    if (!initial) return;
    if (confirm("确定删除这条日程吗？")) {
      deleteEvent(initial.id);
      router.push("/");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 px-4 py-6">
      <Field label="标题" required>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例如：团队周会"
          className={inputClass}
        />
      </Field>

      <Field label="备注">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="可选备注信息"
          rows={3}
          className={inputClass}
        />
      </Field>

      <Field label="日期" required>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="开始" required>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="结束" required>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="分类">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                category === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </Field>

      <Field label="提醒">
        <select
          value={reminderMinutes}
          onChange={(e) => setReminderMinutes(Number(e.target.value))}
          className={inputClass}
        >
          {REMINDER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </Field>

      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
      >
        {mode === "create" ? "保存日程" : "更新日程"}
      </button>

      {mode === "edit" ? (
        <button
          type="button"
          onClick={handleDelete}
          className="w-full rounded-xl border border-red-200 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          删除日程
        </button>
      ) : null}
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-red-500"> *</span> : null}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";
