"use client";

import * as React from "react";
import { useCallback, useEffect, useState } from "react";
import { AppShell, PageBody, PageHeader } from "@/components/app-shell";
import { Button } from "@/components/core-ui";
import { AccessibilityPanel } from "@/components/accessibility-panel";
import { useUserStore } from "@/lib/user-store";
import { useAccessibilityStore } from "@/lib/accessibility-store";
import { api } from "@/lib/api/client";

export default function AccessibilitySettingsPage() {
  const user = useUserStore((s) => s.user);
  const prefs = useAccessibilityStore((s) => s.preferences);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const apiPrefs = await api.users.getPreferences(user.id);
      useAccessibilityStore.getState().setPreferences(apiPrefs);
    };
    load();
  }, [user]);

  const handleSave = useCallback(async () => {
    if (!user) return;
    try {
      setSaving(true);
      await api.users.putPreferences(user.id, prefs);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }, [user, prefs]);

  return (
    <AppShell>
      <PageHeader
        title="How I learn"
        subtitle="Change what helps. Leave the rest."
        trailing={
          <Button size="sm" onClick={handleSave} disabled={!user || saving}>
            {saving ? "Saving…" : saved ? "Saved" : "Save"}
          </Button>
        }
      />
      <PageBody>
        <AccessibilityPanel hideIntro />
      </PageBody>
    </AppShell>
  );
}
