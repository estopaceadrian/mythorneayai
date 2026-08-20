"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { AppShell, PageBody, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/core-ui";
import { useUserStore } from "@/lib/user-store";
import { api } from "@/lib/api/client";
import { Accessibility, Check, Shield } from "lucide-react";
import type { PortfolioDto, PortfolioSkill, WorkExperienceDto } from "@/types/api";

export default function ProfilePage() {
  const user = useUserStore((s) => s.user);
  const gamification = useUserStore((s) => s.gamification);
  const [portfolio, setPortfolio] = useState<PortfolioDto | null>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    if (!user) return;
    const loadPortfolio = async () => {
      try {
        setLoading(true);
        const data = await api.portfolio.get(user.id);
        setPortfolio(data);
      } catch {
        // Profile still works without portfolio data
      } finally {
        setLoading(false);
      }
    };
    loadPortfolio();
  }, [user]);

  return (
    <AppShell>
      <PageHeader
        title="Profile"
        subtitle={user?.email ?? "Student"}
        trailing={
          <Link
            href="/accessibility-settings"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-[14px] font-medium text-[var(--color-accent)] hover:bg-[var(--color-accent-subtle)]"
          >
            <Accessibility className="h-4 w-4" />
            How I learn
          </Link>
        }
      />
      <PageBody>
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-subtle)] text-2xl font-semibold text-[var(--color-accent)]">
            {user?.name.charAt(0).toUpperCase() ?? "?"}
          </div>
          <div className="min-w-0">
            <div className="text-[22px] font-semibold text-[var(--color-foreground)]">
              {user?.name ?? "Guest"}
            </div>
            <div className="text-[15px] text-[var(--color-foreground-muted)]">
              {user?.email} · Grade {user?.gradeBand ?? "K-12"}
            </div>
          </div>
        </div>

        {gamification ? (
          <Card className="mb-6 p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[18px] font-semibold text-[var(--color-foreground)]">
                Progress
              </span>
              <span className="text-[14px] text-[var(--color-foreground-muted)]">
                Level {gamification.level}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
              <div className="rounded-lg bg-[var(--color-bg-muted)] p-3">
                <div className="text-[22px] font-semibold tabular-nums text-[var(--color-accent)]">
                  {gamification.xp.toLocaleString()}
                </div>
                <div className="text-[13px] text-[var(--color-foreground-muted)]">XP earned</div>
              </div>
              <div className="rounded-lg bg-[var(--color-bg-muted)] p-3">
                <div className="text-[22px] font-semibold tabular-nums text-[var(--color-streak)]">
                  {gamification.streak}
                </div>
                <div className="text-[13px] text-[var(--color-foreground-muted)]">Day streak</div>
              </div>
              <div className="rounded-lg bg-[var(--color-bg-muted)] p-3">
                <div className="text-[22px] font-semibold tabular-nums text-[var(--color-gem)]">
                  {gamification.gems}
                </div>
                <div className="text-[13px] text-[var(--color-foreground-muted)]">Gems</div>
              </div>
              <div className="rounded-lg bg-[var(--color-bg-muted)] p-3">
                <div className="text-[22px] font-semibold tabular-nums text-[var(--color-success)]">
                  {gamification.achievements.filter((a) => a.unlocked).length}
                </div>
                <div className="text-[13px] text-[var(--color-foreground-muted)]">Achievements</div>
              </div>
            </div>
          </Card>
        ) : null}

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-[var(--color-accent)]" />
            <span className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Portfolio & Skills
            </span>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <div className="h-6 w-6 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)] animate-spin" />
            </div>
          ) : portfolio ? (
            <div className="space-y-4">
              {portfolio.skills.map((skillCat: PortfolioSkill) => (
                <div
                  key={skillCat.category}
                  className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="font-semibold text-[var(--color-foreground)]">
                      {skillCat.category}
                    </span>
                    <span className="rounded-full bg-[var(--color-bg-elevated)] px-2 py-0.5 text-[13px] capitalize text-[var(--color-foreground-muted)]">
                      {skillCat.proficiency}
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {skillCat.skills.map((s: string) => (
                      <li
                        key={s}
                        className="flex items-center gap-2 text-[15px] text-[var(--color-foreground)]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[var(--color-success)]" />
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 text-[13px] text-[var(--color-foreground-muted)]">
                    {skillCat.lessonsCompleted} lessons completed
                    {skillCat.lastPracticed
                      ? ` · Last practiced ${new Date(skillCat.lastPracticed).toLocaleDateString()}`
                      : ""}
                  </div>
                </div>
              ))}

              {portfolio.workExperiences && portfolio.workExperiences.length > 0 ? (
                <div>
                  <div className="mb-2 font-semibold text-[var(--color-foreground)]">
                    Work Experience
                  </div>
                  {portfolio.workExperiences.map((we: WorkExperienceDto) => {
                    const endDateStr = typeof we.endDate === "string" ? we.endDate : null;
                    return (
                      <div
                        key={we.id}
                        className="mb-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold text-[var(--color-foreground)]">
                            {we.title}
                          </span>
                          {we.verified ? (
                            <span className="inline-flex items-center rounded-full bg-[var(--color-success-subtle)] px-2 py-0.5 text-[12px] font-medium text-[var(--color-success)]">
                              Verified
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-0.5 text-[14px] text-[var(--color-foreground-muted)]">
                          {we.organization}
                          {we.startDate && !endDateStr
                            ? ` · Since ${new Date(we.startDate).toLocaleDateString()}`
                            : ""}
                          {endDateStr && we.startDate
                            ? ` · ${new Date(we.startDate).toLocaleDateString()} – ${new Date(endDateStr).toLocaleDateString()}`
                            : ""}
                        </div>
                        <p className="mt-1 text-[14px] text-[var(--color-foreground-muted)]">
                          {we.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="border-t border-[var(--color-border)] pt-2 text-[13px] text-[var(--color-foreground-muted)]">
                {portfolio.totalLessonsCompleted} lessons completed ·{" "}
                {portfolio.totalXpEarned.toLocaleString()} total XP earned
              </div>
            </div>
          ) : (
            <p className="text-[15px] text-[var(--color-foreground-muted)]">
              No portfolio data available yet. Complete lessons to build your skills
              portfolio.
            </p>
          )}
        </Card>
      </PageBody>
    </AppShell>
  );
}
