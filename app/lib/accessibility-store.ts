import { create } from "zustand";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Accessibility preferences store — "How I Learn Best"
// Built first because every component consumes it.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type ContrastMode = "default" | "highContrast";
export type MotionMode = "default" | "reduced";
export type AACMode = "off" | "symbols" | "symbolsLarge";
export type InputMode = "default" | "sequentialScan";
export type PacingMode = "default" | "noTimers";

export interface AccessibilityPreferences {
  // Reading support
  fontSize: number;            // px (16-30 range from design-tokens)
  fontScalePct: number;        // 100-150% slider
  dyslexiaFont: boolean;       // toggle lexend-atkinson preference
  lineSpacing: number;         // multiplier, 1.0-2.0

  // Listening support
  textToSpeech: boolean;
  narrationSpeed: number;      // 0.5 - 2.0x

  // Visual support
  contrastMode: ContrastMode;
  reduceAnimation: boolean;
  reduceBackgroundPattern: boolean;

  // Master toggle
  calmMode: boolean;           // combines reduced motion + reduced sound + simplified visuals

  // AAC support
  aacMode: AACMode;

  // Pacing
  pacing: PacingMode;

  // Input mode (future-proofed)
  inputMode: InputMode;

  // Calm mode composite flags (derived, but persisted as their own keys for clarity)
  reducedMotion: boolean;
  reducedSound: boolean;
  simplifiedVisuals: boolean;
}

const defaultPreferences: AccessibilityPreferences = {
  fontSize: 18,
  fontScalePct: 100,
  dyslexiaFont: false,
  lineSpacing: 1.5,

  textToSpeech: false,
  narrationSpeed: 1.0,

  contrastMode: "default",
  reduceAnimation: false,
  reduceBackgroundPattern: false,

  calmMode: false,
  aacMode: "off",
  pacing: "default",
  inputMode: "default",

  reducedMotion: false,
  reducedSound: false,
  simplifiedVisuals: false,
};

export type AccessibilityStore = {
  preferences: AccessibilityPreferences;
  setPreference: <K extends keyof AccessibilityPreferences>(
    key: K,
    value: AccessibilityPreferences[K]
  ) => void;
  setPreferences: (partial: Partial<AccessibilityPreferences>) => void;
  toggleCalmMode: () => void;
  resetToDefaults: () => void;
};

export const useAccessibilityStore = create<AccessibilityStore>()((set) => ({
  preferences: { ...defaultPreferences },

  setPreference: <K extends keyof AccessibilityPreferences>(
    key: K,
    value: AccessibilityPreferences[K]
  ) =>
    set((state) => ({
      preferences: { ...state.preferences, [key]: value },
    })),

  setPreferences: (partial: Partial<AccessibilityPreferences>) =>
    set((state) => ({
      preferences: { ...state.preferences, ...partial },
    })),

  toggleCalmMode: () =>
    set((state) => {
      const next = !state.preferences.calmMode;
      return {
        preferences: {
          ...state.preferences,
          calmMode: next,
          reducedMotion: next,
          reducedSound: next,
          simplifiedVisuals: next,
        },
      };
    }),

  resetToDefaults: () =>
    set({ preferences: { ...defaultPreferences } }),
}));

// Derived: does the current user want reduced motion?
export function getReducedMotion(prefs: AccessibilityPreferences): boolean {
  return prefs.calmMode || prefs.reduceAnimation;
}

// Derived: should the document have the calm-mode data attribute?
export function getCalmModeDataAttr(
  prefs: AccessibilityPreferences
): Record<string, string> {
  return {
    "data-calm-mode": prefs.calmMode ? "true" : "false",
    "data-high-contrast":
      prefs.contrastMode === "highContrast" ? "true" : "false",
  };
}
