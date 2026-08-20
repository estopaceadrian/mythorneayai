"use client";

import * as React from "react";
import { useCallback, useState } from "react";
import { AppShell, PageBody, PageHeader } from "@/components/app-shell";
import { Button, Card, Modal } from "@/components/core-ui";
import { useUserStore } from "@/lib/user-store";
import { useAccessibilityStore } from "@/lib/accessibility-store";
import { Eye, TrendingUp, Users, Accessibility } from "lucide-react";

export default function TeacherDashboard() {
  const user = useUserStore((s) => s.user);
  const prefs = useAccessibilityStore((s) => s.preferences);
  const [exportOpen, setExportOpen] = useState(false);

  const handleExport = useCallback(() => {
    setExportOpen(true);
  }, []);

  const accessibilityStats = [
    { name: "Calm mode", active: prefs.calmMode, icon: Eye },
    { name: "Font size", active: prefs.fontSize >= 20, icon: Accessibility },
    { name: "Contrast", active: prefs.contrastMode !== "default", icon: TrendingUp },
    { name: "AAC / TTS", active: prefs.aacMode !== "off", icon: Users },
  ];

  const teacherName = user ? user.name : "Teacher";
  const activeCount = accessibilityStats.filter((r) => r.active).length;

  return (
    <AppShell>
      <PageHeader
        title="Teacher dashboard"
        subtitle={`${teacherName} · cohort overview`}
        trailing={
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleExport}>
              Export CSV
            </Button>
            <Button size="sm">Refresh</Button>
          </div>
        }
      />
      <PageBody wide>
        <p className="mb-6 text-[15px] text-[var(--color-foreground-muted)]">
          Student progress, cohort health, and accessibility usage.
        </p>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { name: "Grade 7 — Morning", students: 18, avgProgress: 0.71, avgTime: "14 min" },
            { name: "Grade 8 — Afternoon", students: 14, avgProgress: 0.54, avgTime: "11 min" },
            { name: "Mixed — IDD focus", students: 9, avgProgress: 0.38, avgTime: "18 min" },
          ].map((c) => (
            <Card key={c.name} className="p-5">
              <div className="text-[14px] text-[var(--color-foreground-muted)]">{c.name}</div>
              <div className="mt-1 text-2xl font-semibold text-[var(--color-foreground)]">
                {c.students}
              </div>
              <div className="text-[14px] text-[var(--color-foreground-muted)]">students</div>
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[13px] text-[var(--color-foreground-muted)]">
                  <span>Progress</span>
                  <span>{Math.round(c.avgProgress * 100)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--color-bg-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-accent)]"
                    style={{ width: `${c.avgProgress * 100}%` }}
                  />
                </div>
              </div>
              <div className="mt-2 text-[13px] text-[var(--color-foreground-muted)]">
                Avg time: {c.avgTime} / lesson
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5 text-[var(--color-accent)]" />
            <span className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Live accessibility preferences
            </span>
          </div>
          <p className="mb-4 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
            Preferences from the current student session. In production this rolls up
            per cohort.
          </p>
          <div className="mb-4 flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-4">
            <div>
              <div className="text-[16px] font-semibold text-[var(--color-foreground)]">
                {activeCount} of {accessibilityStats.length} features active
              </div>
              <div className="text-[13px] text-[var(--color-foreground-muted)]">
                Current session adoption
              </div>
            </div>
            <div className="text-[22px] font-bold tabular-nums text-[var(--color-accent)]">
              {Math.round((activeCount / accessibilityStats.length) * 100)}%
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {accessibilityStats.map((row) => (
              <div
                key={row.name}
                className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-3"
              >
                <row.icon
                  className={`h-4 w-4 shrink-0 ${
                    row.active
                      ? "text-[var(--color-success)]"
                      : "text-[var(--color-foreground-muted)]"
                  }`}
                />
                <div>
                  <div className="text-[14px] text-[var(--color-foreground)]">{row.name}</div>
                  <div
                    className={`text-[13px] font-medium ${
                      row.active
                        ? "text-[var(--color-success)]"
                        : "text-[var(--color-foreground-muted)]"
                    }`}
                  >
                    {row.active ? "Active" : "Not set"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </PageBody>

      <Modal open={exportOpen} onClose={() => setExportOpen(false)} title="Export data">
        <p className="text-[var(--color-foreground-muted)]">
          Export student progress and accessibility usage as CSV.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setExportOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setExportOpen(false)}>Export</Button>
        </div>
      </Modal>
    </AppShell>
  );
}
