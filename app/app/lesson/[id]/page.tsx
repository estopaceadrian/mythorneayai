"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, LoadingScreen } from "@/components/app-shell";
import { LessonPlayer } from "@/components/lesson-player";
import { api } from "@/lib/api/client";
import { useUserStore } from "@/lib/user-store";
import type { LessonDto } from "@/types/api";

export default function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const unresolvedParams = params;
  const [lesson, setLesson] = useState<LessonDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const user = useUserStore((s) => s.user);
  const gamification = useUserStore((s) => s.gamification);
  const setGamification = useUserStore((s) => s.setGamification);
  const addXP = useUserStore((s) => s.addXP);
  const addGems = useUserStore((s) => s.addGems);
  const adjustEnergy = useUserStore((s) => s.adjustEnergy);
  const unlockAchievement = useUserStore((s) => s.unlockAchievement);

  // Fetch lesson
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const resolved = await unresolvedParams;
        const data = await api.lessons.get(resolved.id);
        setLesson(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load lesson");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [unresolvedParams]);

  const handleComplete = useCallback(
    async (xpEarned: number, gemsEarned: number, achievementsUnlocked: string[]) => {
      if (!lesson || !gamification) return;

      // Optimistic store update
      setGamification({
        ...gamification,
        xp: gamification.xp + xpEarned,
        gems: gamification.gems + gemsEarned,
        energy: Math.max(0, gamification.energy + (gamification.energy > 0 ? 1 : 0)), // small recovery on completion
        currentLessonId: null,
        currentLessonProgress: 0,
        achievements: gamification.achievements.map((a) =>
          achievementsUnlocked.includes(a.id)
            ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() }
            : a
        ),
      });

      addXP(xpEarned);
      addGems(gemsEarned);
      adjustEnergy(1);

      // Persist completion to API, then navigate home
      try {
        const result = await api.lessons.complete(lesson.id);
        // Re-apply any server-side adjustments (newLevel, energyDelta)
        if (result.newLevel !== null && gamification) {
          setGamification({
            ...gamification,
            level: result.newLevel,
            xpToNext: Math.round(gamification.xpToNext * 1.2),
          });
        }
        // Unlock any additional achievements returned by the server
        result.achievementsUnlocked.forEach((id) => {
          unlockAchievement(id);
        });
      } catch (e) {
        // Navigation still happens; the store is already optimistic.
        console.warn("Failed to persist lesson completion:", e);
      } finally {
        if (lesson.moduleId) router.push(`/learning/${lesson.moduleId}`);
        else router.push("/");
      }
    },
    [lesson, gamification, setGamification, addXP, addGems, adjustEnergy, unlockAchievement, router]
  );

  const handleExit = useCallback(() => {
    if (lesson?.moduleId) router.push(`/learning/${lesson.moduleId}`);
    else router.push("/");
  }, [lesson, router]);

  if (!user || !gamification) {
    return (
      <AppShell variant="course">
        <LoadingScreen label="Loading..." />
      </AppShell>
    );
  }

  if (loading) {
    return (
      <AppShell variant="course">
        <LoadingScreen label="Loading lesson..." />
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell variant="course">
        <div className="flex min-h-full flex-1 items-center justify-center text-[var(--color-foreground-muted)]">
          <div className="max-w-md px-4 text-center">
            <p className="text-[18px] font-medium text-[var(--color-foreground)]">
              Couldn&apos;t load this lesson
            </p>
            <p className="mt-2 text-[15px]">{error}</p>
            <button
              className="mt-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-5 py-3 text-[17px] font-medium text-[var(--color-foreground)] hover:border-[var(--color-border-strong)]"
              onClick={handleExit}
            >
              Back to course
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!lesson) {
    return null;
  }

  return (
    <AppShell variant="course" searchPlaceholder="Search in course">
      <LessonPlayer
        lesson={{
          id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          category: lesson.category,
          steps: lesson.steps,
          totalXp: lesson.totalXp,
          skillPracticed: lesson.skillPracticed,
        }}
        onComplete={handleComplete}
        onExit={handleExit}
      />
    </AppShell>
  );
}
