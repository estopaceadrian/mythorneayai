"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  BookmarkPlus,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  FileText,
  Files,
  Flag,
  Globe,
  Lock,
  Menu,
  Pause,
  Paperclip,
  Play,
  RotateCcw,
  SquarePen,
  StickyNote,
  Target,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  X,
} from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Button } from "@/components/core-ui";
import {
  flattenCourseItems,
  type FlatCourseItem,
} from "@/lib/course-outlines";
import {
  formatClock,
  getLectureContent,
  transcriptAsText,
  type LectureContent,
} from "@/lib/lecture-content";
import { getQuizAssignment } from "@/lib/quiz-content";
import { cn } from "@/lib/utils";
import type { CourseUnitDto, ModuleDto } from "@/types/api";

type ToolPanel = "transcript" | "notes" | "files" | null;

function kindLabel(kind: FlatCourseItem["kind"], minutes: number, grade?: string) {
  if (kind === "quiz") return `Graded Assignment • Grade: ${grade ?? "--"}`;
  if (kind === "practice") return `Practice Assignment • ${minutes} min`;
  if (kind === "reading") return `Reading • ${minutes} min`;
  if (kind === "lab") return `Lab • ${minutes} min`;
  return `Video • ${minutes} min`;
}

function noteKey(itemId: string) {
  return `jobready-lecture-notes:${itemId}`;
}

export function LecturePlayer({
  course,
  itemId,
  onSelectItem,
  onStartPractice,
  onNext,
}: {
  course: ModuleDto;
  itemId: string;
  onSelectItem: (id: string) => void;
  onStartPractice: (lessonId: string) => void;
  onNext: () => void;
}) {
  const units = course.units ?? [];
  const items = useMemo(() => flattenCourseItems(units), [units]);
  const item = items.find((entry) => entry.id === itemId) ?? items[0];
  const content = useMemo(
    () => (item ? getLectureContent(course.id, item) : null),
    [course.id, item],
  );
  const [goalsOpen, setGoalsOpen] = useState(true);
  const [quizView, setQuizView] = useState<"overview" | "feedback">("overview");
  const [tool, setTool] = useState<ToolPanel>(item?.kind === "video" ? null : null);
  const [time, setTime] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [notes, setNotes] = useState("");
  const [liked, setLiked] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    setPlaying(false);
    setTime(1);
    setTool(null);
    setQuizView("overview");
    try {
      setNotes(localStorage.getItem(noteKey(itemId)) ?? "");
    } catch {
      setNotes("");
    }
  }, [itemId]);

  useEffect(() => {
    if (!playing || !content) return;
    const id = window.setInterval(() => {
      setTime((prev) => {
        const next = prev + speed;
        if (next >= content.durationSec) {
          setPlaying(false);
          return content.durationSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, speed, content]);

  const saveNotes = useCallback((value: string) => {
    setNotes(value);
    try {
      localStorage.setItem(noteKey(itemId), value);
    } catch {
      /* ignore */
    }
  }, [itemId]);

  if (!item || !content) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center p-6 text-[var(--color-foreground-muted)]">
        Item not found.
      </div>
    );
  }

  const showTools = content.kind !== "practice" && content.kind !== "quiz";
  const completedCount = items.filter((entry) => entry.status === "complete").length;
  const itemsGoal = Math.min(3, completedCount);
  const practiceDone = items.some((entry) => entry.kind === "practice" && entry.status === "complete");
  const goalsDone = (itemsGoal >= 3 ? 1 : 0) + (practiceDone ? 1 : 0);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[var(--color-bg)]">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <LectureSidebar
          course={course}
          units={units}
          itemId={item.id}
          goalsOpen={goalsOpen}
          itemsGoal={itemsGoal}
          practiceDone={practiceDone}
          goalsDone={goalsDone}
          onToggleGoals={() => setGoalsOpen((v) => !v)}
          onSelectItem={onSelectItem}
        />

        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col">
            <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8">
              {content.kind === "video" ? (
                <VideoStage
                  content={content}
                  time={time}
                  playing={playing}
                  speed={speed}
                  liked={liked}
                  onSeek={setTime}
                  onTogglePlay={() => setPlaying((v) => !v)}
                  onCycleSpeed={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
                  onLike={(v) => setLiked((prev) => (prev === v ? null : v))}
                  onSaveNote={() => {
                    const line = [...content.transcript].reverse().find((row) => row.startSec <= time);
                    const stamp = formatClock(time);
                    const bit = line ? `${stamp} — ${line.text}` : `${stamp} — ${content.title}`;
                    saveNotes(notes ? `${notes.trim()}\n${bit}` : bit);
                    setTool("notes");
                  }}
                />
              ) : null}
              {content.kind === "reading" || content.kind === "lab" ? (
                <ReadingStage
                  content={content}
                  time={time}
                  playing={playing}
                  speed={speed}
                  onSeek={setTime}
                  onTogglePlay={() => setPlaying((v) => !v)}
                  onCycleSpeed={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
                />
              ) : null}
              {content.kind === "practice" ? (
                <PracticeStage
                  content={content}
                  item={item}
                  onStart={() => {
                    if (item.lessonId) onStartPractice(item.lessonId);
                  }}
                />
              ) : null}
              {content.kind === "quiz" ? (
                <QuizStage
                  content={content}
                  item={item}
                  view={quizView}
                  onView={setQuizView}
                  onStart={() => {
                    if (item.lessonId) onStartPractice(item.lessonId);
                  }}
                  onNext={onNext}
                />
              ) : null}
            </main>

            {content.kind !== "quiz" || quizView !== "feedback" ? (
            <div className="flex shrink-0 items-center justify-end border-t border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3">
              <Button variant="primary" size="sm" onClick={onNext}>
                Go to next item
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            ) : null}
          </div>

          {showTools ? (
            <LectureTools
              tool={tool}
              content={content}
              time={time}
              notes={notes}
              onTool={(next) => setTool(next)}
              onNotes={saveNotes}
              onSeek={(sec) => {
                setTime(sec);
                setPlaying(true);
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function LectureSidebar({
  course,
  units,
  itemId,
  goalsOpen,
  itemsGoal,
  practiceDone,
  goalsDone,
  onToggleGoals,
  onSelectItem,
}: {
  course: ModuleDto;
  units: CourseUnitDto[];
  itemId: string;
  goalsOpen: boolean;
  itemsGoal: number;
  practiceDone: boolean;
  goalsDone: number;
  onToggleGoals: () => void;
  onSelectItem: (id: string) => void;
}) {
  const currentUnitId =
    units.find((unit) =>
      unit.sections.some((section) => section.items.some((entry) => entry.id === itemId)),
    )?.id ?? units[0]?.id;
  const [expanded, setExpanded] = useState(true);
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(units.map((unit) => [unit.id, unit.id === currentUnitId])),
  );
  const goalsSummary = `${goalsDone} of 3 goals complete`;

  useEffect(() => {
    if (!currentUnitId) return;
    setOpenModules((prev) => ({ ...prev, [currentUnitId]: true }));
  }, [currentUnitId]);

  const toggleModule = (id: string) => {
    setOpenModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!expanded) {
    return (
      <aside className="flex h-full w-16 shrink-0 flex-col items-center border-r border-[var(--color-border)] bg-[var(--color-bg-elevated)] pt-3">
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--color-foreground)] hover:bg-[var(--color-bg-muted)]"
          aria-label="Open course list"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Tooltip.Provider delayDuration={200}>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button
                type="button"
                onClick={() => {
                  setExpanded(true);
                  if (!goalsOpen) onToggleGoals();
                }}
                className="mt-3 flex w-12 flex-col items-center gap-1 rounded-2xl bg-[var(--color-bg-muted)] px-1 py-3"
                aria-label={goalsSummary}
              >
                <Flag className="h-5 w-5 fill-[#e85d8c] text-[#e85d8c]" />
                <span className="text-[13px] font-semibold text-[var(--color-foreground)]">
                  {goalsDone}/3
                </span>
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="right"
                sideOffset={8}
                className="z-50 rounded-lg bg-[#0D1B3E] px-3 py-2 text-[13px] font-medium text-white shadow-md"
              >
                {goalsSummary}
                <Tooltip.Arrow className="fill-[#0D1B3E]" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-[min(100%,22rem)] shrink-0 flex-col border-r border-[var(--color-border)] bg-white shadow-[4px_0_24px_rgba(0,0,0,0.06)]">
      <div className="shrink-0 bg-white">
        <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-4">
          <h1 className="min-w-0 pt-1 text-[17px] font-bold leading-snug text-[var(--color-foreground)]">
            <Link href={`/learning/${course.id}`} className="hover:underline">
              {course.title}
            </Link>
          </h1>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--color-foreground)] hover:bg-[var(--color-bg-muted)]"
            aria-label="Collapse course list"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="h-px bg-[var(--color-border)]" />

        <div className="px-4 py-4">
          <div className="overflow-hidden rounded-xl border border-[#c5d4e8] bg-white">
            <button
              type="button"
              onClick={onToggleGoals}
              className="relative flex min-h-[52px] w-full items-center gap-2 bg-[#eef4fb] px-4 py-3 text-left"
              aria-expanded={goalsOpen}
            >
              <span className="relative z-10 min-w-0 flex-1 text-[16px] font-bold text-[var(--color-foreground)]">
                Today&apos;s goals
              </span>
              <span className="relative z-10 h-11 w-12 shrink-0" aria-hidden="true">
                <span className="absolute bottom-0 left-1/2 h-[18px] w-9 -translate-x-1/2 rounded-full bg-[#d7e8fb]" />
                <span className="absolute bottom-1 left-1/2 h-3 w-6 -translate-x-1/2 rounded-full bg-[#c5dcf7]" />
                <Flag className="absolute right-1.5 top-0 h-4 w-4 text-[#7b8ea3]" />
              </span>
              {goalsOpen ? (
                <ChevronUp className="relative z-10 h-4 w-4 shrink-0 text-[var(--color-foreground)]" />
              ) : (
                <ChevronDown className="relative z-10 h-4 w-4 shrink-0 text-[var(--color-foreground)]" />
              )}
            </button>
            {goalsOpen ? (
              <ul className="space-y-3 px-4 py-3">
                <GoalRow
                  done={itemsGoal >= 3}
                  label={`Complete any 3 learning items · ${itemsGoal}/3`}
                  detail={
                    itemsGoal >= 3
                      ? `Complete any 3 learning items, Complete, ${itemsGoal} out of 3 learning items completed`
                      : itemsGoal === 0
                        ? "Complete any 3 learning items, Not started, 0 out of 3 learning items completed"
                        : `Complete any 3 learning items, In progress, ${itemsGoal} out of 3 learning items completed`
                  }
                />
                <GoalRow
                  done={practiceDone}
                  label="Complete a practice item"
                  detail={
                    practiceDone
                      ? "Complete a practice item, Complete"
                      : "Complete a practice item, Not started"
                  }
                />
                <GoalRow
                  done={false}
                  label="Score 80% on an assignment"
                  detail="Score 80% on an assignment, Not started"
                />
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto border-t border-[var(--color-border)]" aria-label="Course modules">
        {units.map((unit) => {
          const open = Boolean(openModules[unit.id]);
          return (
            <div key={unit.id} className="border-b border-[var(--color-border)]">
              <button
                type="button"
                onClick={() => toggleModule(unit.id)}
                className="flex min-h-[64px] w-full items-start justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--color-bg-muted)]"
                aria-expanded={open}
              >
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-[var(--color-foreground-muted)]">
                    Module {unit.number}
                  </span>
                  <span className="mt-0.5 block text-[16px] font-bold leading-snug text-[var(--color-foreground)]">
                    {unit.title}
                  </span>
                </span>
                {open ? (
                  <ChevronUp className="mt-1 h-5 w-5 shrink-0 text-[var(--color-foreground-muted)]" />
                ) : (
                  <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-[var(--color-foreground-muted)]" />
                )}
              </button>
              {open ? (
                <div className="pb-2">
                  {unit.sections.map((section, sectionIndex) => (
                    <div key={section.id}>
                      {sectionIndex > 0 ? (
                        <div className="mx-4 my-2 h-px bg-[var(--color-border)]" />
                      ) : null}
                      <div className="px-4 pb-1 pt-2 text-[15px] font-bold text-[#1f3a5f]">
                        {section.title}
                      </div>
                      {section.items.map((entry) => {
                        const active = entry.id === itemId;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => onSelectItem(entry.id)}
                            className={cn(
                              "flex w-full items-start gap-3 px-4 py-3 text-left",
                              active && "bg-[#eef4fb]",
                              !active && "hover:bg-[var(--color-bg-muted)]",
                            )}
                          >
                            <span className="mt-0.5 shrink-0">
                              {entry.status === "complete" && entry.kind !== "quiz" ? (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1a7f37] text-white">
                                  <Check className="h-3 w-3" strokeWidth={3} />
                                </span>
                              ) : entry.kind === "quiz" ? (
                                <Lock className="h-5 w-5 text-[var(--color-foreground-muted)]" />
                              ) : (
                                <span
                                  className={cn(
                                    "block h-5 w-5 rounded-full border-2",
                                    active
                                      ? "border-[var(--color-accent)] bg-[var(--color-accent)]"
                                      : "border-[#c5c5c5]",
                                  )}
                                />
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[15px] font-semibold leading-snug text-[var(--color-foreground)]">
                                {entry.title}
                              </span>
                              <span className="mt-0.5 block text-[13px] text-[var(--color-foreground-muted)]">
                                {kindLabel(entry.kind, entry.minutes, entry.grade)}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
function GoalRow({
  done,
  label,
  detail,
}: {
  done: boolean;
  label: string;
  detail: string;
}) {
  return (
    <li>
      <div className="flex items-start gap-3" aria-label={detail}>
        <span
          className={cn(
            "mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px]",
            done
              ? "border-[var(--color-success)] bg-[var(--color-success)] text-white"
              : "border-[#c8c8c8] bg-white",
          )}
          aria-hidden="true"
        >
          {done ? <Check className="h-3 w-3" /> : null}
        </span>
        <span
          className={cn(
            "text-[14px] leading-snug text-[var(--color-foreground)]",
            done && "text-[var(--color-foreground-muted)]",
          )}
        >
          {label}
        </span>
      </div>
    </li>
  );
}

function MediaBar({
  time,
  duration,
  playing,
  speed,
  onSeek,
  onTogglePlay,
  onCycleSpeed,
}: {
  time: number;
  duration: number;
  playing: boolean;
  speed: number;
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onCycleSpeed: () => void;
}) {
  const pct = duration > 0 ? (time / duration) * 100 : 0;
  return (
    <div className="flex items-center gap-2 rounded-lg bg-[#1f1f1f] px-3 py-2 text-white">
      <button
        type="button"
        onClick={onTogglePlay}
        className="flex h-11 w-11 items-center justify-center"
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </button>
      <span className="w-16 shrink-0 text-[12px] tabular-nums text-white/80">
        {formatClock(time)} / {formatClock(duration)}
      </span>
      <input
        type="range"
        min={0}
        max={duration}
        value={time}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="h-2 min-h-[44px] flex-1 accent-[var(--color-accent)]"
        aria-label="Playback position"
      />
      <button
        type="button"
        onClick={onCycleSpeed}
        className="min-h-[44px] px-2 text-[13px] font-semibold"
        aria-label={`Playback speed ${speed} times`}
      >
        {speed}x
      </button>
      <Volume2 className="h-4 w-4 text-white/70" aria-hidden="true" />
    </div>
  );
}

function VideoStage({
  content,
  time,
  playing,
  speed,
  liked,
  onSeek,
  onTogglePlay,
  onCycleSpeed,
  onLike,
  onSaveNote,
}: {
  content: LectureContent;
  time: number;
  playing: boolean;
  speed: number;
  liked: "up" | "down" | null;
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onCycleSpeed: () => void;
  onLike: (v: "up" | "down") => void;
  onSaveNote: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="overflow-hidden rounded-xl bg-[#111]">
        <button
          type="button"
          onClick={onTogglePlay}
          className="relative flex aspect-video w-full items-center justify-center"
          aria-label={playing ? "Pause video" : "Play video"}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#3d4a3c] via-[#2a3344] to-[#1a1a1a]" />
          <div className="relative z-10 max-w-sm px-6 text-center text-white">
            <p className="text-[13px] font-medium uppercase tracking-wide text-white/70">
              {content.instructor}
            </p>
            <p className="mt-2 text-[22px] font-semibold leading-snug">{content.title}</p>
            {!playing ? (
              <span className="mt-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-[var(--color-accent)]">
                <Play className="ml-1 h-7 w-7" />
              </span>
            ) : (
              <p className="mt-6 text-[14px] text-white/80">Playing · captions in Transcript</p>
            )}
          </div>
        </button>
        <MediaBar
          time={time}
          duration={content.durationSec}
          playing={playing}
          speed={speed}
          onSeek={onSeek}
          onTogglePlay={onTogglePlay}
          onCycleSpeed={onCycleSpeed}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-[22px] font-semibold text-[var(--color-foreground)]">{content.title}</h2>
        <button
          type="button"
          onClick={onSaveNote}
          className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[var(--color-accent)] hover:underline"
        >
          <BookmarkPlus className="h-4 w-4" />
          Save note
        </button>
      </div>
      <div className="mt-2 flex gap-1">
        <button
          type="button"
          onClick={() => onLike("up")}
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-lg",
            liked === "up" ? "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]" : "text-[var(--color-foreground-muted)]",
          )}
          aria-label="This helped"
          aria-pressed={liked === "up"}
        >
          <ThumbsUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onLike("down")}
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-lg",
            liked === "down" ? "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]" : "text-[var(--color-foreground-muted)]",
          )}
          aria-label="This did not help"
          aria-pressed={liked === "down"}
        >
          <ThumbsDown className="h-4 w-4" />
        </button>
        <span className="flex h-11 w-11 items-center justify-center text-[var(--color-foreground-muted)]" title="Report">
          <Flag className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

function ReadingStage({
  content,
  time,
  playing,
  speed,
  onSeek,
  onTogglePlay,
  onCycleSpeed,
}: {
  content: LectureContent;
  time: number;
  playing: boolean;
  speed: number;
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onCycleSpeed: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <p className="text-[13px] font-semibold uppercase tracking-wide text-[var(--color-foreground-muted)]">
        Optional reading
      </p>
      <h2 className="mt-1 text-[26px] font-semibold leading-tight text-[var(--color-foreground)]">
        {content.title}
      </h2>
      <div className="mt-4">
        <MediaBar
          time={time}
          duration={Math.min(content.durationSec, 180)}
          playing={playing}
          speed={speed}
          onSeek={onSeek}
          onTogglePlay={onTogglePlay}
          onCycleSpeed={onCycleSpeed}
        />
      </div>
      <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[var(--color-foreground)]">
        {content.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {content.attachment ? (
        <div className="mt-6">
          <p className="text-[15px] font-semibold text-[var(--color-foreground)]">Preparation</p>
          <p className="mt-1 text-[15px] text-[var(--color-foreground-muted)]">
            Download the card if you want it beside you while you read.
          </p>
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-4 py-3">
            <Paperclip className="h-5 w-5 text-[var(--color-foreground-muted)]" />
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium">{content.attachment.name}</div>
              <div className="text-[13px] text-[var(--color-foreground-muted)]">
                {content.attachment.type} file
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {content.steps.length > 0 ? (
        <ol className="mt-8 space-y-6">
          {content.steps.map((step) => (
            <li key={step.title}>
              <h3 className="text-[18px] font-semibold text-[var(--color-foreground)]">{step.title}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-[var(--color-foreground)]">{step.body}</p>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

function PracticeStage({
  content,
  item,
  onStart,
}: {
  content: LectureContent;
  item: FlatCourseItem;
  onStart: () => void;
}) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div>
        <div className="overflow-hidden rounded-2xl bg-[var(--color-accent-subtle)] px-6 py-8 sm:px-8">
          <p className="text-[14px] font-semibold text-[var(--color-accent)]">
            {content.kind === "quiz" ? "Graded Assignment" : "Practice Assignment"}
          </p>
          <h2 className="mt-2 max-w-lg text-[28px] font-semibold leading-tight text-[var(--color-foreground)]">
            {content.title}
          </h2>
          <Button
            variant="primary"
            size="sm"
            className="mt-6"
            onClick={onStart}
            disabled={!item.lessonId}
          >
            {content.kind === "quiz" ? "Start challenge" : "Start assignment"}
          </Button>
          {!item.lessonId ? (
            <p className="mt-3 text-[14px] text-[var(--color-foreground-muted)]">
              This practice opens after the items before it.
            </p>
          ) : null}
        </div>
        <p className="mt-5 text-[16px] leading-relaxed text-[var(--color-foreground)]">
          {content.practiceNote} {content.summary}
        </p>
        <p className="mt-4 inline-flex items-center gap-2 text-[14px] text-[var(--color-foreground-muted)]">
          <Flag className="h-4 w-4" />
          Report an issue
        </p>
      </div>
      <aside className="h-fit rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4">
        <h3 className="text-[15px] font-semibold text-[var(--color-foreground)]">What to expect</h3>
        <div className="mt-4 flex gap-3">
          <Calendar className="h-5 w-5 shrink-0 text-[var(--color-foreground-muted)]" />
          <div>
            <div className="text-[13px] text-[var(--color-foreground-muted)]">Due</div>
            <div className="text-[15px] text-[var(--color-foreground)]">No due date</div>
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <RotateCcw className="h-5 w-5 shrink-0 text-[var(--color-foreground-muted)]" />
          <div>
            <div className="text-[13px] text-[var(--color-foreground-muted)]">Attempts</div>
            <div className="text-[15px] text-[var(--color-foreground)]">Unlimited attempts</div>
          </div>
        </div>
        <p className="mt-4 text-[15px] text-[var(--color-foreground)]">
          About {content.practiceXp} XP if you finish
        </p>
      </aside>
    </div>
  );
}

function QuizStage({
  content,
  item,
  view,
  onView,
  onStart,
  onNext,
}: {
  content: LectureContent;
  item: FlatCourseItem;
  view: "overview" | "feedback";
  onView: (view: "overview" | "feedback") => void;
  onStart: () => void;
  onNext: () => void;
}) {
  const quiz = getQuizAssignment(item.id, content.title);
  const passed = item.status === "complete";

  if (view === "feedback") {
    return <QuizFeedback quiz={quiz} onBack={() => onView("overview")} onNext={onNext} />;
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div>
        <div className="overflow-hidden rounded-2xl bg-[var(--color-accent-subtle)]">
          <div className="flex flex-col gap-6 px-6 py-8 sm:flex-row sm:items-start sm:justify-between sm:px-8">
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-[var(--color-accent)]">Graded Assignment</p>
              <h2 className="mt-2 max-w-lg text-[28px] font-semibold leading-tight text-[var(--color-foreground)]">
                {content.title}
              </h2>
              {!passed ? (
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-6"
                  onClick={onStart}
                  disabled={!item.lessonId && item.status === "upcoming"}
                >
                  Start challenge
                </Button>
              ) : null}
              <p className="mt-4 max-w-md text-[13px] leading-relaxed text-[var(--color-foreground-muted)]">
                This challenge checks the module. Do your own work. You can review a missed question after you submit.
              </p>
            </div>
            <QuizHeroArt />
          </div>
          {passed ? (
            <div className="flex flex-col gap-3 bg-[var(--color-success-subtle)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <div>
                <p className="text-[16px] font-medium text-[var(--color-foreground)]">
                  You passed! To pass you need a grade of at least {quiz.passPercent}%.
                </p>
                <p className="mt-2 text-[40px] font-bold leading-none text-[var(--color-success)]">100%</p>
              </div>
              <div className="shrink-0">
                <Button variant="secondary" size="sm" onClick={() => onView("feedback")}>
                  View feedback
                </Button>
                <p className="mt-2 text-[13px] text-[var(--color-foreground-muted)]">{quiz.submittedLabel}</p>
              </div>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-[14px] text-[var(--color-foreground-muted)] hover:underline"
        >
          <Flag className="h-4 w-4" />
          Report an issue
        </button>
      </div>
      <aside className="h-fit rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4">
        <h3 className="text-[15px] font-semibold text-[var(--color-foreground)]">What to expect</h3>
        <div className="mt-4 flex gap-3">
          <Calendar className="h-5 w-5 shrink-0 text-[var(--color-foreground-muted)]" />
          <div>
            <div className="text-[13px] text-[var(--color-foreground-muted)]">Due</div>
            <div className="text-[15px] text-[var(--color-foreground)]">{quiz.dueLabel}</div>
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <Target className="h-5 w-5 shrink-0 text-[var(--color-foreground-muted)]" />
          <div>
            <div className="text-[13px] text-[var(--color-foreground-muted)]">Attempts</div>
            <div className="text-[15px] text-[var(--color-foreground)]">{quiz.attempts}</div>
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <Clock className="h-5 w-5 shrink-0 text-[var(--color-foreground-muted)]" />
          <div>
            <div className="text-[13px] text-[var(--color-foreground-muted)]">Time limit</div>
            <div className="text-[15px] text-[var(--color-foreground)]">{quiz.timeLimit}</div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function QuizHeroArt() {
  return (
    <svg viewBox="0 0 160 110" className="mx-auto h-[96px] w-[140px] shrink-0 sm:mx-0" aria-hidden="true">
      <rect x="28" y="58" width="104" height="28" rx="6" fill="var(--color-accent)" opacity="0.2" />
      <rect x="48" y="22" width="28" height="52" rx="3" fill="var(--color-accent)" transform="rotate(-12 62 48)" />
      <rect x="72" y="18" width="30" height="56" rx="3" fill="#1a3d7c" />
      <rect x="90" y="26" width="26" height="50" rx="3" fill="var(--color-accent)" transform="rotate(10 103 51)" />
      <circle cx="132" cy="24" r="8" fill="var(--color-success-subtle)" />
    </svg>
  );
}

function QuizFeedback({
  quiz,
  onBack,
  onNext,
}: {
  quiz: ReturnType<typeof getQuizAssignment>;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[var(--color-accent)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[28px] font-semibold text-[var(--color-foreground)]">{quiz.title}</h2>
          <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">
            Graded Assignment • {quiz.minutes} min
          </p>
        </div>
        <p className="inline-flex items-center gap-2 text-[14px] text-[var(--color-foreground-muted)]">
          <Globe className="h-4 w-4" />
          Due {quiz.dueLabel}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-4 rounded-xl bg-[var(--color-success-subtle)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[22px] font-semibold text-[var(--color-success)]">
            Your grade: <span className="text-[28px]">100%</span>
          </p>
          <p className="mt-1 text-[14px] text-[var(--color-foreground)]">
            Your latest: 100% • Your highest: 100% • To pass you need at least {quiz.passPercent}%. We keep your
            highest score.
          </p>
        </div>
        <Button variant="primary" size="sm" className="shrink-0" onClick={onNext}>
          Next item
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <ol className="mt-8 space-y-10">
        {quiz.questions.map((question, index) => (
          <li key={question.id}>
            <div className="flex items-start justify-between gap-4">
              <p className="text-[17px] font-semibold leading-snug text-[var(--color-foreground)]">
                <span className="mr-2">{index + 1}.</span>
                {question.prompt}
              </p>
              <span className="shrink-0 text-[14px] text-[var(--color-foreground-muted)]">
                {question.points} / {question.points} point
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {question.options.map((option) => {
                const selected = question.selectedIds.includes(option.id);
                return (
                  <li key={option.id}>
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center",
                          question.type === "multi" ? "rounded-[4px] border-2" : "rounded-full border-2",
                          selected
                            ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                            : "border-[#c5c5c5] bg-white",
                        )}
                        aria-hidden="true"
                      >
                        {selected && question.type === "multi" ? (
                          <Check className="h-3 w-3" strokeWidth={3} />
                        ) : selected ? (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        ) : null}
                      </span>
                      <span className="text-[16px] leading-relaxed text-[var(--color-foreground)]">
                        {option.text}
                      </span>
                    </div>
                    {question.type === "multi" && selected && option.correct ? (
                      <NiceWork />
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {question.type === "single" ? <NiceWork /> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

function NiceWork() {
  return (
    <div className="mt-2 ml-8 flex items-center gap-2 rounded-lg bg-[var(--color-success-subtle)] px-3 py-2 text-[15px] font-medium text-[var(--color-success)]">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-success)] text-white">
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
      Nice work
    </div>
  );
}

const LECTURE_TOOLS = [
  { id: "transcript", label: "Transcript", icon: FileText },
  { id: "notes", label: "Notes", icon: SquarePen },
  { id: "files", label: "Files", icon: Files },
] as const;

function LectureTools({
  tool,
  content,
  time,
  notes,
  onTool,
  onNotes,
  onSeek,
}: {
  tool: ToolPanel;
  content: LectureContent;
  time: number;
  notes: string;
  onTool: (tool: ToolPanel) => void;
  onNotes: (value: string) => void;
  onSeek: (sec: number) => void;
}) {
  return (
    <div className="flex min-h-0 shrink-0">
      {tool ? (
        <ToolPanel
          tool={tool}
          content={content}
          time={time}
          notes={notes}
          onNotes={onNotes}
          onSeek={onSeek}
          onClose={() => onTool(null)}
        />
      ) : null}

      <nav
        className="flex h-full w-[5.75rem] shrink-0 flex-col items-center gap-1 border-l border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-1.5 pt-3"
        aria-label="Lecture tools"
        role="tablist"
      >
        {LECTURE_TOOLS.map((item) => {
          const active = tool === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              onClick={() => onTool(active ? null : item.id)}
              className={cn(
                "flex w-full flex-col items-center gap-1.5 rounded-2xl px-1 py-3",
                active
                  ? "bg-[var(--color-accent-subtle)] font-bold text-[var(--color-foreground)]"
                  : "font-normal text-[var(--color-foreground-muted)] hover:bg-[var(--color-bg-muted)]",
              )}
              aria-selected={active}
              aria-label={item.label}
            >
              <Icon className="h-6 w-6" strokeWidth={active ? 2.25 : 1.75} />
              <span className="text-[12px] leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function ToolPanel({
  tool,
  content,
  time,
  notes,
  onNotes,
  onSeek,
  onClose,
}: {
  tool: ToolPanel;
  content: LectureContent;
  time: number;
  notes: string;
  onNotes: (value: string) => void;
  onSeek: (sec: number) => void;
  onClose: () => void;
}) {
  const lines =
    content.transcript.length > 0
      ? content.transcript
      : content.paragraphs.map((text, i) => ({ startSec: i * 12, text }));
  const activeLine = [...lines].reverse().find((line) => line.startSec <= time);

  const downloadTranscript = () => {
    const blob = new Blob([transcriptAsText(content)], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${content.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const title = tool === "transcript" ? "Transcript" : tool === "notes" ? "Notes" : "Files";

  return (
    <aside className="flex h-full w-[min(100vw-5.75rem,20rem)] shrink-0 flex-col border-l border-[var(--color-border)] bg-[var(--color-bg-muted)]">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold text-[var(--color-foreground)]">{title}</h2>
          {tool === "transcript" ? (
            <p className="text-[12px] text-[var(--color-foreground-muted)]">Language: English</p>
          ) : null}
          {tool === "notes" ? (
            <p className="text-[12px] text-[var(--color-foreground-muted)]">Saved on this device</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--color-bg-muted)]"
          aria-label={`Close ${title}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <div className="h-full overflow-y-auto p-3">
          {tool === "transcript" ? (
            lines.length === 0 ? (
              <p className="p-3 text-[14px] text-[var(--color-foreground-muted)]">
                No transcript for this item.
              </p>
            ) : (
              <ul className="space-y-1 pb-12">
                {lines.map((line) => {
                  const active = activeLine?.startSec === line.startSec;
                  return (
                    <li key={`${line.startSec}-${line.text.slice(0, 12)}`}>
                      <button
                        type="button"
                        onClick={() => onSeek(line.startSec)}
                        className={cn(
                          "w-full rounded-lg px-3 py-2.5 text-left text-[14px] leading-relaxed",
                          active
                            ? "bg-[var(--color-accent-subtle)] font-medium text-[var(--color-foreground)]"
                            : "text-[var(--color-foreground)] hover:bg-[var(--color-bg-elevated)]",
                        )}
                      >
                        <span className="mr-2 inline-block min-w-[2.25rem] text-[12px] font-semibold text-[var(--color-accent)]">
                          {formatClock(line.startSec)}
                        </span>
                        {line.text}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )
          ) : null}

          {tool === "notes" ? (
            notes.trim() ? (
              <textarea
                value={notes}
                onChange={(e) => onNotes(e.target.value)}
                className="min-h-[240px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-3 text-[15px] leading-relaxed"
                aria-label="Your notes"
              />
            ) : (
              <div className="px-2 py-8 text-center">
                <StickyNote className="mx-auto h-10 w-10 text-[var(--color-foreground-subtle)]" />
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
                  To save notes, use Save note under the video, or type here.
                </p>
                <textarea
                  value={notes}
                  onChange={(e) => onNotes(e.target.value)}
                  placeholder="Write a note…"
                  className="mt-4 min-h-[120px] w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-3 text-[15px]"
                  aria-label="Your notes"
                />
              </div>
            )
          ) : null}

          {tool === "files" ? (
            <ul className="space-y-2">
              {content.files.map((file) => (
                <li key={file.id}>
                  <button
                    type="button"
                    onClick={downloadTranscript}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-3 text-left"
                  >
                    <span className="min-w-0">
                      <span className="block text-[12px] uppercase tracking-wide text-[var(--color-foreground-muted)]">
                        {file.label}
                      </span>
                      <span className="block truncate text-[14px] font-medium text-[var(--color-foreground)]">
                        {file.name}
                      </span>
                    </span>
                    <Download className="h-4 w-4 shrink-0 text-[var(--color-foreground-muted)]" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {tool === "transcript" && lines.length > 0 ? (
          <button
            type="button"
            onClick={() => onSeek(Math.max(0, time))}
            className="absolute bottom-3 left-1/2 inline-flex min-h-[36px] -translate-x-1/2 items-center gap-1 rounded-full bg-[var(--color-bg-elevated)] px-3 text-[13px] font-semibold text-[var(--color-accent)] shadow-sm ring-1 ring-[var(--color-border)]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Resume
          </button>
        ) : null}
      </div>
    </aside>
  );
}
