import type { AppSettings, ScheduleEvent } from "./types";
import { DEFAULT_SETTINGS } from "./types";

const EVENTS_KEY = "schedule-app-events";
const SETTINGS_KEY = "schedule-app-settings";
const REMINDED_KEY = "schedule-app-reminded";

export function loadEvents(): ScheduleEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ScheduleEvent[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEvents(events: ScheduleEvent[]): void {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadRemindedIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(REMINDED_KEY);
    if (!raw) return new Set();
    const ids = JSON.parse(raw) as string[];
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
}

export function saveRemindedIds(ids: Set<string>): void {
  localStorage.setItem(REMINDED_KEY, JSON.stringify([...ids]));
}

export function clearAllData(): void {
  localStorage.removeItem(EVENTS_KEY);
  localStorage.removeItem(SETTINGS_KEY);
  localStorage.removeItem(REMINDED_KEY);
}

export function seedDemoEvents(): ScheduleEvent[] {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  const date = `${y}-${m}-${d}`;
  const now = new Date().toISOString();

  return [
    {
      id: crypto.randomUUID(),
      title: "晨间阅读",
      description: "阅读 30 分钟技术文章",
      date,
      startTime: "08:00",
      endTime: "08:30",
      category: "study",
      reminderMinutes: 10,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      title: "团队周会",
      description: "同步本周进度与计划",
      date,
      startTime: "10:00",
      endTime: "11:00",
      category: "work",
      reminderMinutes: 15,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      title: "健身",
      date,
      startTime: "18:30",
      endTime: "19:30",
      category: "health",
      reminderMinutes: 30,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}
