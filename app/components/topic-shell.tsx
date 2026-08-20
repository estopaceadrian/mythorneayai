"use client";

/**
 * Coursera-style topic (subject) shell: course sidebar + main panel + progress rail.
 * Menu maps: Course Material, Progress, Notes, Messages, Resources, Topic Info.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardList,
  FileText,
  Flame,
  HelpCircle,
  Lock,
  MessageCircle,
  Play,
  StickyNote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TOPIC_VIEWS,
  getTopicBySlug,
  topicMessages,
  type TopicView,
} from "@/lib/topics";
import type { CourseItemDto, CourseUnitDto, ModuleDto } from "@/types/api";

function NavRow({
  active,
  onClick,
  href,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  href?: string;
  children: ReactNode;
}) {
  const className = cn(
    "flex min-h-[44px] w-full items-center gap-2 rounded-r-lg border-l-2 px-3 text-left text-[14px] transition-colors",
    active
      ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] font-semibold text-[var(--color-foreground)]"
      : "border-transparent text-[var(--color-foreground)] hover:bg-[var(--color-bg-muted)]",
  );
  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  );
}

export function TopicShell({
  slug,
  course,
  selectedUnitId,
  view,
  onSelectUnit,
  onChangeView,
}: {
  slug: string;
  course?: ModuleDto | null;
  selectedUnitId?: string;
  view: TopicView;
  onSelectUnit?: (id: string) => void;
  onChangeView: (view: TopicView) => void;
}) {
  const topic = getTopicBySlug(slug);
  const units = course?.units ?? [];
  const [materialOpen, setMaterialOpen] = useState(true);
  const [resourcesOpen, setResourcesOpen] = useState(
    view === "faq" || view === "glossary",
  );
  const selectedUnit =
    units.find((u) => u.id === selectedUnitId) ??
    units.find((u) => u.status === "current") ??
    units[0];
  const unread = topicMessages(slug).length;

  useEffect(() => {
    if (view === "faq" || view === "glossary") setResourcesOpen(true);
  }, [view]);

  if (!topic) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-[var(--color-foreground-muted)]">
        Topic not found.
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden bg-[var(--color-bg)]">
      <TopicCourseNav
        topicTitle={topic.title}
        units={units}
        selectedUnitId={selectedUnit?.id}
        view={view}
        materialOpen={materialOpen}
        resourcesOpen={resourcesOpen}
        unread={unread}
        onToggleMaterial={() => setMaterialOpen((v) => !v)}
        onToggleResources={() => setResourcesOpen((v) => !v)}
        onSelectUnit={(id) => {
          onSelectUnit?.(id);
          onChangeView("material");
        }}
        onChangeView={onChangeView}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {view === "material" && selectedUnit ? (
            <CourseUnitPanel
              key={selectedUnit.id}
              courseTitle={topic.title}
              course={course}
              unit={selectedUnit}
            />
          ) : null}
          {view === "material" && !selectedUnit ? (
            <CourseEmptyState title={topic.title} summary={topic.summary} />
          ) : null}
          {view === "progress" ? (
            <TopicProgress topicTitle={topic.title} units={units} />
          ) : null}
          {view === "notes" ? <TopicNotes slug={slug} /> : null}
          {view === "messages" ? <TopicMessages slug={slug} /> : null}
          {view === "faq" ? <TopicFaq items={topic.faq} /> : null}
          {view === "glossary" ? <TopicGlossary items={topic.glossary} /> : null}
          {view === "info" ? (
            <TopicInfo topic={topic} moduleCount={units.length} />
          ) : null}
        </main>

        {view === "material" ? (
          <aside className="hidden w-72 shrink-0 overflow-y-auto border-t border-[var(--color-border)] p-4 xl:block xl:border-t-0 xl:border-l">
            <TopicRail units={units} course={course} />
          </aside>
        ) : null}
      </div>
    </div>
  );
}

function TopicCourseNav({
  topicTitle,
  units,
  selectedUnitId,
  view,
  materialOpen,
  resourcesOpen,
  unread,
  onToggleMaterial,
  onToggleResources,
  onSelectUnit,
  onChangeView,
}: {
  topicTitle: string;
  units: CourseUnitDto[];
  selectedUnitId?: string;
  view: TopicView;
  materialOpen: boolean;
  resourcesOpen: boolean;
  unread: number;
  onToggleMaterial: () => void;
  onToggleResources: () => void;
  onSelectUnit: (id: string) => void;
  onChangeView: (view: TopicView) => void;
}) {
  return (
    <nav
      className="flex w-full shrink-0 flex-col overflow-y-auto border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)] sm:max-h-[40vh] lg:h-full lg:w-64 lg:max-h-none lg:border-b-0 lg:border-r"
      aria-label="Topic menu"
    >
      <div className="flex items-start gap-3 px-4 pb-3 pt-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent)] text-white">
          <Flame className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <Link
            href="/learning"
            className="text-[12px] font-medium text-[var(--color-accent)] hover:underline"
          >
            My Learning
          </Link>
          <div className="text-[15px] font-semibold leading-snug text-[var(--color-foreground)]">
            {topicTitle}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleMaterial}
        className="flex min-h-[44px] items-center justify-between px-4 text-[13px] font-semibold uppercase tracking-wide text-[var(--color-foreground-muted)]"
      >
        Course material
        {materialOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      {materialOpen ? (
        <div className="pb-2">
          {units.length > 0 ? (
            units.map((unit) => {
              const active = view === "material" && unit.id === selectedUnitId;
              return (
                <NavRow key={unit.id} active={active} onClick={() => onSelectUnit(unit.id)}>
                  <UnitDot status={unit.status} />
                  <span className="min-w-0 flex-1 truncate">
                    Module {unit.number}
                  </span>
                </NavRow>
              );
            })
          ) : (
            <p className="px-4 py-2 text-[13px] text-[var(--color-foreground-muted)]">
              Modules open after you finish the courses before this one.
            </p>
          )}
        </div>
      ) : null}

      <div className="mt-1 border-t border-[var(--color-border)] pt-1">
        {TOPIC_VIEWS.map((item) => (
          <NavRow
            key={item.id}
            active={view === item.id}
            onClick={() => onChangeView(item.id)}
          >
            {item.id === "progress" ? (
              <ClipboardList className="h-4 w-4 shrink-0" />
            ) : item.id === "notes" ? (
              <StickyNote className="h-4 w-4 shrink-0" />
            ) : (
              <MessageCircle className="h-4 w-4 shrink-0" />
            )}
            <span className="flex-1">{item.label}</span>
            {item.id === "messages" && unread > 0 ? (
              <span className="rounded-full bg-[var(--color-accent)] px-1.5 text-[11px] font-bold text-white">
                {unread}
              </span>
            ) : null}
          </NavRow>
        ))}
      </div>

      <button
        type="button"
        onClick={onToggleResources}
        className="mt-1 flex min-h-[44px] items-center justify-between border-t border-[var(--color-border)] px-4 text-[13px] font-semibold uppercase tracking-wide text-[var(--color-foreground-muted)]"
      >
        Resources
        {resourcesOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      {resourcesOpen ? (
        <div className="pb-2">
          <NavRow active={view === "faq"} onClick={() => onChangeView("faq")}>
            <HelpCircle className="h-4 w-4 shrink-0" />
            Frequently asked questions
          </NavRow>
          <NavRow active={view === "glossary"} onClick={() => onChangeView("glossary")}>
            <BookOpen className="h-4 w-4 shrink-0" />
            Workplace words
          </NavRow>
          <NavRow href="/accessibility-settings">
            How I learn
          </NavRow>
        </div>
      ) : null}

      <div className="mt-auto border-t border-[var(--color-border)] py-1">
        <NavRow active={view === "info"} onClick={() => onChangeView("info")}>
          <FileText className="h-4 w-4 shrink-0" />
          Topic info
        </NavRow>
      </div>
    </nav>
  );
}

function UnitDot({ status }: { status: CourseUnitDto["status"] }) {
  if (status === "complete") {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-success)] text-white">
        <Check className="h-3 w-3" />
      </span>
    );
  }
  if (status === "current") {
    return <Circle className="h-5 w-5 shrink-0 text-[var(--color-accent)]" />;
  }
  if (status === "locked") {
    return <Lock className="h-4 w-4 shrink-0 text-[var(--color-foreground-subtle)]" />;
  }
  return <Circle className="h-5 w-5 shrink-0 text-[var(--color-border-strong)]" />;
}

function CourseEmptyState({ title, summary }: { title: string; summary: string }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-3 py-12 text-center">
      <h1 className="text-[22px] font-semibold text-[var(--color-foreground)]">{title}</h1>
      <p className="max-w-md text-[16px] leading-relaxed text-[var(--color-foreground-muted)]">
        {summary} This course is not started yet. Finish the ones before it, then come back.
      </p>
    </div>
  );
}

function itemKindLabel(kind: CourseItemDto["kind"]) {
  if (kind === "video") return "Video";
  if (kind === "reading") return "Reading";
  if (kind === "lab") return "Lab";
  if (kind === "quiz") return "Graded Assignment";
  return "Practice";
}

function ItemKindIcon({ kind }: { kind: CourseItemDto["kind"] }) {
  if (kind === "reading") return <BookOpen className="h-4 w-4" />;
  if (kind === "practice") return <ClipboardList className="h-4 w-4" />;
  if (kind === "quiz") return <Lock className="h-4 w-4" />;
  if (kind === "lab") return <FileText className="h-4 w-4" />;
  return <Play className="h-4 w-4" />;
}

function CourseUnitPanel({
  courseTitle,
  course,
  unit,
}: {
  courseTitle: string;
  course?: ModuleDto | null;
  unit: CourseUnitDto;
}) {
  const [showObjectives, setShowObjectives] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(unit.sections.map((s) => [s.id, true])),
  );

  return (
    <div className="mx-auto w-full max-w-3xl">
      {course?.status === "complete" ? (
        <div className="mb-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-5">
          <h2 className="text-[20px] font-semibold text-[var(--color-foreground)]">
            Congratulations on completing this course!
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">
            {courseTitle}
            {course.programIndex ? ` · Course ${course.programIndex} of ${course.programTotal}` : ""}
          </p>
        </div>
      ) : null}

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-5">
        <h1 className="text-[22px] font-semibold text-[var(--color-foreground)]">{unit.title}</h1>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--color-foreground-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Play className="h-3.5 w-3.5" />
            {unit.videosLeftMin === 0 ? "All videos completed" : `${unit.videosLeftMin} min of videos left`}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {unit.readingsLeftMin === 0 ? "All readings completed" : `${unit.readingsLeftMin} min of readings left`}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClipboardList className="h-3.5 w-3.5" />
            {unit.practiceDone ? "All graded assessments completed" : "Practice still open"}
          </span>
        </div>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--color-foreground)]">
          {unit.description}
        </p>
        <button
          type="button"
          onClick={() => setShowObjectives((v) => !v)}
          className="mt-2 min-h-[44px] text-[15px] font-semibold text-[var(--color-accent)] hover:underline"
        >
          {showObjectives ? "Hide learning objectives" : "Show learning objectives"}
        </button>
        {showObjectives ? (
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] text-[var(--color-foreground)]">
            {unit.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        ) : null}

        <div className="mt-6 space-y-2 border-t border-[var(--color-border)] pt-4">
          {unit.sections.map((section) => {
            const open = openSections[section.id] !== false;
            return (
              <div key={section.id} className="rounded-lg border border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, [section.id]: !open }))
                  }
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 text-left"
                >
                  <span className="text-[16px] font-semibold text-[var(--color-foreground)]">
                    {section.title}
                  </span>
                  <span className="flex items-center gap-2">
                    {section.complete ? (
                      <span className="rounded-full border border-[var(--color-success)] px-2 py-0.5 text-[12px] font-semibold text-[var(--color-success)]">
                        Complete
                      </span>
                    ) : null}
                    {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </span>
                </button>
                {open ? (
                  <ul className="border-t border-[var(--color-border)] px-2 py-1">
                    {section.items.map((entry) => (
                      <li key={entry.id}>
                        <Link
                          href={course?.id ? `/learning/${course.id}/item/${entry.id}` : "#"}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-[var(--color-bg-muted)]",
                            entry.status === "current" && "bg-[var(--color-accent-subtle)]",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                              entry.status === "complete" && "bg-[var(--color-success)] text-white",
                              entry.status === "current" && "bg-[var(--color-accent)] text-white",
                              entry.status === "upcoming" &&
                                "border border-[var(--color-border-strong)] text-[var(--color-foreground-muted)]",
                            )}
                          >
                            {entry.status === "complete" ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <ItemKindIcon kind={entry.kind} />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[15px] font-medium text-[var(--color-foreground)]">
                              {entry.title}
                            </div>
                            <div className="text-[13px] text-[var(--color-foreground-muted)]">
                              {entry.kind === "quiz"
                                ? `Graded Assignment · Grade: ${entry.grade ?? (entry.status === "complete" ? "100%" : "--")}`
                                : entry.kind === "practice"
                                ? `Practice Assignment · ${entry.minutes} min · Grade: ${entry.status === "complete" ? "Passed" : "--"}`
                                : `${itemKindLabel(entry.kind)} · ${entry.minutes} min`}
                            </div>
                          </div>
                          {entry.status === "current" ? (
                            <span className="inline-flex min-h-[40px] items-center rounded-lg bg-[var(--color-accent)] px-3 text-[16px] font-medium text-white">
                              Resume
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function TopicProgress({
  topicTitle,
  units,
}: {
  topicTitle: string;
  units: CourseUnitDto[];
}) {
  if (units.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-[28px] font-semibold text-[var(--color-foreground)]">Progress</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--color-foreground-muted)]">
          Progress for {topicTitle} will show here once the course opens.
        </p>
      </div>
    );
  }
  const done = units.filter((u) => u.status === "complete").length;
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-[28px] font-semibold text-[var(--color-foreground)]">Progress</h1>
      <div className="mt-4 rounded-xl bg-[var(--color-accent-subtle)] px-5 py-4 text-[16px] text-[var(--color-foreground)]">
        {done} of {units.length} modules complete in {topicTitle}.
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)]">
        <table className="w-full min-w-[480px] text-left text-[14px]">
          <thead className="border-b border-[var(--color-border)] text-[13px] text-[var(--color-foreground-muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {units.map((unit) => (
              <tr key={unit.id} className="border-t border-[var(--color-border)]">
                <td className="px-4 py-3">
                  <div className="font-medium text-[var(--color-foreground)]">{unit.title}</div>
                  <div className="text-[13px] text-[var(--color-foreground-muted)]">
                    Module {unit.number}
                  </div>
                </td>
                <td className="px-4 py-3 capitalize text-[var(--color-foreground-muted)]">
                  {unit.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TopicNotes({ slug }: { slug: string }) {
  const key = `jobready-notes-${slug}`;
  const [text, setText] = useState("");
  useEffect(() => {
    try {
      setText(localStorage.getItem(key) ?? "");
    } catch {
      /* ignore */
    }
  }, [key]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-[28px] font-semibold text-[var(--color-foreground)]">Notes</h1>
      <p className="mt-2 text-[15px] text-[var(--color-foreground-muted)]">
        Jot reminders for this topic. They’re saved on this device.
      </p>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          try {
            localStorage.setItem(key, e.target.value);
          } catch {
            /* ignore */
          }
        }}
        rows={10}
        className="mt-4 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4 text-[16px] leading-relaxed text-[var(--color-foreground)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
        placeholder="Example: Ask Maria for the ladder instead of stretching."
      />
    </div>
  );
}

function TopicMessages({ slug }: { slug: string }) {
  const items = topicMessages(slug);
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-[28px] font-semibold text-[var(--color-foreground)]">Messages</h1>
      <ul className="mt-4 divide-y divide-[var(--color-border)]">
        {items.map((m) => (
          <li key={m.id} className="py-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-white">
                <Flame className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-[var(--color-foreground)]">{m.title}</span>
                  <span className="text-[13px] text-[var(--color-foreground-muted)]">{m.time}</span>
                </div>
                <p className="mt-1 text-[15px] leading-relaxed text-[var(--color-foreground)]">
                  {m.body}
                </p>
                <Link
                  href={m.href}
                  className="mt-3 inline-flex min-h-[44px] items-center rounded-lg border border-[var(--color-foreground)] px-4 text-[15px] font-semibold"
                >
                  {m.actionLabel}
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TopicFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-[28px] font-semibold text-[var(--color-foreground)]">
        Frequently asked questions
      </h1>
      <div className="mt-2 h-1 w-24 rounded-full bg-[var(--color-accent)]" />
      <dl className="mt-6 space-y-6">
        {items.map((item) => (
          <div key={item.q}>
            <dt className="text-[17px] font-semibold text-[var(--color-foreground)]">{item.q}</dt>
            <dd className="mt-1 text-[16px] leading-relaxed text-[var(--color-foreground)]">
              {item.a}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function TopicGlossary({ items }: { items: { term: string; meaning: string }[] }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-[28px] font-semibold text-[var(--color-foreground)]">Workplace words</h1>
      <dl className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.term} className="rounded-lg border border-[var(--color-border)] p-4">
            <dt className="font-semibold text-[var(--color-foreground)]">{item.term}</dt>
            <dd className="mt-1 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
              {item.meaning}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function TopicInfo({
  topic,
  moduleCount,
}: {
  topic: NonNullable<ReturnType<typeof getTopicBySlug>>;
  moduleCount: number;
}) {
  const [more, setMore] = useState(false);
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-[28px] font-semibold text-[var(--color-foreground)]">{topic.title}</h1>
      <p className="mt-1 text-[15px] text-[var(--color-foreground-muted)]">by JobReady</p>
      <h2 className="mt-6 text-[18px] font-semibold">About this topic</h2>
      <p className="mt-2 text-[16px] leading-relaxed text-[var(--color-foreground)]">
        {more ? topic.about : topic.summary}
      </p>
      <button
        type="button"
        onClick={() => setMore((v) => !v)}
        className="mt-1 min-h-[44px] text-[15px] font-semibold text-[var(--color-accent)] hover:underline"
      >
        {more ? "Show less" : "Show more"}
      </button>
      <div className="mt-6 divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)]">
        <InfoLine label="In your path" value={`Course ${topic.title} · ${moduleCount} modules`} />
        <InfoLine label="Level" value={topic.level} />
        <InfoLine label="How to finish" value={topic.howToPass} />
      </div>
    </div>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-4 py-3">
      <div className="text-[13px] text-[var(--color-foreground-muted)]">{label}</div>
      <div className="text-[15px] text-[var(--color-foreground)]">{value}</div>
    </div>
  );
}

function TopicRail({
  units,
  course,
}: {
  units: CourseUnitDto[];
  course?: ModuleDto | null;
}) {
  const nextUnit = units.find((u) => u.status === "upcoming") ?? units.find((u) => u.status === "current");
  const total = course?.programTotal ?? 8;
  const index = course?.programIndex ?? 1;

  return (
    <div className="flex flex-col gap-4">
      {course?.nextCourseId ? (
        <div className="rounded-xl border border-[var(--color-border)] p-4">
          <div className="text-[13px] text-[var(--color-foreground-muted)]">
            Next course in JobReady
          </div>
          <div className="mt-3 flex gap-3">
            <div
              className="h-14 w-20 shrink-0 rounded-md bg-[var(--color-accent-subtle)]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="text-[13px] text-[var(--color-foreground-muted)]">
                Course {(course.programIndex ?? 1) + 1} of {course.programTotal ?? 8}
              </div>
              <div className="mt-0.5 text-[15px] font-semibold leading-snug text-[var(--color-foreground)]">
                {course.nextCourseTitle}
              </div>
            </div>
          </div>
          <Link
            href={`/learning/${course.nextCourseId}`}
            className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 text-[16px] font-medium text-white"
          >
            Get started
          </Link>
        </div>
      ) : nextUnit ? (
        <div className="rounded-xl border border-[var(--color-border)] p-4">
          <div className="text-[13px] text-[var(--color-foreground-muted)]">Up next</div>
          <div className="mt-1 text-[16px] font-semibold text-[var(--color-foreground)]">
            Module {nextUnit.number}: {nextUnit.title}
          </div>
        </div>
      ) : null}

      <div className="rounded-xl border border-[var(--color-border)] p-4">
        <div className="mb-3 text-[15px] font-semibold text-[var(--color-foreground)]">
          Your progress
        </div>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: total }, (_, i) => {
            const n = i + 1;
            const done = n < index;
            const current = n === index;
            return (
              <span
                key={n}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-semibold",
                  done && "bg-[var(--color-success)] text-white",
                  current && "bg-[var(--color-accent)] text-white",
                  !done && !current && "border border-[var(--color-border-strong)] text-[var(--color-foreground-muted)]",
                )}
              >
                {done ? <Check className="h-4 w-4" /> : n}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
