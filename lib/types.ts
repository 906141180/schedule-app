export type ScheduleCategory =
  | "work"
  | "life"
  | "study"
  | "health"
  | "other";

export interface ScheduleEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  startTime: string;
  endTime: string;
  category: ScheduleCategory;
  reminderMinutes: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  reminderEnabled: boolean;
  defaultReminderMinutes: number;
  weekStartsOn: 0 | 1;
}

export const DEFAULT_SETTINGS: AppSettings = {
  reminderEnabled: true,
  defaultReminderMinutes: 15,
  weekStartsOn: 1,
};

export const CATEGORY_LABELS: Record<ScheduleCategory, string> = {
  work: "工作",
  life: "生活",
  study: "学习",
  health: "健康",
  other: "其他",
};

export const CATEGORY_COLORS: Record<ScheduleCategory, string> = {
  work: "bg-blue-500",
  life: "bg-violet-500",
  study: "bg-amber-500",
  health: "bg-emerald-500",
  other: "bg-slate-500",
};
