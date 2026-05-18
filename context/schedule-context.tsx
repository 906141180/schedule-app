"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  formatDateKey,
  timeToMinutes,
} from "@/lib/date";
import {
  clearAllData,
  loadEvents,
  loadRemindedIds,
  loadSettings,
  saveEvents,
  saveRemindedIds,
  saveSettings,
  seedDemoEvents,
} from "@/lib/storage";
import type { AppSettings, ScheduleEvent } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/types";

interface ScheduleContextValue {
  events: ScheduleEvent[];
  settings: AppSettings;
  hydrated: boolean;
  addEvent: (event: Omit<ScheduleEvent, "id" | "createdAt" | "updatedAt">) => void;
  updateEvent: (id: string, patch: Partial<ScheduleEvent>) => void;
  deleteEvent: (id: string) => void;
  toggleComplete: (id: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetAllData: () => void;
  importDemoData: () => void;
  getEventsByDate: (dateKey: string) => ScheduleEvent[];
  getEventById: (id: string) => ScheduleEvent | undefined;
}

const ScheduleContext = createContext<ScheduleContextValue | null>(null);

function sortEvents(list: ScheduleEvent[]): ScheduleEvent[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
  });
}

export function ScheduleProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const [remindedIds, setRemindedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const stored = loadEvents();
    setEvents(sortEvents(stored.length > 0 ? stored : seedDemoEvents()));
    setSettings(loadSettings());
    setRemindedIds(loadRemindedIds());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveEvents(events);
  }, [events, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveSettings(settings);
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveRemindedIds(remindedIds);
  }, [remindedIds, hydrated]);

  const addEvent = useCallback(
    (input: Omit<ScheduleEvent, "id" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const event: ScheduleEvent = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      setEvents((prev) => sortEvents([...prev, event]));
    },
    [],
  );

  const updateEvent = useCallback((id: string, patch: Partial<ScheduleEvent>) => {
    setEvents((prev) =>
      sortEvents(
        prev.map((e) =>
          e.id === id
            ? { ...e, ...patch, updatedAt: new Date().toISOString() }
            : e,
        ),
      ),
    );
    if (patch.date || patch.startTime || patch.reminderMinutes !== undefined) {
      setRemindedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setRemindedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              completed: !e.completed,
              updatedAt: new Date().toISOString(),
            }
          : e,
      ),
    );
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetAllData = useCallback(() => {
    clearAllData();
    setEvents([]);
    setSettings(DEFAULT_SETTINGS);
    setRemindedIds(new Set());
  }, []);

  const importDemoData = useCallback(() => {
    setEvents(sortEvents(seedDemoEvents()));
    setRemindedIds(new Set());
  }, []);

  const getEventsByDate = useCallback(
    (dateKey: string) => events.filter((e) => e.date === dateKey),
    [events],
  );

  const getEventById = useCallback(
    (id: string) => events.find((e) => e.id === id),
    [events],
  );

  useEffect(() => {
    if (!hydrated || !settings.reminderEnabled) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;

    const tick = () => {
      const now = new Date();
      const todayKey = formatDateKey(now);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      for (const event of events) {
        if (event.completed || event.reminderMinutes <= 0) continue;
        if (event.date !== todayKey) continue;
        if (remindedIds.has(event.id)) continue;

        const start = timeToMinutes(event.startTime);
        const remindAt = start - event.reminderMinutes;
        if (nowMinutes >= remindAt && nowMinutes < start + 5) {
          if (Notification.permission === "granted") {
            new Notification("日程提醒", {
              body: `${event.startTime} ${event.title}`,
              tag: event.id,
            });
          }
          setRemindedIds((prev) => new Set(prev).add(event.id));
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [events, hydrated, remindedIds, settings.reminderEnabled]);

  const value = useMemo(
    () => ({
      events,
      settings,
      hydrated,
      addEvent,
      updateEvent,
      deleteEvent,
      toggleComplete,
      updateSettings,
      resetAllData,
      importDemoData,
      getEventsByDate,
      getEventById,
    }),
    [
      events,
      settings,
      hydrated,
      addEvent,
      updateEvent,
      deleteEvent,
      toggleComplete,
      updateSettings,
      resetAllData,
      importDemoData,
      getEventsByDate,
      getEventById,
    ],
  );

  return (
    <ScheduleContext.Provider value={value}>{children}</ScheduleContext.Provider>
  );
}

export function useSchedule() {
  const ctx = useContext(ScheduleContext);
  if (!ctx) {
    throw new Error("useSchedule must be used within ScheduleProvider");
  }
  return ctx;
}
