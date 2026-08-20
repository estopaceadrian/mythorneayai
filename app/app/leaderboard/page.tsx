"use client";

import * as React from "react";
import { useCallback, useState } from "react";
import { api } from "@/lib/api/client";
import { useUserStore } from "@/lib/user-store";
import { AppShell, LoadingScreen, PageBody, PageHeader } from "@/components/app-shell";
import { Button, Card, Modal } from "@/components/core-ui";
import { XPBar } from "@/components/gamification";
import {
  Trophy,
  Flame,
  Shield,
  Users,
  TrendingUp,
  Check,
} from "lucide-react";
import type { LeaderboardDto, LeaderboardEntry } from "@/types/api";
import { cn } from "@/lib/utils";

type LeaderboardMode = "personal" | "class" | "friendly";

const modeConfig: Record<
  LeaderboardMode,
  {
    label: string;
    short: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
  }
> = {
  personal: {
    label: "Personal Best",
    short: "Personal",
    icon: TrendingUp,
    description: "Your streak and XP — no comparison to anyone else.",
  },
  class: {
    label: "Class Challenge",
    short: "Class",
    icon: Users,
    description: "Your class working as a team. No individual rankings.",
  },
  friendly: {
    label: "Friendly League",
    short: "League",
    icon: Trophy,
    description: "Small weekly league. Opt-in only.",
  },
};

export default function LeaderboardPage() {
  const [mode, setMode] = useState<LeaderboardMode>("personal");
  const [data, setData] = useState<LeaderboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOptInDialog, setShowOptInDialog] = useState(false);

  const user = useUserStore((s) => s.user);
  const gamification = useUserStore((s) => s.gamification);

  const loadLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await api.leaderboard.get(mode);
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  React.useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  const handleModeChange = useCallback((newMode: LeaderboardMode) => {
    setMode(newMode);
  }, []);

  const handleOptIn = useCallback(() => {
    setShowOptInDialog(false);
    setMode("friendly");
    loadLeaderboard();
  }, [loadLeaderboard]);

  if (!user) {
    return (
      <AppShell>
        <LoadingScreen label="Loading leaderboard..." />
      </AppShell>
    );
  }

  const maxXp = Math.max(1, ...(data?.entries.map((e) => e.xpThisWeek) ?? [1]));
  const classPct = Math.min(
    100,
    ((data?.classProgress ?? 0) / (data?.classGoal ?? 50)) * 100,
  );

  return (
    <AppShell>
      <PageHeader title="Leaderboard" subtitle={modeConfig[mode].description} />
      <PageBody>
        <div
          className="mb-6 flex rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-1"
          role="tablist"
        >
          {(Object.keys(modeConfig) as LeaderboardMode[]).map((m) => {
            const cfg = modeConfig[m];
            const Icon = cfg.icon;
            const isActive = mode === m;
            return (
              <button
                key={m}
                role="tab"
                aria-selected={isActive}
                onClick={() => handleModeChange(m)}
                className={cn(
                  "flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-[14px] font-medium sm:text-[15px]",
                  isActive
                    ? "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                    : "text-[var(--color-foreground-muted)] hover:bg-[var(--color-bg-muted)]",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden truncate sm:inline">{cfg.label}</span>
                <span className="sm:hidden">{cfg.short}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)] animate-spin" />
          </div>
        ) : null}

        {error ? (
          <div className="mb-6 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] p-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 shrink-0 text-[var(--color-error)]" />
              <div className="min-w-0 flex-1">
                <strong className="font-medium text-[var(--color-foreground)]">
                  Couldn&apos;t load leaderboard
                </strong>
                <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">{error}</p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={loadLeaderboard}>
                  Try again
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {!loading && !error && mode === "personal" && gamification ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Card className="p-4">
                <div className="text-[13px] text-[var(--color-foreground-muted)]">Streak</div>
                <div className="mt-1 flex items-center gap-2">
                  <Flame className="h-5 w-5 text-[var(--color-streak)]" />
                  <span className="text-[22px] font-semibold tabular-nums text-[var(--color-foreground)]">
                    {gamification.streak}
                  </span>
                  <span className="text-[14px] text-[var(--color-foreground-muted)]">days</span>
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-[13px] text-[var(--color-foreground-muted)]">This week</div>
                <div className="mt-1 text-[22px] font-semibold tabular-nums text-[var(--color-accent)]">
                  {gamification.xpThisWeek.toLocaleString()} XP
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-[13px] text-[var(--color-foreground-muted)]">All time</div>
                <div className="mt-1 text-[22px] font-semibold tabular-nums text-[var(--color-foreground)]">
                  {gamification.xp.toLocaleString()} XP
                </div>
              </Card>
            </div>
            <Card className="p-5">
              <XPBar
                current={gamification.xp}
                next={gamification.xpToNext}
                level={gamification.level}
              />
              <p className="mt-3 text-[14px] text-[var(--color-foreground-muted)]">
                This view is only you. Switch to Class or League if you want to see others.
              </p>
            </Card>
          </div>
        ) : null}

        {!loading && !error && mode === "class" && data ? (
          <div className="space-y-4">
            <Card className="border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-5">
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-6 w-6 shrink-0 text-[var(--color-accent)]" />
                <div className="min-w-0 flex-1">
                  <div className="text-[16px] font-semibold text-[var(--color-foreground)]">
                    Our class goal
                  </div>
                  <div className="text-[14px] text-[var(--color-foreground-muted)]">
                    Lessons completed together this week
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[22px] font-bold tabular-nums text-[var(--color-accent)]">
                    {data.classProgress ?? 0}
                  </div>
                  <div className="text-[13px] text-[var(--color-foreground-muted)]">
                    / {data.classGoal ?? 50}
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[13px] text-[var(--color-foreground-muted)]">
                  <span>Class progress</span>
                  <span className="tabular-nums">{Math.round(classPct)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[var(--color-bg-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-accent)]"
                    style={{ width: `${classPct}%` }}
                  />
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-start gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success)]" />
                <div>
                  <div className="font-medium text-[var(--color-foreground)]">
                    No individual rankings here.
                  </div>
                  <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">
                    Every lesson anyone in your class finishes moves this bar.{" "}
                    {(data.classGoal ?? 50) - (data.classProgress ?? 0)} more to hit the weekly
                    goal.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        ) : null}

        {!loading && !error && mode === "friendly" && data && data.entries.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-4 py-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[var(--color-accent)]" />
                <span className="text-[15px] font-medium text-[var(--color-foreground)]">
                  This week
                </span>
              </div>
              <span className="text-[13px] text-[var(--color-foreground-muted)]">
                Week of{" "}
                {new Date(data.weekOf).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            {data.entries.map((entry) => (
              <LeaderboardRow
                key={entry.userId}
                entry={entry}
                currentUserId={user.id}
                maxXp={maxXp}
              />
            ))}
            <p className="pt-2 text-center text-[13px] text-[var(--color-foreground-muted)]">
              Resets every week. Ranked by effort (XP), not perfect scores.
            </p>
          </div>
        ) : null}

        {!loading && !error && mode === "friendly" && (!data || data.entries.length === 0) ? (
          <Card className="p-8 text-center">
            <Trophy className="mx-auto mb-4 h-10 w-10 text-[var(--color-foreground-subtle)]" />
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Friendly League
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-[15px] text-[var(--color-foreground-muted)]">
              Join a small group of 5–10 learners. Optional, and you can leave anytime.
            </p>
            <Button
              variant="primary"
              size="md"
              className="mt-4"
              onClick={() => setShowOptInDialog(true)}
            >
              Join a league
            </Button>
          </Card>
        ) : null}
      </PageBody>

      <Modal
        open={showOptInDialog}
        onClose={() => setShowOptInDialog(false)}
        title="Join a Friendly League?"
      >
        <div className="space-y-4 text-[16px] leading-relaxed">
          <p>
            A Friendly League is a small weekly group. You&apos;ll see how you rank by XP
            for the week — not by perfect scores.
          </p>
          <ul className="space-y-2 text-[var(--color-foreground-muted)]">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
              Never more than 5–10 people.
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
              Resets every week.
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
              You can leave by switching back to Personal Best.
            </li>
          </ul>
          <div className="mt-4 flex gap-3">
            <Button variant="secondary" onClick={() => setShowOptInDialog(false)}>
              Not right now
            </Button>
            <Button variant="primary" onClick={handleOptIn}>
              Join league
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

function LeaderboardRow({
  entry,
  currentUserId,
  maxXp,
}: {
  entry: LeaderboardEntry;
  currentUserId: string;
  maxXp: number;
}) {
  const isCurrentUser = entry.userId === currentUserId;
  const pct = Math.max(8, (entry.xpThisWeek / maxXp) * 100);

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border p-3",
        isCurrentUser
          ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]"
          : "border-[var(--color-border)] bg-[var(--color-bg-elevated)]",
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] font-bold",
          entry.rank === 1
            ? "bg-[var(--color-accent)] text-white"
            : entry.rank === 2
              ? "bg-[var(--color-foreground-muted)] text-white"
              : entry.rank === 3
                ? "bg-[var(--color-warning)] text-white"
                : "bg-[var(--color-bg-muted)] text-[var(--color-foreground-muted)]",
        )}
      >
        {entry.rank}
      </div>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-subtle)] text-[14px] font-semibold text-[var(--color-accent)]">
        {entry.userName.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "truncate text-[15px] font-medium",
              isCurrentUser ? "text-[var(--color-accent)]" : "text-[var(--color-foreground)]",
            )}
          >
            {entry.userName}
          </span>
          {isCurrentUser ? (
            <span className="rounded-full bg-[var(--color-accent)] px-2 py-0.5 text-[11px] font-medium text-white">
              You
            </span>
          ) : null}
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--color-bg-muted)]">
          <div
            className="h-full rounded-full bg-[var(--color-accent)]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1 flex gap-3 text-[13px] tabular-nums text-[var(--color-foreground-muted)]">
          <span>{entry.xpThisWeek.toLocaleString()} XP</span>
          <span className="inline-flex items-center gap-1">
            <Flame className="h-3 w-3" />
            {entry.streak}d
          </span>
        </div>
      </div>
    </div>
  );
}
