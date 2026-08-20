"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useUserStore, type Achievement } from "@/lib/user-store";
import { useAccessibilityStore, getReducedMotion } from "@/lib/accessibility-store";
import { Button } from "@/components/core-ui";
import {
  Flame,
  Trophy,
  Gem,
  Star,
  MessageCircle,
  Store,
  Shield,
  Check,
  Lock,
  Plus,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────────────────── */
/* Icon map — maps achievement icon names to lucide components.              */
/* Add new icon types here as the content library grows.                     */
/* ────────────────────────────────────────────────────────────────────────── */

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  flame: Flame,
  trophy: Trophy,
  star: Star,
  chat: MessageCircle,
  store: Store,
  shield: Shield,
  check: Check,
  lock: Lock,
  plus: Plus,
};

function IconFor(name: string, className?: string): React.ReactNode {
  const Icon = iconMap[name] ?? Star;
  return <Icon className={className ?? "h-6 w-6"} />;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* StreakDisplay — flame icon + day count + optional Streak Freeze badge.   */
/* ────────────────────────────────────────────────────────────────────────── */

export interface StreakDisplayProps {
  count: number;
  freezeActive?: boolean;
  className?: string;
}

export function StreakDisplay({ count, freezeActive, className }: StreakDisplayProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Flame className="h-6 w-6 text-[var(--color-streak)]" aria-hidden="true" />
      <span className="text-[18px] font-semibold text-[var(--color-foreground)] tabular-nums">
        {count}
      </span>
      <span className="text-[15px] text-[var(--color-foreground-muted)]">days</span>
      {freezeActive && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent-subtle)] px-2 py-0.5 text-[13px] font-medium text-[var(--color-accent)]">
          <Shield className="h-3 w-3" />
          Freeze
        </span>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* EnergyMeter — the reframed "hearts" system (Section 8 of spec).           */
/* Label: "Energy" not "Hearts." 0-5 scale. Never blocks progress punitively. */
/* ────────────────────────────────────────────────────────────────────────── */

export interface EnergyMeterProps {
  value: number;        // 0-5
  max?: number;
  className?: string;
  showLabel?: boolean;
}

export function EnergyMeter({ value, max = 5, className, showLabel = true }: EnergyMeterProps) {
  const filled = Math.round(value);
  const pct = Math.min(1, Math.max(0, value / max));

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showLabel && (
        <span className="text-[15px] text-[var(--color-foreground-muted)]">Energy</span>
      )}
      <div
        className={cn(
          "flex items-center gap-1 rounded-full bg-[var(--color-bg-muted)] p-0.5",
          getReducedMotion(useAccessibilityStore.getState().preferences) && "scale-100"
        )}
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={`Energy level: ${value} of ${max}`}
      >
        {Array.from({ length: max }, (_, i) => {
          const isFilled = i < filled;
          return (
            <div
              key={i}
              className={cn(
                "flex items-center justify-center w-[22px] h-[22px] rounded-full transition-all duration-[var(--motion-normal)] ease-out",
                isFilled
                  ? "bg-[var(--color-energy-full)] text-white shadow-sm"
                  : "bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-foreground-subtle)]"
              )}
              aria-hidden="true"
            >
              {isFilled ? (
                <div className="h-2 w-2 rounded-full bg-white/80" />
              ) : (
                <div className="h-1.5 w-1.5 rounded-full bg-[var(--color-border-strong)]" />
              )}
            </div>
          );
        })}
      </div>
      {showLabel && (
        <span className="text-[15px] font-medium text-[var(--color-foreground-muted)] tabular-nums">
          {filled}/{max}
        </span>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* GemCounter — persistent header element.                                    */
/* ────────────────────────────────────────────────────────────────────────── */

export interface GemCounterProps {
  count: number;
  className?: string;
}

export function GemCounter({ count, className }: GemCounterProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Gem className="h-6 w-6 text-[var(--color-gem)]" aria-hidden="true" />
      <span className="text-[18px] font-semibold text-[var(--color-foreground)] tabular-nums">
        {count.toLocaleString()}
      </span>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* XPBar — current level, progress to next, animated fill (respects Calm).   */
/* ────────────────────────────────────────────────────────────────────────── */

export interface XPBarProps {
  current: number;
  next: number;
  level: number;
  className?: string;
  showLabel?: boolean;
}

export function XPBar({ current, next, level, className, showLabel = true }: XPBarProps) {
  const pct = Math.min(1, Math.max(0, current / next));
  const reducedMotion = getReducedMotion(useAccessibilityStore.getState().preferences);

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between mb-1">
        {showLabel && (
          <span className="text-[15px] font-medium text-[var(--color-foreground-muted)]">
            Level {level}
          </span>
        )}
        <span className="text-[14px] font-medium text-[var(--color-foreground-muted)] tabular-nums">
          {current.toLocaleString()} / {next.toLocaleString()}
        </span>
      </div>
      <div
        className="w-full rounded-full bg-[var(--color-bg-muted)] overflow-hidden"
        style={{ height: "10px" }}
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={next}
        aria-label={`XP progress: level ${level}`}
      >
        <div
          className={cn(
            "h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-[var(--motion-normal)] ease-out",
            reducedMotion && "duration-0"
          )}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* AchievementBadge — unlockable badge card.                                  */
/* Locked state: friendly silhouette, not just a padlock.                    */
/* ────────────────────────────────────────────────────────────────────────── */

export interface AchievementBadgeProps {
  achievement: Achievement;
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
}

export function AchievementBadge({
  achievement,
  size = "md",
  className,
  onClick,
}: AchievementBadgeProps) {
  const interactive = typeof onClick === "function";

  const sizes = {
    sm: { icon: "h-5 w-5", name: "text-[13px]" },
    md: { icon: "h-7 w-7", name: "text-[15px]" },
    lg: { icon: "h-9 w-9", name: "text-[17px]" },
  };

  return (
    <div
      className={cn(
        "flex min-w-[132px] flex-col items-center gap-2 rounded-xl border p-3 bg-[var(--color-bg-elevated)] transition-colors",
        interactive && "cursor-pointer hover:shadow-md hover:border-[var(--color-border-strong)]",
        !interactive && "border-[var(--color-border)]",
        achievement.unlocked
          ? "border-[var(--color-success-subtle)]"
          : "border-[var(--color-border)] opacity-75",
        className
      )}
      onClick={interactive ? onClick : undefined}
      role={interactive ? "button" : "img"}
      aria-label={
        achievement.unlocked
          ? `${achievement.name}: ${achievement.description}`
          : `Locked: ${achievement.name} — ${achievement.goal} ${achievement.goal === 1 ? "completion" : "completions"} needed`
      }
      tabIndex={interactive ? 0 : undefined}
    >
      <div
        className={cn(
          "rounded-full flex items-center justify-center bg-[var(--color-bg-muted)]",
          achievement.unlocked
            ? "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
            : "bg-[var(--color-bg-muted)] text-[var(--color-foreground-subtle)]"
        )}
      >
        {achievement.unlocked ? (
          IconFor(achievement.icon, sizes[size].icon)
        ) : (
          // Friendly silhouette: a simple outlined star, never a bare padlock
          <Star
            className={cn(
              "h-5 w-5",
              sizes[size].icon,
              "stroke-[var(--color-border-strong)] fill-none"
            )}
          />
        )}
      </div>
      <div className={cn("text-center", sizes[size].name)}>
        <div className="font-semibold text-[var(--color-foreground)] leading-tight">
          {achievement.name}
        </div>
        {!achievement.unlocked && achievement.goal !== undefined && (
          <div className="text-[12px] text-[var(--color-foreground-muted)] mt-0.5">
            {achievement.progress ?? 0} / {achievement.goal}
          </div>
        )}
      </div>
      {!achievement.unlocked && achievement.goal !== undefined && (
        <div className="text-[12px] text-[var(--color-foreground-subtle)]">
          {achievement.progress ?? 0} of {achievement.goal} done
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* ModifierCard — power-up shop item (Streak Freeze, Hint Boost, etc.).      */
/* ────────────────────────────────────────────────────────────────────────── */

export interface ModifierCardProps {
  name: string;
  description: string;
  icon: React.ReactNode;
  cost: number;          // gems
  owned?: boolean;
  onPurchase?: () => void;
  disabled?: boolean;
  className?: string;
}

export function ModifierCard({
  name,
  description,
  icon,
  cost,
  owned,
  onPurchase,
  disabled,
  className,
}: ModifierCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4 bg-[var(--color-bg-elevated)] shadow-sm",
        owned && "border-[var(--color-success-subtle)] bg-[var(--color-success-subtle)]",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 text-[var(--color-accent)]">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[var(--color-foreground)]">{name}</div>
          <div className="mt-1 text-[16px] text-[var(--color-foreground-muted)] leading-relaxed">
            {description}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        {owned ? (
          <span className="text-[15px] font-medium text-[var(--color-success)]">
            Owned
          </span>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={onPurchase}
            disabled={disabled}
            className="flex items-center gap-2"
          >
            <Gem className="h-4 w-4 text-[var(--color-gem)]" />
            <span className="tabular-nums">{cost} gems</span>
          </Button>
        )}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* QuestCard — daily quest with progress bar and reward preview.             */
/* ────────────────────────────────────────────────────────────────────────── */

export interface QuestCardProps {
  title: string;
  description: string;
  progress: number;      // 0-100
  goal: number;
  reward?: string;       // e.g. "20 gems"
  icon?: React.ReactNode;
  completed?: boolean;
  onComplete?: () => void;
  className?: string;
}

export function QuestCard({
  title,
  description,
  progress,
  goal,
  reward,
  icon,
  completed,
  onComplete,
  className,
}: QuestCardProps) {
  const handleClick = () => {
    if (!completed && typeof onComplete === "function") {
      onComplete();
    }
  };

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 rounded-xl border p-4 bg-[var(--color-bg-elevated)] shadow-sm cursor-pointer transition-colors hover:border-[var(--color-border-strong)]",
        completed && "border-[var(--color-success-subtle)] bg-[var(--color-success-subtle)] cursor-default",
        className
      )}
      onClick={handleClick}
      role={completed ? undefined : "button"}
      aria-label={completed ? `${title} — completed` : `${title} — click to complete`}
      tabIndex={completed ? undefined : 0}
      onKeyDown={completed ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") handleClick(); }}
    >
      <div className="flex items-start gap-3">
        {icon && (
          <div className="flex-shrink-0 text-[var(--color-accent)]">
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className={cn("font-semibold text-[var(--color-foreground)]", completed && "line-through text-[var(--color-foreground-muted)]")}>
            {title}
          </div>
          <div className="mt-1 text-[16px] text-[var(--color-foreground-muted)] leading-relaxed">
            {description}
          </div>
        </div>
      </div>
      {!completed && (
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[13px] font-medium text-[var(--color-foreground-muted)] tabular-nums">
                {progress} / {goal}
              </span>
              {reward && (
                <span className="text-[13px] font-medium text-[var(--color-gem)]">
                  {reward}
                </span>
              )}
            </div>
            <div
              className="w-full rounded-full bg-[var(--color-bg-muted)] overflow-hidden h-[6px]"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={goal}
            >
              <div
                className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-[var(--motion-normal)] ease-out"
                style={{ width: `${Math.min(100, (progress / goal) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}
      {completed && (
        <div className="flex items-center gap-1 text-[var(--color-success)]">
          <Check className="h-4 w-4" />
          <span className="text-[15px] font-medium">Done!</span>
        </div>
      )}
    </div>
  );
}
