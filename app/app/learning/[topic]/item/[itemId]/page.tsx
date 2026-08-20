"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, LoadingScreen } from "@/components/app-shell";
import { LecturePlayer } from "@/components/lecture-player";
import { api } from "@/lib/api/client";
import { findCourseItem, nextCourseItem } from "@/lib/course-outlines";
import { useUserStore } from "@/lib/user-store";
import type { ModuleDto } from "@/types/api";

export default function LectureItemPage({
  params,
}: {
  params: Promise<{ topic: string; itemId: string }>;
}) {
  const { topic, itemId } = use(params);
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const [course, setCourse] = useState<ModuleDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      try {
        const detail = await api.modules.get(topic);
        if (!cancelled) setCourse(detail.module);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user, topic]);

  if (!user || loading) {
    return (
      <AppShell variant="course">
        <LoadingScreen label="Loading lecture..." />
      </AppShell>
    );
  }

  const units = course?.units ?? [];
  const item = course ? findCourseItem(units, itemId) : null;

  if (!course || !item) {
    return (
      <AppShell variant="course">
        <div className="flex min-h-full flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-[var(--color-foreground-muted)]">
          <p>We couldn&apos;t find that lecture.</p>
          <button
            type="button"
            className="text-[var(--color-accent)] hover:underline"
            onClick={() => router.push(`/learning/${topic}`)}
          >
            Back to course
          </button>
        </div>
      </AppShell>
    );
  }

  const goItem = (id: string) => {
    router.replace(`/learning/${topic}/item/${id}`, { scroll: false });
  };

  return (
    <AppShell variant="course" searchPlaceholder="Search in course">
      <LecturePlayer
        course={course}
        itemId={itemId}
        onSelectItem={goItem}
        onStartPractice={(lessonId) => router.push(`/lesson/${lessonId}`)}
        onNext={() => {
          const next = nextCourseItem(units, itemId);
          if (next) goItem(next.id);
          else router.push(`/learning/${topic}`);
        }}
      />
    </AppShell>
  );
}
