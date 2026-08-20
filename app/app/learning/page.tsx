"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, LoadingScreen, PageBody } from "@/components/app-shell";
import {
  LearningCalendar,
  LearningCertificatesList,
  LearningEmptyState,
  LearningGoalPrompt,
  LearningHero,
  LearningProgramSection,
  LearningSidebarCard,
  LearningSkillsList,
  LearningTabs,
  LearningWeekStats,
  RecentCertificatesCard,
  type LearningTab,
} from "@/components/learning-dashboard";
import { api } from "@/lib/api/client";
import { useUserStore } from "@/lib/user-store";
import type { ModuleDto, PortfolioDto } from "@/types/api";

export default function MyLearningPage() {
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const gamification = useUserStore((s) => s.gamification);

  const [modules, setModules] = useState<ModuleDto[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<LearningTab>("in-progress");
  const [goalOpen, setGoalOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [mods, folio] = await Promise.all([
          api.modules.list(),
          api.portfolio.get(user.id).catch(() => null),
        ]);
        if (cancelled) return;
        setModules(mods);
        setPortfolio(folio);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load your learning");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const featured = ["math-1", "science-1"]
    .map((id) => modules.find((m) => m.id === id))
    .filter((m): m is ModuleDto => Boolean(m));
  const completedUnits = featured.flatMap((m) =>
    (m.units ?? []).filter((u) => u.status === "complete"),
  );
  const currentUnits = featured.flatMap((m) =>
    (m.units ?? []).filter((u) => u.status === "current"),
  );
  const completedCount = completedUnits.length;
  const minutesLearned =
    currentUnits.reduce((sum, u) => sum + u.videosLeftMin + u.readingsLeftMin, 0) + 24;

  const openUnit = (courseId: string, unitId: string) => {
    router.push(`/learning/${courseId}?unit=${unitId}`);
  };

  const resumeItem = (courseId: string, itemId: string) => {
    router.push(`/learning/${courseId}/item/${itemId}`);
  };

  if (!user || !gamification) {
    return (
      <AppShell>
        <LoadingScreen label="Loading your learning..." />
      </AppShell>
    );
  }

  if (loading) {
    return (
      <AppShell>
        <LoadingScreen label="Loading your learning..." />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageBody wide="xl">
        <LearningHero name={user.name} onSetGoal={() => setGoalOpen(true)} />

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0">
            <LearningTabs value={tab} onChange={setTab} />

            {error ? (
              <p className="text-[15px] text-[var(--color-foreground-muted)]">{error}</p>
            ) : null}

            {tab === "in-progress" ? (
              featured.length === 0 ? (
                <LearningEmptyState message="No modules in progress yet. Check back soon." />
              ) : (
                featured.map((course) => (
                  <LearningProgramSection
                    key={course.id}
                    course={course}
                    units={course.units ?? []}
                    onOpenUnit={(unitId) => openUnit(course.id, unitId)}
                    onResume={(itemId) => resumeItem(course.id, itemId)}
                  />
                ))
              )
            ) : null}

            {tab === "completed" ? (
              completedUnits.length === 0 ? (
                <LearningEmptyState message="Finished modules will show up here." />
              ) : (
                featured.map((course) => (
                  <LearningProgramSection
                    key={course.id}
                    course={course}
                    units={(course.units ?? []).filter((u) => u.status === "complete")}
                    onOpenUnit={(unitId) => openUnit(course.id, unitId)}
                    onResume={(itemId) => resumeItem(course.id, itemId)}
                  />
                ))
              )
            ) : null}

            {tab === "skills" ? (
              <LearningSkillsList skills={portfolio?.skillProgress ?? []} />
            ) : null}

            {tab === "certificates" ? (
              <LearningCertificatesList achievements={gamification.achievements} />
            ) : null}
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-4">
            <LearningSidebarCard>
              <LearningCalendar streak={gamification.streak} />
              <LearningWeekStats
                dailyGoals={Math.min(gamification.streak, 28)}
                itemsCompleted={completedCount}
                minutesLearned={minutesLearned}
              />
            </LearningSidebarCard>
            <RecentCertificatesCard achievements={gamification.achievements} />
          </aside>
        </div>
      </PageBody>

      <LearningGoalPrompt open={goalOpen} onClose={() => setGoalOpen(false)} />
    </AppShell>
  );
}
