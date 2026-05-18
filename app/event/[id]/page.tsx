"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { EventForm } from "@/components/event-form";
import { PageHeader } from "@/components/page-header";
import { useSchedule } from "@/context/schedule-context";

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const { hydrated, getEventById } = useSchedule();
  const id = typeof params.id === "string" ? params.id : "";
  const event = getEventById(id);

  useEffect(() => {
    if (hydrated && !event) {
      router.replace("/");
    }
  }, [hydrated, event, router]);

  if (!hydrated || !event) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="编辑日程" backHref="/" />
      <EventForm mode="edit" initial={event} />
    </>
  );
}
