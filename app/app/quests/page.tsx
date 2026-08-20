"use client";

import * as React from "react";
import { useCallback, useState } from "react";
import { api } from "@/lib/api/client";
import { useUserStore } from "@/lib/user-store";
import { AppShell, LoadingScreen, PageBody, PageHeader } from "@/components/app-shell";
import { Button } from "@/components/core-ui";
import { QuestCard } from "@/components/gamification";
import { Trophy, Gem, Star, Shield, Flame } from "lucide-react";
import type { DailyQuestsDto } from "@/types/api";

/* ────────────────────────────────────────────────────────────────────────── */
/* Quests page — `/app/quests`                                                */
/* ────────────────────────────────────────────────────────────────────────── */

export default function QuestsPage() {
  const [quests, setQuests] = useState<DailyQuestsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useUserStore((s) => s.user);
  const setGamification = useUserStore((s) => s.setGamification);
  const gamification = useUserStore((s) => s.gamification);

  const loadQuests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.quests.getDaily();
      setQuests(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load quests");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadQuests();
  }, [loadQuests]);

  if (!user) {
    return (
      <AppShell>
        <LoadingScreen label="Loading quests..." />
      </AppShell>
    );
  }

  const handleCompleteQuest = useCallback(
    async (quest: { id: string; rewardType?: string; rewardAmount?: number }) => {
      if (!user) return;
      try {
        const result = await api.quests.complete(quest.id);
        if (result.success && gamification) {
        // Update gamification with rewards
        setGamification({
          ...gamification,
          gems: gamification.gems + result.gemsEarned,
          xp: gamification.xp + result.xpEarned,
        });
          // Refresh quest list to reflect completion
          loadQuests();
        }
      } catch (e) {
        console.error("Failed to complete quest:", e);
      }
    },
    [user, setGamification, loadQuests],
  );

  return (
    <AppShell>
      <PageHeader
        title="Daily Quests"
        subtitle={new Date(
          quests?.date ? new Date(quests.date).getTime() : Date.now(),
        ).toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
        trailing={
          <span className="hidden text-[14px] tabular-nums text-[var(--color-foreground-muted)] sm:inline">
            {quests?.quests.filter((q) => q.completed).length ?? 0} of{" "}
            {quests?.totalAvailable ?? 0} done
          </span>
        }
      />
      <PageBody>
        <p className="mb-5 text-[16px] leading-relaxed text-[var(--color-foreground-muted)]">
          Complete these today to earn gems and keep your streak strong.
        </p>
        {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)] animate-spin" />
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-[var(--color-error-subtle)] border border-[var(--color-error)]">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 text-[var(--color-error)]">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div className="flex-1 text-[16px] text-[var(--color-foreground)]">
                    <strong className="font-medium">Couldn't load quests</strong>
                    <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">
                      {error}
                    </p>
                    <Button variant="secondary" size="sm" className="mt-3" onClick={loadQuests}>
                      Try again
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {!loading && !error && quests && (
              <div className="flex flex-col gap-3">
                {quests.quests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    title={quest.title}
                    description={quest.description}
                    progress={quest.progress}
                    goal={quest.goal}
                    reward={quest.reward}
                    completed={quest.completed}
                    icon={
                      quest.rewardType === "gems" ? (
                        <Gem className="h-5 w-5" />
                      ) : quest.rewardType === "streakFreeze" ? (
                        <Flame className="h-5 w-5" />
                      ) : (
                        <Star className="h-5 w-5" />
                      )
                    }
                    onComplete={quest.completed ? undefined : () => handleCompleteQuest(quest)}
                  />
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && (!quests || quests.quests.length === 0) && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Trophy className="h-10 w-10 text-[var(--color-foreground-subtle)] mb-4" />
                <h2 className="text-[18px] font-semibold text-[var(--color-foreground)] mb-2">
                  No quests available
                </h2>
                <p className="text-[15px] text-[var(--color-foreground-muted)] max-w-sm">
                  Check back later for today's challenges. Quests reset every day.
                </p>
              </div>
            )}
          </PageBody>
    </AppShell>
  );
}
