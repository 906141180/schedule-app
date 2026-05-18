"use client";

import { PageHeader } from "@/components/page-header";
import { useSchedule } from "@/context/schedule-context";

export default function SettingsPage() {
  const {
    hydrated,
    settings,
    updateSettings,
    resetAllData,
    importDemoData,
    events,
  } = useSchedule();

  const requestNotification = async () => {
    if (!("Notification" in window)) {
      alert("当前浏览器不支持通知");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      alert("请在浏览器设置中允许通知权限");
    }
  };

  const handleClear = () => {
    if (confirm("确定清空所有日程数据吗？此操作不可恢复。")) {
      resetAllData();
    }
  };

  const handleImportDemo = () => {
    if (events.length > 0 && !confirm("将覆盖当前演示数据，是否继续？")) {
      return;
    }
    importDemoData();
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motionSafe className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="设置" subtitle="提醒与偏好" />

      <motionSafe className="space-y-4 px-4 py-4">
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
          <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-900">
            提醒
          </h2>
          <SettingRow
            label="开启日程提醒"
            description="在日程开始前通过浏览器通知提醒"
          >
            <Toggle
              checked={settings.reminderEnabled}
              onChange={(v) => updateSettings({ reminderEnabled: v })}
            />
          </SettingRow>
          <SettingRow label="默认提前提醒">
            <select
              value={settings.defaultReminderMinutes}
              onChange={(e) =>
                updateSettings({
                  defaultReminderMinutes: Number(e.target.value),
                })
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-sm"
            >
              <option value={0}>不提醒</option>
              <option value={5}>5 分钟</option>
              <option value={10}>10 分钟</option>
              <option value={15}>15 分钟</option>
              <option value={30}>30 分钟</option>
            </select>
          </SettingRow>
          <SettingRow label="通知权限">
            <button
              type="button"
              onClick={requestNotification}
              className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
            >
              请求权限
            </button>
          </SettingRow>
        </section>

        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
          <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-900">
            日历
          </h2>
          <SettingRow label="一周开始于">
            <select
              value={settings.weekStartsOn}
              onChange={(e) =>
                updateSettings({
                  weekStartsOn: Number(e.target.value) as 0 | 1,
                })
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-sm"
            >
              <option value={1}>周一</option>
              <option value={0}>周日</option>
            </select>
          </SettingRow>
        </section>

        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
          <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-900">
            数据
          </h2>
          <SettingRow label="日程总数">
            <span className="text-sm font-medium text-slate-700">
              {events.length} 条
            </span>
          </SettingRow>
          <SettingRow label="导入示例数据">
            <button
              type="button"
              onClick={handleImportDemo}
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              导入
            </button>
          </SettingRow>
          <SettingRow label="清空所有数据">
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600"
            >
              清空
            </button>
          </SettingRow>
        </section>

        <p className="text-center text-xs text-slate-400">
          数据保存在浏览器 localStorage，仅本机可见
        </p>
      </motionSafe>
    </>
  );
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-50 px-4 py-3 last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        {description ? (
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
        checked ? "bg-indigo-600" : "bg-slate-200"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}
