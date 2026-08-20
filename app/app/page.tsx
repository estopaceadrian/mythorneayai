"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import type { LessonPathDto } from "@/types/api";
import {
  useUserStore,
  type GamificationSnapshot,
  type Achievement,
} from "@/lib/user-store";
import { AppShell, LoadingScreen, PageBody } from "@/components/app-shell";
import { Button, Card } from "@/components/core-ui";
import {
  StreakDisplay,
  EnergyMeter,
  GemCounter,
  AchievementBadge,
} from "@/components/gamification";
import {
  Trophy,
  Shield,
  Flame,
  Gem,
  Star,
  Check,
  ChevronRight,
  BookOpen,
  HelpCircle,
  ClipboardList,
  MapPin,
  MessageCircle,
  Sparkles,
  Bell,
  Play,
  Store,
} from "lucide-react";
import type { LessonNodeData } from "./types/lesson";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  star: Star,
  book: BookOpen,
  help: HelpCircle,
  clipboard: ClipboardList,
  map: MapPin,
  chat: MessageCircle,
  sparkles: Sparkles,
  bell: Bell,
  trophy: Trophy,
  gem: Gem,
  check: Check,
  play: Play,
  flame: Flame,
  store: Store,
};

const categoryIcons: Record<string, string> = {
  Communication: "chat",
  "Workplace Habits": "clipboard",
  "Job Simulations": "store",
};

function IconFor(name: string, className?: string): React.ReactNode {
  const Icon = iconMap[name] ?? Star;
  return <Icon className={className ?? "h-5 w-5"} />;
}

function LessonNode({
  node,
  onStart,
}: {
  node: LessonNodeData;
  onStart?: (id: string) => void;
}) {
  const canStart = Boolean(node.current && onStart);

  return (
    <div className="relative w-full">
      <Card
        interactive={canStart}
        onClick={canStart ? () => onStart?.(node.id) : undefined}
        className={
          node.current
            ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]"
            : node.completed
              ? "border-[var(--color-success-subtle)] bg-[var(--color-success-subtle)]"
              : node.locked
                ? "opacity-70"
                : ""
        }
      >
        <div className="flex items-start gap-4 p-4">
          <div
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
              node.completed
                ? "bg-[var(--color-success)] text-white"
                : node.current
                  ? "bg-[var(--color-accent)] text-white"
                  : "bg-[var(--color-bg-muted)] text-[var(--color-foreground-muted)]"
            }`}
          >
            {node.completed ? (
              <Check className="h-6 w-6" />
            ) : (
              IconFor(node.icon, "h-6 w-6")
            )}
            {node.current && (
              <span className="absolute -top-2 -right-2 rounded-full bg-[var(--color-accent)] px-2 py-0.5 text-[11px] font-bold leading-none text-white">
                Now
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-[18px] font-semibold text-[var(--color-foreground)]">
              {node.title}
            </div>
            {node.description ? (
              <p className="mt-1 text-[16px] leading-relaxed text-[var(--color-foreground-muted)]">
                {node.description}
              </p>
            ) : null}
            {node.category ? (
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-muted)] px-2 py-0.5 text-[12px] font-medium text-[var(--color-foreground-muted)]">
                {IconFor(node.icon, "h-3 w-3")}
                {node.category}
              </div>
            ) : null}
          </div>
        </div>

        {node.xpReward !== undefined && (
          <div className="flex items-center justify-between px-4 pb-4">
            <div className="flex items-center gap-1 text-[14px] text-[var(--color-foreground-muted)]">
              <Star className="h-4 w-4 text-[var(--color-accent)]" />
              {node.xpReward} XP
            </div>
            {canStart ? (
              <span className="inline-flex min-h-[40px] min-w-[100px] items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 text-[16px] font-medium text-white">
                Start
              </span>
            ) : null}
            {!node.current && !node.completed && !node.locked ? (
              <ChevronRight className="h-5 w-5 text-[var(--color-foreground-muted)]" />
            ) : null}
          </div>
        )}

        {node.completed ? (
          <div className="mx-4 mb-4 h-[3px] rounded-full bg-[var(--color-success)]" />
        ) : null}
      </Card>
    </div>
  );
}

function LessonPath({
  nodes,
  onStartLesson,
}: {
  nodes: LessonNodeData[];
  onStartLesson?: (id: string) => void;
}) {
  const groups = React.useMemo(() => {
    const map = new Map<string, LessonNodeData[]>();
    for (const node of nodes) {
      const key = node.category ?? "General";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(node);
    }
    return Array.from(map.entries());
  }, [nodes]);

  return (
    <div className="w-full">
      {groups.map(([category, groupNodes]) => (
        <div key={category} className="mb-8 last:mb-0">
          <div className="mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-[var(--color-accent)]" />
            <span className="text-[18px] font-semibold text-[var(--color-foreground)]">
              {category}
            </span>
            <span className="text-[15px] text-[var(--color-foreground-muted)]">
              {groupNodes.filter((n) => n.completed).length}/{groupNodes.length}
            </span>
          </div>
          <div className="flex w-full flex-col gap-3">
            {groupNodes.map((node, index) => (
              <div key={node.id} className="flex w-full flex-col items-stretch">
                <LessonNode node={node} onStart={onStartLesson} />
                {index < groupNodes.length - 1 ? (
                  <div className="flex justify-center py-1">
                    <div
                      className={`h-5 w-0.5 rounded-full ${
                        node.completed
                          ? "bg-[var(--color-success)]"
                          : "bg-[var(--color-border)]"
                      }`}
                    />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function mapLessonsToNodes(
  path: LessonPathDto,
  gamification: GamificationSnapshot | null,
): LessonNodeData[] {
  const completedIds = new Set<string>();
  const currentId = gamification?.currentLessonId;

  let currentSet = false;
  return path.lessons.map((lesson) => {
    const isLocked = lesson.locked;
    const isCompleted = completedIds.has(lesson.id);
    const isCurrent =
      !isLocked &&
      !isCompleted &&
      (currentId ? lesson.id === currentId : !currentSet);

    if (isCurrent) currentSet = true;

    return {
      id: lesson.id,
      title: lesson.title,
      description: lesson.description,
      icon: categoryIcons[lesson.category] ?? "chat",
      category: lesson.category,
      completed: isCompleted,
      current: isCurrent,
      locked: isLocked,
      xpReward:
        lesson.totalXp > 0
          ? Math.round(lesson.totalXp / Math.max(lesson.steps.length, 1))
          : undefined,
      order: lesson.order,
    };
  });
}

export default function StudentHome() {
  const router = useRouter();
  const gamification = useUserStore((s) => s.gamification);
  const setGamification = useUserStore((s) => s.setGamification);
  const user = useUserStore((s) => s.user);

  const [lessonPath, setLessonPath] = useState<LessonNodeData[]>([]);
  const [pathLoading, setPathLoading] = useState(true);
  const [pathError, setPathError] = useState<string | null>(null);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(
    null,
  );

  useEffect(() => {
    if (!user) return;
    const loadPath = async () => {
      try {
        setPathLoading(true);
        setPathError(null);
        const path = await api.lessons.getPath(user.gradeBand ?? "9-12");
        setLessonPath(mapLessonsToNodes(path, gamification));
      } catch (e) {
        setPathError(e instanceof Error ? e.message : "Failed to load lessons");
      } finally {
        setPathLoading(false);
      }
    };
    loadPath();
  }, [user, gamification]);

  const handleStartLesson = useCallback(
    (id: string) => {
      if (gamification) {
        setGamification({
          ...gamification,
          currentLessonId: id,
          currentLessonProgress: 0,
        });
      }
      router.push(`/lesson/${id}`);
    },
    [gamification, setGamification, router],
  );

  if (!gamification || !user) {
    return (
      <AppShell>
        <LoadingScreen label="Loading your progress..." />
      </AppShell>
    );
  }

  const pathEmpty = lessonPath.length === 0 && !pathLoading && !pathError;

  return (
    <AppShell>
      <header className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4 sm:px-6 sm:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-subtle)] text-[18px] font-semibold text-[var(--color-accent)]">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-[18px] font-semibold text-[var(--color-foreground)]">
              {user.name}
            </div>
            {user.gradeBand ? (
              <div className="text-[14px] text-[var(--color-foreground-muted)]">
                Grade{" "}
                {user.gradeBand === "k-5"
                  ? "K-5"
                  : user.gradeBand === "6-8"
                    ? "6-8"
                    : "9-12"}
              </div>
            ) : null}
          </div>
        </div>

        <div className="hidden items-center gap-4 sm:flex">
          <StreakDisplay
            count={gamification.streak}
            freezeActive={gamification.streakFreezeActive}
          />
          <div className="h-6 w-px bg-[var(--color-border)]" />
          <EnergyMeter value={gamification.energy} />
          <div className="h-6 w-px bg-[var(--color-border)]" />
          <GemCounter count={gamification.gems} />
        </div>
      </header>

      <div className="flex items-center gap-4 border-b border-[var(--color-border)] bg-[var(--color-bg-muted)] px-4 py-3 sm:hidden">
        <EnergyMeter value={gamification.energy} showLabel={false} />
        <GemCounter count={gamification.gems} />
        <span className="text-[14px] tabular-nums text-[var(--color-foreground-muted)]">
          Level {gamification.level}
        </span>
      </div>

      <PageBody>
          <div className="mb-6 flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4">
            <StreakDisplay
              count={gamification.streak}
              freezeActive={gamification.streakFreezeActive}
            />
            <div className="text-right">
              <div className="text-[18px] font-semibold text-[var(--color-foreground)]">
                {gamification.xp.toLocaleString()} XP earned
              </div>
              <div className="text-[14px] text-[var(--color-foreground-muted)]">
                {gamification.achievements.filter((a) => a.unlocked).length}{" "}
                achievements
              </div>
            </div>
          </div>

          {pathLoading ? (
            <div className="flex items-center justify-center gap-3 py-12">
              <div className="h-8 w-8 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)] animate-spin" />
              <p className="text-[16px] text-[var(--color-foreground-muted)]">
                Loading lessons...
              </p>
            </div>
          ) : null}

          {pathError ? (
            <div className="mb-4 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] p-4">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 shrink-0 text-[var(--color-error)]" />
                <div className="min-w-0 flex-1">
                  <strong className="font-medium text-[var(--color-foreground)]">
                    Couldn&apos;t load lessons
                  </strong>
                  <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">
                    {pathError}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-3"
                    onClick={() => window.location.reload()}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {!pathLoading && !pathError && lessonPath.length > 0 ? (
            <LessonPath nodes={lessonPath} onStartLesson={handleStartLesson} />
          ) : null}

          {pathEmpty ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Star className="mb-4 h-10 w-10 text-[var(--color-foreground-subtle)]" />
              <h2 className="mb-2 text-[18px] font-semibold text-[var(--color-foreground)]">
                No lessons available
              </h2>
              <p className="max-w-sm text-[15px] text-[var(--color-foreground-muted)]">
                Check back later — new lessons are added regularly.
              </p>
            </div>
          ) : null}

          <div className="mt-10">
            <div className="mb-4 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[var(--color-accent)]" />
              <span className="text-[18px] font-semibold text-[var(--color-foreground)]">
                Achievements
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {gamification.achievements.slice(0, 5).map((a) => (
                <AchievementBadge
                  key={a.id}
                  achievement={a}
                  size="md"
                  onClick={() => setSelectedAchievement(a)}
                />
              ))}
            </div>
          </div>
      </PageBody>

      {selectedAchievement ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedAchievement(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <AchievementBadge achievement={selectedAchievement} size="lg" />
              <button
                className="rounded-lg p-2 text-[var(--color-foreground-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-foreground)]"
                onClick={() => setSelectedAchievement(null)}
                aria-label="Close"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-[18px] font-semibold text-[var(--color-foreground)]">
              {selectedAchievement.description}
            </div>
            {selectedAchievement.unlocked ? (
              <div className="mt-4 flex items-center gap-2 text-[var(--color-success)]">
                <Check className="h-4 w-4" />
                <span className="text-[15px] font-medium">Unlocked</span>
              </div>
            ) : null}
            {!selectedAchievement.unlocked &&
            selectedAchievement.goal !== undefined ? (
              <div className="mt-4 text-[15px] text-[var(--color-foreground-muted)]">
                {selectedAchievement.progress ?? 0} of {selectedAchievement.goal}{" "}
                done
              </div>
            ) : null}
            <div className="mt-6">
              <Button
                variant="primary"
                fullWidth
                size="md"
                onClick={() => setSelectedAchievement(null)}
              >
                Keep going
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
