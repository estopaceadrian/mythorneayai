"use client";

import * as React from "react";
import { useCallback } from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as SliderPrimitive from "@radix-ui/react-slider";
import * as SelectPrimitive from "@radix-ui/react-select";
import { cn } from "@/lib/utils";
import {
  useAccessibilityStore,
  type AccessibilityPreferences,
  type ContrastMode,
  type AACMode,
  type InputMode,
} from "@/lib/accessibility-store";
import { Button, Card } from "@/components/core-ui";
import {
  Eye,
  Volume2,
  Type,
  Minimize2,
  List,
  Keyboard,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Check,
} from "lucide-react";

function SwitchField({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="text-[17px] font-medium text-[var(--color-foreground)]">{label}</div>
        {description ? (
          <div className="mt-1 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
            {description}
          </div>
        ) : null}
      </div>
      <SwitchPrimitive.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-[var(--color-bg-muted)] transition-colors data-[state=checked]:bg-[var(--color-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2"
      >
        <SwitchPrimitive.Thumb className="pointer-events-none block h-6 w-6 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-[26px]" />
      </SwitchPrimitive.Root>
    </label>
  );
}

function SliderField({
  label,
  description,
  value,
  min,
  max,
  step,
  formatValue,
  onValueChange,
}: {
  label: string;
  description?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue: (v: number) => string;
  onValueChange: (v: number) => void;
}) {
  return (
    <div className="py-3">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[17px] font-medium text-[var(--color-foreground)]">{label}</div>
          {description ? (
            <div className="mt-1 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
              {description}
            </div>
          ) : null}
        </div>
        <div className="shrink-0 text-[16px] font-semibold tabular-nums text-[var(--color-accent)]">
          {formatValue(value)}
        </div>
      </div>
      <SliderPrimitive.Root
        className="relative flex h-8 w-full touch-none items-center select-none"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onValueChange(v)}
      >
        <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-[var(--color-bg-muted)]">
          <SliderPrimitive.Range className="absolute h-full bg-[var(--color-accent)]" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="block h-6 w-6 rounded-full border-2 border-[var(--color-accent)] bg-white shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2" />
      </SliderPrimitive.Root>
    </div>
  );
}

function SelectField<T extends string>({
  label,
  description,
  value,
  options,
  onValueChange,
}: {
  label: string;
  description?: string;
  value: T;
  options: { value: T; label: string }[];
  onValueChange: (v: T) => void;
}) {
  return (
    <div className="py-3">
      <div className="mb-2 text-[17px] font-medium text-[var(--color-foreground)]">{label}</div>
      {description ? (
        <div className="mb-3 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
          {description}
        </div>
      ) : null}
      <SelectPrimitive.Root value={value} onValueChange={(v) => onValueChange(v as T)}>
        <SelectPrimitive.Trigger className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 text-left text-[16px] text-[var(--color-foreground)] hover:border-[var(--color-border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]">
          <SelectPrimitive.Value />
          <SelectPrimitive.Icon className="shrink-0 text-[var(--color-foreground-muted)]">
            <ChevronDown className="h-5 w-5" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="z-50 w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] shadow-lg"
          >
            <SelectPrimitive.Viewport className="p-1">
              {options.map((opt) => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={opt.value}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-3 text-[16px] text-[var(--color-foreground)] outline-none data-[highlighted]:bg-[var(--color-accent-subtle)] data-[state=checked]:bg-[var(--color-accent-subtle)]"
                >
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <Check className="h-4 w-4 text-[var(--color-accent)]" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  );
}

function SectionCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="mb-2 flex items-start gap-3">
        <span className="mt-0.5 shrink-0 text-[var(--color-accent)]">{icon}</span>
        <div className="min-w-0">
          <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">{title}</h2>
          <p className="mt-1 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
            {description}
          </p>
        </div>
      </div>
      <div className="divide-y divide-[var(--color-border)]">{children}</div>
    </Card>
  );
}

function LivePreview({ prefs }: { prefs: AccessibilityPreferences }) {
  const scale = prefs.fontScalePct / 100;

  return (
    <Card className="p-5">
      <div className="mb-2 text-[13px] font-medium uppercase tracking-wide text-[var(--color-foreground-muted)]">
        Live preview
      </div>
      <p
        className="leading-relaxed text-[var(--color-foreground)]"
        style={{
          fontSize: `${prefs.fontSize * scale}px`,
          lineHeight: prefs.lineSpacing,
          fontFamily: prefs.dyslexiaFont ? "var(--font-lexend), sans-serif" : undefined,
        }}
      >
        This is how lesson text will look with your current settings.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--color-accent)] px-4 text-[16px] font-medium text-white">
          Start lesson
        </span>
        <span className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--color-border)] px-4 text-[16px] font-medium text-[var(--color-foreground)]">
          Skip
        </span>
      </div>
      {prefs.calmMode ? (
        <p className="mt-3 text-[14px] text-[var(--color-foreground-muted)]">
          Calm Mode is on — motion and extra visual noise are reduced.
        </p>
      ) : null}
    </Card>
  );
}

export function AccessibilityPanel({ hideIntro = false }: { hideIntro?: boolean }) {
  const prefs = useAccessibilityStore((s) => s.preferences);
  const setPreference = useAccessibilityStore((s) => s.setPreference);
  const toggleCalmMode = useAccessibilityStore((s) => s.toggleCalmMode);
  const resetToDefaults = useAccessibilityStore((s) => s.resetToDefaults);

  const handleCalmModeToggle = useCallback(() => {
    toggleCalmMode();
  }, [toggleCalmMode]);

  return (
    <div className="space-y-5">
      {hideIntro ? null : (
        <div className="mb-2">
          <h1 className="text-[28px] font-bold leading-tight text-[var(--color-foreground)]">
            How I Learn Best
          </h1>
          <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-[var(--color-foreground-muted)]">
            Change what helps. Leave the rest.
          </p>
        </div>
      )}

      <Card className="border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-[var(--color-accent)]" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
                  Calm Mode
                </h2>
                {prefs.calmMode ? (
                  <span className="rounded-full bg-[var(--color-accent)] px-2 py-0.5 text-[12px] font-semibold text-white">
                    On
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[15px] leading-relaxed text-[var(--color-foreground-muted)]">
                Reduces motion, sound, and visual clutter in one tap.
              </p>
            </div>
          </div>
          <Button
            variant={prefs.calmMode ? "primary" : "secondary"}
            size="sm"
            onClick={handleCalmModeToggle}
            className="w-full shrink-0 sm:w-auto"
          >
            {prefs.calmMode ? "Turn off" : "Turn on"}
          </Button>
        </div>
      </Card>

      <SectionCard
        icon={<Type className="h-5 w-5" />}
        title="Reading support"
        description="Make text easier to see and follow."
      >
        <SliderField
          label="Text size"
          description="Larger text in lessons and menus."
          value={prefs.fontSize}
          min={16}
          max={30}
          step={1}
          formatValue={(v) => `${v}px`}
          onValueChange={(v) => setPreference("fontSize", v)}
        />
        <SliderField
          label="Text scale"
          description="Scale the whole interface."
          value={prefs.fontScalePct}
          min={100}
          max={150}
          step={5}
          formatValue={(v) => `${v}%`}
          onValueChange={(v) => setPreference("fontScalePct", v)}
        />
        <SwitchField
          label="Dyslexia-friendly font"
          description="Uses Lexend to reduce letter confusion."
          checked={prefs.dyslexiaFont}
          onCheckedChange={(v) => setPreference("dyslexiaFont", v)}
        />
        <SliderField
          label="Line spacing"
          description="More space between lines."
          value={Math.round(prefs.lineSpacing * 10) / 10}
          min={1}
          max={2}
          step={0.1}
          formatValue={(v) => `${v.toFixed(1)}×`}
          onValueChange={(v) => setPreference("lineSpacing", v)}
        />
      </SectionCard>

      <SectionCard
        icon={<Volume2 className="h-5 w-5" />}
        title="Listening support"
        description="Have the app read text out loud."
      >
        <SwitchField
          label="Read aloud"
          description="Lesson prompts are spoken automatically."
          checked={prefs.textToSpeech}
          onCheckedChange={(v) => setPreference("textToSpeech", v)}
        />
        <SliderField
          label="Narration speed"
          description="Faster or slower reading voice."
          value={prefs.narrationSpeed}
          min={0.5}
          max={2}
          step={0.1}
          formatValue={(v) => `${v.toFixed(1)}×`}
          onValueChange={(v) => setPreference("narrationSpeed", v)}
        />
      </SectionCard>

      <SectionCard
        icon={<Eye className="h-5 w-5" />}
        title="Visual support"
        description="Change how the screen looks."
      >
        <SelectField<ContrastMode>
          label="Contrast"
          description="High contrast makes edges easier to tell apart."
          value={prefs.contrastMode}
          options={[
            { value: "default", label: "Standard" },
            { value: "highContrast", label: "High contrast" },
          ]}
          onValueChange={(v) => setPreference("contrastMode", v)}
        />
        <SwitchField
          label="Reduce animation"
          description="Fewer moving things on screen."
          checked={prefs.reduceAnimation}
          onCheckedChange={(v) => setPreference("reduceAnimation", v)}
        />
        <SwitchField
          label="Reduce background patterns"
          description="Plain backgrounds instead of texture."
          checked={prefs.reduceBackgroundPattern}
          onCheckedChange={(v) => setPreference("reduceBackgroundPattern", v)}
        />
      </SectionCard>

      <SectionCard
        icon={<List className="h-5 w-5" />}
        title="Symbol support (AAC)"
        description="Simple symbols above words in lessons."
      >
        <SelectField<AACMode>
          label="Symbol mode"
          value={prefs.aacMode}
          options={[
            { value: "off", label: "Off — no symbols" },
            { value: "symbols", label: "Symbols above words" },
            { value: "symbolsLarge", label: "Symbols + larger buttons" },
          ]}
          onValueChange={(v) => setPreference("aacMode", v)}
        />
      </SectionCard>

      <SectionCard
        icon={<Minimize2 className="h-5 w-5" />}
        title="Pacing"
        description="Control timers and speed."
      >
        <SwitchField
          label="No timers"
          description="No countdowns — finish when you're ready."
          checked={prefs.pacing === "noTimers"}
          onCheckedChange={(v) => setPreference("pacing", v ? "noTimers" : "default")}
        />
      </SectionCard>

      <SectionCard
        icon={<Keyboard className="h-5 w-5" />}
        title="Input mode"
        description="How you choose answers. Sequential scan is coming soon."
      >
        <SelectField<InputMode>
          label="Answer interaction"
          value={prefs.inputMode}
          options={[
            { value: "default", label: "Tap cards" },
            { value: "sequentialScan", label: "Step through one at a time" },
          ]}
          onValueChange={(v) => setPreference("inputMode", v)}
        />
      </SectionCard>

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-[15px] text-[var(--color-foreground-muted)]">
          <RotateCcw className="h-4 w-4" />
          Reset all options to defaults
        </div>
        <Button variant="secondary" size="sm" onClick={resetToDefaults}>
          Reset
        </Button>
      </div>

      <LivePreview prefs={prefs} />
    </div>
  );
}
