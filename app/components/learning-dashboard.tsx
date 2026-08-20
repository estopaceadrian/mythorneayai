"use client";

/**
 * My Learning dashboard — Coursera-style hub for the JobReady path.
 * Greeting + tabs on the left, streak calendar / stats / badges on the right.
 */

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  BookOpen,
  Calculator,
  Check,
  ClipboardList,
  Clock,
  Flame,
  FlaskConical,
  MoreHorizontal,
  Sparkles,
  Star,
  Video,
} from "lucide-react";
import { Button } from "@/components/core-ui";
import {
  currentItemInUnit,
  unitProgress,
} from "@/lib/course-outlines";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/lib/user-store";
import type { CourseUnitDto, ModuleDto, SkillXpDto } from "@/types/api";

export type LearningTab = "in-progress" | "completed" | "skills" | "certificates";

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/* ── Hero ─────────────────────────────────────────────────────────────────── */

export function LearningHero({
  name,
  onSetGoal,
}: {
  name: string;
  onSetGoal?: () => void;
}) {
  const first = name.split(" ")[0] ?? name;
  const greeting = greetingForHour(new Date().getHours());

  return (
    <section className="mb-6 flex items-center justify-between gap-4 sm:mb-8">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-foreground)] text-[22px] font-semibold text-white sm:h-16 sm:w-16">
            {first.charAt(0).toUpperCase()}
          </div>
          <h1 className="truncate text-[26px] font-semibold tracking-tight text-[var(--color-foreground)] sm:text-[32px]">
            {greeting}, {first}
          </h1>
        </div>
        <div className="mt-4 max-w-xl rounded-xl bg-[var(--color-accent-subtle)] px-4 py-3 sm:px-5">
          <p className="text-[15px] leading-relaxed text-[var(--color-foreground)]">
            Need a plan? Set a daily lesson goal and we&apos;ll keep your path on track.
          </p>
          <button
            type="button"
            onClick={onSetGoal}
            className="mt-1 min-h-[44px] text-[15px] font-semibold text-[var(--color-accent)] hover:underline"
          >
            Set your goal
          </button>
        </div>
      </div>
      <LearningHeroArt />
    </section>
  );
}

function LearningHeroArt() {
  return (
    <svg
      viewBox="0 0 200 140"
      className="hidden h-[120px] w-[180px] shrink-0 sm:block"
      aria-hidden="true"
    >
      <rect x="118" y="18" width="52" height="70" rx="6" fill="var(--color-accent)" />
      <rect x="128" y="30" width="32" height="48" rx="3" fill="var(--color-bg-elevated)" />
      <rect x="148" y="52" width="6" height="6" rx="3" fill="var(--color-accent)" />
      <path d="M40 122h140L148 88H72z" fill="var(--color-accent-subtle)" />
      <rect x="52" y="100" width="36" height="10" rx="2" fill="#7c6aaf" />
      <rect x="70" y="88" width="36" height="10" rx="2" fill="#7c6aaf" />
      <rect x="88" y="76" width="36" height="10" rx="2" fill="#7c6aaf" />
      <circle cx="28" cy="42" r="10" fill="var(--color-success-subtle)" />
      <circle cx="178" cy="28" r="6" fill="var(--color-gem-subtle)" />
      <rect x="18" y="70" width="14" height="14" rx="3" fill="var(--color-success)" transform="rotate(20 25 77)" />
    </svg>
  );
}

/* ── Tabs ─────────────────────────────────────────────────────────────────── */

const TABS: { id: LearningTab; label: string }[] = [
  { id: "in-progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
  { id: "skills", label: "Skills" },
  { id: "certificates", label: "Certificates" },
];

export function LearningTabs({
  value,
  onChange,
}: {
  value: LearningTab;
  onChange: (tab: LearningTab) => void;
}) {
  return (
    <div
      className="mb-5 flex gap-1 overflow-x-auto border-b border-[var(--color-border)]"
      role="tablist"
      aria-label="My Learning"
    >
      {TABS.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "min-h-[48px] shrink-0 border-b-2 px-4 text-[15px] font-semibold transition-colors",
              active
                ? "border-[var(--color-accent)] text-[var(--color-foreground)]"
                : "border-transparent text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── Path list ────────────────────────────────────────────────────────────── */

function itemKindLabel(kind: string, minutes: number) {
  const label =
    kind === "reading"
      ? "Reading"
      : kind === "practice"
        ? "Practice"
        : kind === "quiz"
          ? "Quiz"
          : kind === "lab"
            ? "Lab"
            : "Video";
  return `${label} (${minutes} minutes)`;
}

export function LearningPathHeader({
  title,
  href,
  icon = "math",
}: {
  title: string;
  href: string;
  icon?: "math" | "science";
}) {
  return (
    <div className="mb-1 flex items-center gap-3 px-1 py-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--color-accent)] text-white">
        {icon === "science" ? (
          <FlaskConical className="h-5 w-5" />
        ) : (
          <Calculator className="h-5 w-5" />
        )}
      </div>
      <Link
        href={href}
        className="truncate text-[16px] font-semibold text-[var(--color-foreground)] hover:underline"
      >
        {title}
      </Link>
    </div>
  );
}

export function LearningProgramSection({
  course,
  units,
  onOpenUnit,
  onResume,
}: {
  course: ModuleDto;
  units: CourseUnitDto[];
  onOpenUnit: (unitId: string) => void;
  onResume: (itemId: string) => void;
}) {
  if (units.length === 0) return null;
  return (
    <section className="mb-10">
      <LearningPathHeader
        title={course.title}
        href={`/learning/${course.id}`}
        icon={course.id === "science-1" ? "science" : "math"}
      />
      {units.map((unit) => (
        <LearningUnitRow
          key={unit.id}
          unit={unit}
          total={course.units?.length ?? units.length}
          onOpen={() => onOpenUnit(unit.id)}
          onResume={onResume}
        />
      ))}
    </section>
  );
}

export function LearningUnitRow({
  unit,
  total,
  onOpen,
  onResume,
}: {
  unit: CourseUnitDto;
  total: number;
  onOpen: () => void;
  onResume: (itemId: string) => void;
}) {
  const complete = unit.status === "complete";
  const current = unit.status === "current";
  const pct = Math.round(unitProgress(unit) * 100);
  const next = current ? currentItemInUnit(unit) : null;
  const courseOf = `Course ${unit.number} of ${total}`;

  return (
    <article className="border-t border-[var(--color-border)] py-4">
      <div className="flex items-start gap-3">
        {complete ? (
          <div
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-success)] text-white"
            aria-hidden="true"
          >
            <Check className="h-4 w-4" />
          </div>
        ) : (
          <div className="mt-0.5 h-8 w-8 shrink-0" aria-hidden="true" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h3>
                <button
                  type="button"
                  onClick={onOpen}
                  className={cn(
                    "text-left text-[16px] font-semibold leading-snug hover:underline",
                    current || complete
                      ? "text-[var(--color-foreground)]"
                      : "text-[var(--color-foreground-muted)]",
                  )}
                >
                  {unit.title}
                </button>
              </h3>
            </div>
            <button
              type="button"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--color-foreground-muted)] hover:bg-[var(--color-bg-muted)]"
              aria-label={`More options for ${unit.title}`}
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {complete ? (
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <p className="text-[14px] text-[var(--color-foreground-muted)]">
                {courseOf} · Complete
              </p>
              <Link
                href="/profile"
                className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--color-accent)] px-3 text-[14px] font-semibold text-[var(--color-accent)]"
              >
                Add to profile
              </Link>
              <Link
                href="/profile"
                className="inline-flex min-h-[36px] items-center text-[14px] font-semibold text-[var(--color-accent)] hover:underline"
              >
                View certificate
              </Link>
            </div>
          ) : null}

          {current ? (
            <div className="mt-2">
              <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[var(--color-foreground-muted)]">
                <span>{courseOf}</span>
                <span aria-hidden="true">·</span>
                <span>{pct}% complete</span>
                <span aria-hidden="true">·</span>
                <span>Estimated completion: Aug 26, 2026</span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-[var(--color-bg-muted)]"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${unit.title} progress`}
              >
                <div
                  className="h-full rounded-full bg-[var(--color-accent)]"
                  style={{ width: `${Math.max(pct, 6)}%` }}
                />
              </div>
              {next ? (
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-medium text-[var(--color-foreground)]">
                      {next.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[var(--color-foreground-muted)]">
                      {next.kind === "reading" ? (
                        <BookOpen className="h-3.5 w-3.5" />
                      ) : next.kind === "practice" || next.kind === "quiz" ? (
                        <ClipboardList className="h-3.5 w-3.5" />
                      ) : (
                        <Video className="h-3.5 w-3.5" />
                      )}
                      {itemKindLabel(next.kind, next.minutes)}
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => onResume(next.id)}>
                    Resume
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          {!complete && !current ? (
            <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">
              {courseOf} · Not started
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function LearningEmptyState({ message }: { message: string }) {
  return (
    <div className="px-1 py-10 text-center text-[15px] text-[var(--color-foreground-muted)]">
      {message}
    </div>
  );
}

/* ── Skills ───────────────────────────────────────────────────────────────── */

const SKILLS_PREVIEW_COUNT = 6;

export function LearningSkillsList({ skills }: { skills: SkillXpDto[] }) {
  const [expanded, setExpanded] = useState(false);
  const progressed = skills.filter((s) => s.xp > 0);
  const visible = expanded ? progressed : progressed.slice(0, SKILLS_PREVIEW_COUNT);
  const hiddenCount = Math.max(0, progressed.length - SKILLS_PREVIEW_COUNT);

  if (progressed.length === 0) {
    return <LearningEmptyState message="Skills you practice will show up here." />;
  }

  return (
    <section aria-labelledby="skills-progress-heading">
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2
          id="skills-progress-heading"
          className="text-[20px] font-semibold text-[var(--color-foreground)]"
        >
          Skills you&apos;ve made progress in
        </h2>
        <a
          href="mailto:hello@jobready.example?subject=Skills%20feedback"
          className="shrink-0 pt-0.5 text-[14px] font-semibold text-[var(--color-accent)] hover:underline"
        >
          Provide feedback
        </a>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {visible.map((skill) => (
          <div
            key={skill.name}
            className="flex items-center justify-between gap-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3.5"
          >
            <span className="min-w-0 text-[15px] font-medium leading-snug text-[var(--color-foreground)]">
              {skill.name}
            </span>
            <span className="shrink-0 text-[14px] tabular-nums text-[var(--color-foreground-muted)]">
              {skill.xp}/{skill.xpGoal} XP
            </span>
          </div>
        ))}
      </div>

      {hiddenCount > 0 ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 min-h-[44px] text-[15px] font-semibold text-[var(--color-accent)] hover:underline"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      ) : null}
    </section>
  );
}

/* ── Certificates ─────────────────────────────────────────────────────────── */

export function LearningCertificatesList({
  achievements,
}: {
  achievements: Achievement[];
}) {
  const unlocked = achievements.filter((a) => a.unlocked);
  if (unlocked.length === 0) {
    return (
      <LearningEmptyState message="Finish lessons to earn certificates and badges." />
    );
  }
  return (
    <div className="divide-y divide-[var(--color-border)]">
      {unlocked.map((a) => (
        <CertificateRow key={a.id} achievement={a} />
      ))}
    </div>
  );
}

function CertificateRow({
  achievement,
  compact,
}: {
  achievement: Achievement;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex items-start gap-3", compact ? "py-3" : "py-4")}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
        {achievement.icon === "flame" ? (
          <Flame className="h-5 w-5" />
        ) : achievement.icon === "trophy" ? (
          <Award className="h-5 w-5" />
        ) : (
          <Star className="h-5 w-5" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold text-[var(--color-foreground)]">
          {achievement.name}
        </div>
        {compact ? null : (
          <div className="text-[13px] text-[var(--color-foreground-muted)]">
            {achievement.description}
          </div>
        )}
        <div className="mt-1 flex flex-wrap gap-x-4">
          <Link
            href="/profile"
            className="inline-flex min-h-[40px] items-center text-[14px] font-semibold text-[var(--color-accent)] hover:underline"
          >
            Add to profile
          </Link>
          <Link
            href="/profile"
            className="inline-flex min-h-[40px] items-center text-[14px] font-semibold text-[var(--color-accent)] hover:underline"
          >
            View badge
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ── Sidebar: calendar ────────────────────────────────────────────────────── */

export function LearningCalendar({
  streak,
  now = new Date(),
}: {
  streak: number;
  now?: Date;
}) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const streakStart = today - streak + 1;

  return (
    <div>
      <div className="mb-3 text-[16px] font-semibold text-[var(--color-foreground)]">
        {monthLabel}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[12px] text-[var(--color-foreground-muted)]">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={`${d}-${i}`} className="py-1 font-medium">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e-${i}`} />;
          const inStreak = day >= streakStart && day <= today;
          const allGoals = inStreak && day >= today - 3;
          const isToday = day === today;
          return (
            <div key={day} className="flex flex-col items-center py-0.5">
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-[13px]",
                  isToday && "ring-2 ring-[var(--color-accent)] ring-offset-1",
                  allGoals && "font-semibold text-[var(--color-accent)]",
                )}
              >
                {day}
              </span>
              {inStreak ? (
                <span
                  className={cn(
                    "mt-0.5 h-1 w-1 rounded-full",
                    allGoals ? "w-3 bg-[var(--color-accent)]" : "bg-[var(--color-gem)]",
                  )}
                />
              ) : (
                <span className="mt-0.5 h-1 w-1" />
              )}
            </div>
          );
        })}
      </div>
      <ul className="mt-3 space-y-1.5 text-[13px] text-[var(--color-foreground-muted)]">
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--color-gem)]" />
          1+ daily goals completed
        </li>
        <li className="flex items-center gap-2">
          <span className="h-1 w-3 rounded-full bg-[var(--color-accent)]" />
          All daily goals completed
        </li>
      </ul>
    </div>
  );
}

export function LearningWeekStats({
  dailyGoals,
  itemsCompleted,
  minutesLearned,
}: {
  dailyGoals: number;
  itemsCompleted: number;
  minutesLearned: number;
}) {
  return (
    <div className="mt-5 border-t border-[var(--color-border)] pt-4">
      <div className="mb-3 text-[15px] font-semibold text-[var(--color-foreground)]">
        Last 4 weeks
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <StatCell value={dailyGoals} label="Daily goals" />
        <StatCell value={itemsCompleted} label="Items done" />
        <StatCell value={minutesLearned} label="Minutes" />
      </div>
    </div>
  );
}

function StatCell({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="text-[22px] font-semibold tabular-nums text-[var(--color-foreground)]">
        {value}
      </div>
      <div className="text-[12px] leading-tight text-[var(--color-foreground-muted)]">{label}</div>
    </div>
  );
}

export function LearningSidebarCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4">
      {children}
    </div>
  );
}

export function RecentCertificatesCard({ achievements }: { achievements: Achievement[] }) {
  const unlocked = achievements.filter((a) => a.unlocked).slice(0, 3);
  return (
    <LearningSidebarCard>
      <div className="mb-3 flex items-center gap-2 text-[16px] font-semibold text-[var(--color-foreground)]">
        <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
        Recent certificates
      </div>
      {unlocked.length === 0 ? (
        <p className="text-[14px] text-[var(--color-foreground-muted)]">
          Earn badges as you finish lessons.
        </p>
      ) : (
        <div className="divide-y divide-[var(--color-border)]">
          {unlocked.map((a) => (
            <CertificateRow key={a.id} achievement={a} compact />
          ))}
        </div>
      )}
    </LearningSidebarCard>
  );
}

export function LearningGoalPrompt({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="goal-title" className="text-[20px] font-semibold text-[var(--color-foreground)]">
          Set your daily goal
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
          One lesson a day keeps your streak going. You can always do more.
        </p>
        <div className="mt-4 flex items-center gap-2 text-[15px] text-[var(--color-foreground)]">
          <Clock className="h-4 w-4 text-[var(--color-accent)]" />
          Suggested: 1 lesson · about 8 minutes
        </div>
        <Button variant="primary" fullWidth className="mt-6" onClick={onClose}>
          Save goal
        </Button>
      </div>
    </div>
  );
}
