"use client";

/**
 * Lesson player components — Section 6 of the spec.
 *
 * The lesson player is the highest-frequency screen.
 * Build it carefully: single scenario, full-width, minimal chrome.
 *
 * Key rules from the spec:
 * - Three content modes simultaneously available (full text, symbol-supported, audio)
 * - Large tappable answer cards, 2-4 options max
 * - Sequencing: tap-to-order as accessible default
 * - No red X / no jarring "wrong" — neutral encouraging state + auto hint after 2 attempts
 * - Completion triggers CelebrationOverlay (respects Calm Mode)
 */

import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { useAccessibilityStore, getReducedMotion } from "@/lib/accessibility-store";
import { useUserStore, type Achievement } from "@/lib/user-store";
import { Button, IconLabel, Card, Modal } from "@/components/core-ui";
import { cn } from "@/lib/utils";
import {
  X,
  Lightbulb,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Star,
  Sparkles,
  RotateCcw,
  Volume2,
  Type,
  Hash,
  HelpCircle,
  MessageCircle,
  ClipboardList,
  MapPin,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────────────────── */
/* Types — these will be replaced by the API types once wired in.            */
/* ────────────────────────────────────────────────────────────────────────── */

export type InteractionType = "multiple-choice" | "sequencing" | "scenario";

export interface LessonStep {
  id: string;
  type: InteractionType;
  prompt: string;
  promptAudio?: string;        // TTS narration text
  icon?: string;
  options?: ChoiceOption[];
  sequenceItems?: string[];
  correctAnswer?: string | number;  // option index (0-based) or sequence order
  explanation?: string;       // shown after correct answer
  hint?: string;              // offered after 2 incorrect attempts
  xpReward?: number;
}

export interface ChoiceOption {
  id: string;
  text: string;
  symbol?: string;            // simple symbol for AAC support
  icon?: string;              // lucide icon name
  isCorrect?: boolean;
}

export interface LessonContent {
  id: string;
  title: string;
  description: string;
  category: string;
  steps: LessonStep[];
  totalXp: number;
  skillPracticed: string;     // e.g. "asking for help"
}

/* ────────────────────────────────────────────────────────────────────────── */
/* LessonPlayer — main lesson screen.                                        */
/* ────────────────────────────────────────────────────────────────────────── */

interface LessonPlayerProps {
  lesson: LessonContent;
  onComplete: (xpEarned: number, gemsEarned: number, achievementsUnlocked: string[]) => void;
  onExit: () => void;
}

export function LessonPlayer({ lesson, onComplete, onExit }: LessonPlayerProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [sequenceOrder, setSequenceOrder] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [xpEarnedTotal, setXpEarnedTotal] = useState(0);
  const [gemsEarnedTotal, setGemsEarnedTotal] = useState(0);

  const prefs = useAccessibilityStore((s) => s.preferences);
  const addXP = useUserStore((s) => s.addXP);
  const addGems = useUserStore((s) => s.addGems);
  const adjustEnergy = useUserStore((s) => s.adjustEnergy);
  const unlockAchievement = useUserStore((s) => s.unlockAchievement);
  const gamification = useUserStore((s) => s.gamification);

  const reducedMotion = getReducedMotion(prefs);
  const currentStep = lesson.steps[currentStepIndex];
  const isLastStep = currentStepIndex === lesson.steps.length - 1;

  // Snapshot XP before per-step addXP so the completion screen can count up
  // from the total the student had when they started.
  const xpBeforeLesson = useRef({
    xp: gamification?.xp ?? 0,
    xpToNext: gamification?.xpToNext ?? 1,
    level: gamification?.level ?? 1,
  }).current;

  // Reset state when step changes
  React.useEffect(() => {
    setSelectedOption(null);
    setCorrect(null);
    setAttempts(0);
    setShowHint(false);
    setSequenceOrder([]);
  }, [currentStepIndex]);

  const handleSelectOption = useCallback(
    (optionId: string, isCorrect: boolean) => {
      setSelectedOption(optionId);
      setCorrect(isCorrect);
      setAttempts((a) => a + 1);

      if (isCorrect) {
        // Correct: XP reward, then advance after a brief pause
        const xpReward = currentStep.xpReward ?? 10;
        setXpEarnedTotal((x) => x + xpReward);
        setCompletedSteps((s) => new Set(s).add(currentStep.id));
        addXP(xpReward);
        adjustEnergy(-1);  // small energy cost for effort, not punishment

        // Auto-advance after brief celebration
        const timeout = setTimeout(() => {
          if (isLastStep) {
            // Lesson complete
            setShowCelebration(true);
          } else {
            setCurrentStepIndex((i) => i + 1);
          }
        }, reducedMotion ? 50 : 800);
        return () => clearTimeout(timeout);
      } else {
        // Incorrect: neutral encouraging state, auto-hint after 2 attempts
        if (attempts + 1 >= 2) {
          setShowHint(true);
        }
      }
    },
    [currentStep, attempts, isLastStep, reducedMotion, addXP, adjustEnergy]
  );

  const handleRevealCorrect = useCallback(() => {
    // "Let's try that again" — reveal which option was correct without penalty
    const correctOption = currentStep.options?.find((o) => o.isCorrect);
    if (correctOption) {
      setSelectedOption(correctOption.id);
      setCorrect(true);
      setShowHint(false);
    }
  }, [currentStep]);

  const handleSequenceSelect = useCallback((item: string) => {
    setSequenceOrder((prev) => {
      if (prev.includes(item)) {
        // Remove if already selected (toggle out)
        return prev.filter((i) => i !== item);
      }
      // Add to end
      return [...prev, item];
    });
  }, []);

  const handleSequenceSubmit = useCallback(() => {
    if (sequenceOrder.length !== currentStep.sequenceItems?.length) return;

    const expected = currentStep.correctAnswer;
    // correctAnswer for sequencing is a string like "1,2,3" or "item3,item1,item2"
    const isCorrect = sequenceOrder.join(",") === String(expected);

    if (isCorrect) {
      const xpReward = currentStep.xpReward ?? 10;
      setXpEarnedTotal((x) => x + xpReward);
      setCompletedSteps((s) => new Set(s).add(currentStep.id));
      addXP(xpReward);
      adjustEnergy(-1);

      const timeout = setTimeout(() => {
        if (isLastStep) {
          setShowCelebration(true);
        } else {
          setCurrentStepIndex((i) => i + 1);
        }
      }, reducedMotion ? 50 : 800);
      return () => clearTimeout(timeout);
    }
  }, [sequenceOrder, currentStep, isLastStep, reducedMotion, addXP, adjustEnergy]);

  const handleRestartStep = useCallback(() => {
    setSelectedOption(null);
    setCorrect(null);
    setAttempts(0);
    setShowHint(false);
    setSequenceOrder([]);
  }, []);

  // ── Celebration overlay ──
  if (showCelebration) {
    return (
      <LessonCompletionOverlay
        lessonTitle={lesson.title}
        skillPracticed={lesson.skillPracticed}
        xpEarned={xpEarnedTotal}
        xpBefore={xpBeforeLesson.xp}
        xpToNext={xpBeforeLesson.xpToNext}
        level={xpBeforeLesson.level}
        gemsEarned={gemsEarnedTotal}
        onContinue={onExit}
        reducedMotion={reducedMotion}
      />
    );
  }

  // ── Main lesson player ──
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Top chrome */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)]">
        <button
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-[16px] text-[var(--color-foreground-muted)] hover:bg-[var(--color-bg-muted)] transition-colors min-h-[44px] min-w-[44px]"
          onClick={onExit}
          aria-label="Exit lesson"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="hidden sm:inline">Exit</span>
        </button>

        {/* Progress dots */}
        <div className="flex items-center gap-1.5">
          {lesson.steps.map((step, i) => (
            <div
              key={step.id}
              className={cn(
                "rounded-full transition-all",
                i === currentStepIndex
                  ? "bg-[var(--color-accent)] w-3 h-3"
                  : completedSteps.has(step.id)
                  ? "bg-[var(--color-success)] w-2.5 h-2.5"
                  : "bg-[var(--color-bg-muted)] w-2.5 h-2.5"
              )}
              aria-label={`Step ${i + 1}: ${step.id}`}
              aria-current={i === currentStepIndex ? "step" : undefined}
            />
          ))}
        </div>

        <button
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-[16px] text-[var(--color-foreground-muted)] hover:bg-[var(--color-bg-muted)] transition-colors min-h-[44px] min-w-[44px]"
          aria-label="Hints"
        >
          <Lightbulb className="h-5 w-5" />
          {showHint && <span className="text-[13px] font-medium text-[var(--color-warning)]">Hint active</span>}
        </button>
      </div>

      {/* Scenario content — full-width, minimal chrome */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-10">
        <div className="max-w-3xl mx-auto">
          {/* Step counter */}
          <div className="text-[14px] text-[var(--color-foreground-muted)] mb-3">
            Step {currentStepIndex + 1} of {lesson.steps.length}
          </div>

          {/* Scenario card */}
          <Card className="border-[var(--color-border-strong)]">
            {/* Icon + prompt */}
            <div className="p-5 sm:p-6">
              {currentStep.icon && (
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-shrink-0 text-[var(--color-accent)]">
                    {(() => {
                      const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
                        star: Star,
                        question: HelpCircle,
                        chat: MessageCircle,
                        list: ClipboardList,
                        map: MapPin,
                        lightbulb: Lightbulb,
                        sparkles: Sparkles,
                      };
                      const Icon = iconMap[currentStep.icon] ?? Type;
                      return <Icon className="h-7 w-7" />;
                    })()}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-[22px] font-semibold text-[var(--color-foreground)] leading-snug">
                      {currentStep.prompt}
                    </h2>
                    {prefs.textToSpeech && currentStep.promptAudio && (
                      <div className="mt-2 flex items-center gap-2 text-[14px] text-[var(--color-foreground-muted)]">
                        <Volume2 className="h-4 w-4" />
                        <span>Narrating: {currentStep.promptAudio}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* AAC symbol support — show symbols above key words if enabled */}
              {prefs.aacMode !== "off" && (
                <div className="flex items-start gap-4 mb-4 p-3 rounded-lg bg-[var(--color-bg-muted)] border border-[var(--color-border)]">
                  <div className="flex-shrink-0 text-[var(--color-foreground-muted)]">
                    <Type className="h-5 w-5" />
                  </div>
                  <div className="flex-1 text-[15px] text-[var(--color-foreground-muted)] leading-relaxed">
                    {prefs.aacMode === "symbolsLarge" ? (
                      <span className="text-[18px]">
                        Showing symbols above key words —{" "}
                        {currentStep.prompt.split(" ").slice(0, 4).join(" ")}
                      </span>
                    ) : (
                      <span className="text-[15px]">
                        Symbol support active for: {currentStep.prompt.slice(0, 60)}...
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Content mode indicator */}
              <div className="flex items-center gap-2 mb-4 text-[14px] text-[var(--color-foreground-muted)]">
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-muted)] px-2 py-0.5">
                  <Volume2 className="h-3 w-3" />
                  Audio available
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-muted)] px-2 py-0.5">
                  <Type className="h-3 w-3" />
                  {prefs.aacMode !== "off" ? "Symbols on" : "Text only"}
                </span>
              </div>
            </div>

            {/* Answer area — depends on interaction type */}
            <div className="border-t border-[var(--color-border)]">
              {/* Multiple choice */}
              {currentStep.type === "multiple-choice" && (
                <div className="p-4 sm:p-5 space-y-3">
                  {currentStep.options?.map((option, index) => {
                    const isSelected = selectedOption === option.id;
                    const isCorrectOption = option.isCorrect;
                    let optionState: "default" | "selected" | "correct" | "incorrect" = "default";
                    if (correct !== null) {
                      if (isCorrectOption) optionState = "correct";
                      else if (isSelected && !isCorrectOption) optionState = "incorrect";
                      else optionState = "default";
                    } else if (isSelected) {
                      optionState = "selected";
                    }

                    const stateStyles = {
                      default: "border-[var(--color-border)]",
                      selected: "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]",
                      correct: "border-[var(--color-success)] bg-[var(--color-success-subtle)]",
                      incorrect: "border-[var(--color-energy)] bg-[var(--color-error-subtle)]",
                    };

                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={correct !== null}
                        className={cn(
                          "w-full flex items-center gap-4 rounded-xl border p-4 text-left transition-all min-h-[56px]",
                          stateStyles[optionState],
                          correct === null && "hover:border-[var(--color-border-strong)] hover:shadow-sm cursor-pointer active:shadow-md"
                        )}
                        onClick={() => correct === null && handleSelectOption(option.id, !!option.isCorrect)}
                        aria-label={`Option: ${option.text}`}
                      >
                        <div
                          className={cn(
                            "flex-shrink-0 rounded-full flex items-center justify-center w-[36px] h-[36px]",
                            correct === null && "bg-[var(--color-bg-muted)] text-[var(--color-foreground-muted)]",
                            optionState === "correct" && "bg-[var(--color-success)] text-white",
                            optionState === "incorrect" && "bg-[var(--color-energy)] text-white",
                            optionState === "selected" && "bg-[var(--color-accent)] text-white"
                          )}
                        >
                          {correct === null ? (
                            // Show option number/letter (A, B, C, D)
                            String.fromCharCode(65 + index)
                          ) : (
                            optionState === "correct" ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : (
                              optionState === "incorrect" ? (
                                <RotateCcw className="h-5 w-5" />
                              ) : (
                                <BadgeIcon icon={option.icon} />
                              )
                            )
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[18px] font-medium text-[var(--color-foreground)]">
                            {option.text}
                          </div>
                          {option.symbol && prefs.aacMode !== "off" && (
                            <div className="mt-1 text-[13px] text-[var(--color-foreground-muted)]">
                              {option.symbol}
                            </div>
                          )}
                        </div>
                        {correct !== null && optionState === "correct" && (
                          <Sparkles className="h-5 w-5 text-[var(--color-success)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Sequencing task (tap-to-order) */}
              {currentStep.type === "sequencing" && (
                <div className="p-4 sm:p-5">
                  <p className="text-[16px] text-[var(--color-foreground-muted)] mb-4 leading-relaxed">
                    Tap each step in the correct order.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {currentStep.sequenceItems?.map((item) => {
                      const isSelected = sequenceOrder.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          className={cn(
                            "rounded-xl border p-3 min-h-[44px] text-left transition-all flex-1 min-w-[120px]",
                            isSelected
                              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                              : "border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-foreground)] hover:border-[var(--color-border-strong)]"
                          )}
                          onClick={() => handleSequenceSelect(item)}
                          disabled={isSelected}
                          aria-pressed={isSelected}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "flex-shrink-0 rounded-full w-[24px] h-[24px] flex items-center justify-center text-[13px] font-bold",
                                isSelected
                                  ? "bg-[var(--color-accent)] text-white"
                                  : "bg-[var(--color-bg-muted)] text-[var(--color-foreground-muted)]"
                              )}
                            >
                              {isSelected
                                ? sequenceOrder.indexOf(item) + 1
                                : "..."}
                            </span>
                            <span className="text-[16px] font-medium">{item}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {sequenceOrder.length > 0 && (
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[14px] text-[var(--color-foreground-muted)]">
                        Your order:
                      </span>
                      {sequenceOrder.map((item, i) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent-subtle)] px-2 py-1 text-[14px] font-medium text-[var(--color-accent)]"
                        >
                          {i + 1}. {item}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Button
                      variant="secondary"
                      size="md"
                      disabled={sequenceOrder.length !== currentStep.sequenceItems?.length}
                      onClick={handleSequenceSubmit}
                    >
                      Submit order
                    </Button>
                    <Button variant="ghost" size="md" onClick={handleRestartStep}>
                      Reset
                    </Button>
                  </div>
                </div>
              )}

              {/* Hint panel */}
              {showHint && (
                <div className="mt-4 p-4 rounded-xl bg-[var(--color-warning-subtle)] border border-[var(--color-warning)]">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 text-[var(--color-warning)]">
                      <Lightbulb className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-[16px] text-[var(--color-foreground)] leading-relaxed">
                      <strong className="font-medium">Hint:</strong> {currentStep.hint}
                    </div>
                  </div>
                </div>
              )}

              {/* Incorrect state — neutral encouraging copy, never "Wrong!" */}
              {correct === false && currentStep.type === "multiple-choice" && (
                <div className="mt-4 p-4 rounded-xl bg-[var(--color-bg-muted)] border border-[var(--color-border)]">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 text-[var(--color-foreground-muted)]">
                      <RotateCcw className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-[16px] text-[var(--color-foreground-muted)] leading-relaxed">
                      Let's try that again — review the options and pick the one that makes the most sense.
                    </div>
                  </div>
                  <Button variant="secondary" size="md" className="mt-3" onClick={handleRevealCorrect}>
                    Show the best answer
                  </Button>
                </div>
              )}

              {/* Correct state — brief celebration before auto-advance */}
              {correct === true && currentStep.type === "multiple-choice" && (
                <div className="mt-4 p-4 rounded-xl bg-[var(--color-success-subtle)] border border-[var(--color-success)]">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 text-[var(--color-success)]">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-[16px] text-[var(--color-foreground)] leading-relaxed">
                      <strong className="font-medium">Nice work!</strong> {currentStep.explanation}
                    </div>
                  </div>
                  {currentStep.explanation && (
                    <div className="mt-2 text-[14px] text-[var(--color-foreground-muted)] leading-relaxed">
                      +{currentStep.xpReward ?? 10} XP earned
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* LessonCompletionOverlay — celebration on completion.                      */
/* ────────────────────────────────────────────────────────────────────────── */

function useCountUp(
  from: number,
  to: number,
  { delay = 0, duration = 1, reducedMotion = false }: { delay?: number; duration?: number; reducedMotion?: boolean },
) {
  const [value, setValue] = useState(reducedMotion ? to : from);

  useEffect(() => {
    if (reducedMotion || from === to) {
      setValue(to);
      return;
    }
    const controls = animate(from, to, {
      delay,
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [from, to, delay, duration, reducedMotion]);

  return value;
}

interface LessonCompletionOverlayProps {
  lessonTitle: string;
  skillPracticed: string;
  xpEarned: number;
  xpBefore: number;
  xpToNext: number;
  level: number;
  gemsEarned: number;
  onContinue: () => void;
  reducedMotion: boolean;
}

function LessonCompletionOverlay({
  lessonTitle,
  skillPracticed,
  xpEarned,
  xpBefore,
  xpToNext,
  level,
  gemsEarned,
  onContinue,
  reducedMotion,
}: LessonCompletionOverlayProps) {
  const xpAfter = xpBefore + xpEarned;
  const displayedXp = useCountUp(xpBefore, xpAfter, {
    delay: 0.45,
    duration: 1.15,
    reducedMotion,
  });
  const barPct = Math.min(100, Math.max(0, (displayedXp / Math.max(xpToNext, 1)) * 100));
  const leveledUp = xpAfter >= xpToNext;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-bg-muted)]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Lesson complete"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-6 shadow-xl sm:p-8">
        <div className="mb-5 flex justify-center">
          <motion.div
            className="rounded-full bg-[var(--color-accent)] p-4 text-white"
            initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
          >
            <Sparkles className="h-8 w-8" />
          </motion.div>
        </div>

        <h2 className="text-center text-[24px] font-bold text-balance text-[var(--color-foreground)]">
          Lesson complete!
        </h2>
        <p className="mt-2 text-center text-[16px] leading-relaxed text-[var(--color-foreground-muted)]">
          You practiced{" "}
          <strong className="font-semibold text-[var(--color-foreground)]">{skillPracticed}</strong>
        </p>
        <p className="mt-1 text-center text-[14px] text-[var(--color-foreground-muted)]">
          {lessonTitle}
        </p>

        <div
          className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-4"
          aria-live="polite"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[14px] font-medium text-[var(--color-foreground-muted)]">
              Level {leveledUp && displayedXp >= xpToNext ? level + 1 : level}
            </span>
            <motion.div
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-subtle)] px-3 py-1"
              initial={reducedMotion ? false : { opacity: 0, y: -12, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 380, damping: 20 }}
            >
              <Star className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
              <span className="text-[14px] font-semibold tabular-nums text-[var(--color-accent)]">
                +{xpEarned} XP
              </span>
            </motion.div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="text-[28px] font-bold leading-none tabular-nums text-[var(--color-foreground)]">
              {displayedXp.toLocaleString()}
              <span className="ml-1.5 text-[14px] font-medium text-[var(--color-foreground-muted)]">
                XP
              </span>
            </div>
            {gemsEarned > 0 ? (
              <span className="text-[14px] font-semibold tabular-nums text-[var(--color-gem)]">
                +{gemsEarned} gems
              </span>
            ) : null}
          </div>

          <div
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--color-bg-elevated)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={xpToNext}
            aria-valuenow={displayedXp}
            aria-label={`XP progress: ${displayedXp.toLocaleString()} of ${xpToNext.toLocaleString()}`}
          >
            <div
              className="h-full rounded-full bg-[var(--color-accent)]"
              style={{
                width: `${barPct}%`,
                transition: reducedMotion ? "none" : "width 80ms linear",
              }}
            />
          </div>
          <div className="mt-1.5 text-right text-[13px] tabular-nums text-[var(--color-foreground-muted)]">
            {displayedXp.toLocaleString()} / {xpToNext.toLocaleString()}
          </div>
        </div>

        <p className="sr-only">
          {xpEarned} XP added. Total {xpAfter.toLocaleString()} XP.
        </p>

        <Button variant="primary" size="lg" fullWidth className="mt-8" onClick={onContinue}>
          Continue
        </Button>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* BadgeIcon — small icon for answer option badges.                          */
/* ────────────────────────────────────────────────────────────────────────── */

function BadgeIcon({ icon }: { icon?: string }) {
  if (!icon) return null;
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    chat: MessageCircle,
    star: Star,
    help: HelpCircle,
    check: CheckCircle2,
    lightbulb: Lightbulb,
  };
  const Icon = iconMap[icon] ?? Type;
  return <Icon className="h-4 w-4" />;
}
