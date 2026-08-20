/**
 * Design tokens — TypeScript mirror of the CSS @theme block in globals.css.
 *
 * Components should consume tokens via Tailwind classes (bg-bg, text-foreground, etc.)
 * whenever possible. This file exists for:
 *  - JS-driven values (e.g. dynamic font-size percentages, motion-duration props)
 *  - type-safe constants for API/component props that need token awareness
 *  - the learnability/accessibility panel's live-preview logic
 */

/* ── Colors ── */
export const colors = {
  bg: "var(--color-bg)",
  bgElevated: "var(--color-bg-elevated)",
  bgMuted: "var(--color-bg-muted)",

  foreground: "var(--color-foreground)",
  foregroundMuted: "var(--color-foreground-muted)",
  foregroundSubtle: "var(--color-foreground-subtle)",

  accent: "var(--color-accent)",
  accentHover: "var(--color-accent-hover)",
  accentSubtle: "var(--color-accent-subtle)",

  success: "var(--color-success)",
  successSubtle: "var(--color-success-subtle)",

  warning: "var(--color-warning)",
  warningSubtle: "var(--color-warning-subtle)",

  error: "var(--color-error)",
  errorSubtle: "var(--color-error-subtle)",

  streak: "var(--color-streak)",
  streakGlow: "var(--color-streak-glow)",
  energy: "var(--color-energy)",
  energyFull: "var(--color-energy-full)",
  gem: "var(--color-gem)",
  gemSubtle: "var(--color-gem-subtle)",

  border: "var(--color-border)",
  borderStrong: "var(--color-border-strong)",

  highContrast: {
    bg: "var(--color-hc-bg)",
    foreground: "var(--color-hc-foreground)",
    border: "var(--color-hc-border)",
    accent: "var(--color-hc-accent)",
  },
} as const;

/* ── Typography ── */
export const typography = {
  fontSans: "var(--font-sans)",
  fontMono: "var(--font-mono)",
  baseSize: 18, // px — spec minimum for body text
} as const;

/* ── Spacing & targets ── */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const targets = {
  min: 44,      // WCAG minimum
  default: 56,  // spec default for primary actions
} as const;

/* ── Motion ── */
export const motion = {
  fast: 150,
  normal: 250,
  slow: 400,
  easeOut: "cubic-bezier(0.2, 0.0, 0.0, 1.0)",
} as const;

/* ── Border radius ── */
export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

/* ── Accessibility helpers ── */
export const fontSizes = [16, 18, 20, 22, 24, 26, 28, 30] as const;
export type FontSize = (typeof fontSizes)[number];

export const contrastModes = ["default", "highContrast"] as const;
export type ContrastMode = (typeof contrastModes)[number];

export const motionModes = ["default", "reduced"] as const;
export type MotionMode = (typeof motionModes)[number];
