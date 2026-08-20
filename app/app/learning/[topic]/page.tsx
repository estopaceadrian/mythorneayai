"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell, LoadingScreen } from "@/components/app-shell";
import { TopicShell } from "@/components/topic-shell";
import { api } from "@/lib/api/client";
import { getTopicBySlug, PROGRAM_NAME, type TopicView } from "@/lib/topics";
import { useUserStore } from "@/lib/user-store";
import type { ModuleDto } from "@/types/api";

const VIEWS: TopicView[] = [
  "material",
  "progress",
  "notes",
  "messages",
  "faq",
  "glossary",
  "info",
];

function parseView(value: string | null): TopicView {
  if (value && VIEWS.includes(value as TopicView)) return value as TopicView;
  return "material";
}

export default function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: slug } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useUserStore((s) => s.user);

  const [module, setModule] = useState<ModuleDto | null>(null);
  const [loading, setLoading] = useState(true);

  const meta = getTopicBySlug(slug);
  const view = parseView(searchParams.get("view"));
  const unitParam = searchParams.get("unit") ?? searchParams.get("module");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      try {
        const detail = await api.modules.get(slug);
        if (cancelled) return;
        setModule(detail.module);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user, slug]);

  const selectedUnitId = useMemo(() => {
    const units = module?.units ?? [];
    if (unitParam && units.some((u) => u.id === unitParam)) return unitParam;
    return module?.currentUnitId ?? units.find((u) => u.status === "current")?.id ?? units[0]?.id ?? "";
  }, [unitParam, module]);

  const setQuery = (next: { unit?: string; view?: TopicView }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.unit) params.set("unit", next.unit);
    if (next.view) {
      if (next.view === "material") params.delete("view");
      else params.set("view", next.view);
    }
    const qs = params.toString();
    router.replace(qs ? `/learning/${slug}?${qs}` : `/learning/${slug}`, { scroll: false });
  };

  if (!user || loading) {
    return (
      <AppShell variant="course">
        <LoadingScreen label="Loading module..." />
      </AppShell>
    );
  }

  if (!meta || !module) {
    return (
      <AppShell variant="course">
        <div className="flex flex-1 items-center justify-center p-6 text-center text-[var(--color-foreground-muted)]">
          We couldn&apos;t find that module.
        </div>
      </AppShell>
    );
  }

  const firstName = user.name.split(" ")[0] ?? user.name;

  return (
    <AppShell variant="course" searchPlaceholder="Search in course">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0 border-b border-[var(--color-border)] bg-[#f7f3ea] px-4 py-4 sm:px-6">
          <p className="text-[14px] text-[var(--color-foreground)]">
            {firstName}, welcome back to the{" "}
            <Link href="/learning" className="font-semibold underline">
              {PROGRAM_NAME}
            </Link>
          </p>
          <p className="mt-2 text-[22px] font-bold text-[var(--color-foreground)]">
            {module.programIndex
              ? `Course ${module.programIndex}/${module.programTotal}: ${module.title}`
              : module.title}
          </p>
        </div>
        <TopicShell
          slug={slug}
          course={module}
          selectedUnitId={selectedUnitId}
          view={view}
          onSelectUnit={(id) => setQuery({ unit: id, view: "material" })}
          onChangeView={(v) => setQuery({ view: v })}
        />
      </div>
    </AppShell>
  );
}
