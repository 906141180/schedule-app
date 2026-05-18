"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EventForm } from "@/components/event-form";
import { PageHeader } from "@/components/page-header";

function NewEventContent() {
  const searchParams = useSearchParams();
  const date = searchParams.get("date") ?? undefined;

  return <EventForm mode="create" defaultDate={date} />;
}

export default function NewEventPage() {
  return (
    <>
      <PageHeader title="添加日程" backHref="/" />
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          </div>
        }
      >
        <NewEventContent />
      </Suspense>
    </>
  );
}
