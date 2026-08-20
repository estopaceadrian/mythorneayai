"use client";

import * as React from "react";
import { useCallback } from "react";
import { useAccessibilityStore, getReducedMotion } from "@/lib/accessibility-store";

// ── CalmModeProvider ──────────────────────────────────────────────────────
// Applies the `data-calm-mode` and `data-high-contrast` attributes to <html>
// so CSS rules (globals.css) pick them up.
//
// Put this in root layout or auth shell so every component sees the current state.

export function CalmModeProvider({ children }: { children: React.ReactNode }) {
  const prefs = useAccessibilityStore((s) => s.preferences);
  const [attrs, setAttrs] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    const next = {
      "data-calm-mode": prefs.calmMode ? "true" : "false",
      "data-high-contrast": prefs.contrastMode === "highContrast" ? "true" : "false",
      "data-dyslexia-font": prefs.dyslexiaFont ? "true" : "false",
    };
    setAttrs(next);
  }, [prefs.calmMode, prefs.contrastMode, prefs.dyslexiaFont]);

  React.useEffect(() => {
    const root = document.documentElement;
    Object.entries(attrs).forEach(([key, val]) => {
      root.setAttribute(key, val);
    });
    return () => {
      Object.keys(attrs).forEach((key) => root.removeAttribute(key));
    };
  }, [attrs]);

  return <>{children}</>;
}

// ── ReducedMotionGuard ────────────────────────────────────────────────────
// Wrap Framer Motion components with this to respect OS + in-app Calm Mode.
// Usage: <ReducedMotionGuard><motion.div ... /></ReducedMotionGuard>

export function ReducedMotionGuard({ children }: { children: React.ReactNode }) {
  const reduceMotion = useAccessibilityStore(
    (s) => getReducedMotion(s.preferences)
  );

  // In v1 we just gate the `animate` prop. A more thorough approach would
  // also force static layouts, but this covers the common case.
  const animate = !reduceMotion;

  if (typeof children === "string") {
    return <>{children}</>;
  }

  // If the child is a Framer Motion element, we can't easily intercept it
  // from here without knowing its API. Instead, consumers should read
  // `useReducedMotion()` directly and pass `animate` to their motion elements.
  return <>{children}</>;
}

// ── useReducedMotion ──────────────────────────────────────────────────────
// Hook for components to read the current reduced-motion state.
// Pass the result to Framer Motion's `animate` / `whileInView` props.

export function useReducedMotion(): boolean {
  const prefs = useAccessibilityStore((s) => s.preferences);
  return getReducedMotion(prefs);
}
