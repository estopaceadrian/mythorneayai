import { create } from "zustand";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// User state store — current authenticated user + gamification snapshot
// Stubs out what the FastAPI backend will eventually own.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type UserRole = "student" | "teacher" | "parent" | "admin";
export type GradeBand = "k-5" | "6-8" | "9-12";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  gradeBand: GradeBand | null;
  avatarUrl: string | null;
}

export interface GamificationSnapshot {
  xp: number;
  xpThisWeek: number;
  level: number;
  xpToNext: number;
  streak: number;
  streakFreezeActive: boolean;
  energy: number;            // 0-5, the reframed "hearts" system
  gems: number;
  achievements: Achievement[];
  currentLessonId: string | null;
  currentLessonProgress: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt: string | null;
  progress?: number;
  goal?: number;
}

export type UserStore = {
  user: User | null;
  gamification: GamificationSnapshot | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setGamification: (snapshot: GamificationSnapshot | null) => void;
  updateGamification: (partial: Partial<GamificationSnapshot>) => void;
  addXP: (amount: number) => void;
  addGems: (amount: number) => void;
  adjustEnergy: (delta: number) => void;
  extendStreak: () => void;
  setStreakFreeze: (active: boolean) => void;
  unlockAchievement: (id: string) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
};

const mockUser: User = {
  id: "student-001",
  name: "Alex Rivera",
  email: "alex.rivera@example.org",
  role: "student",
  gradeBand: "9-12",
  avatarUrl: null,
};

const mockGamification: GamificationSnapshot = {
  xp: 2450,
  xpThisWeek: 980,
  level: 8,
  xpToNext: 3000,
  streak: 12,
  streakFreezeActive: false,
  energy: 3,
  gems: 47,
  achievements: [
    {
      id: "first-lesson",
      name: "First Steps",
      description: "Completed your first lesson",
      icon: "star",
      unlocked: true,
      unlockedAt: "2026-08-01T09:00:00Z",
    },
    {
      id: "streak-7",
      name: "One Week Strong",
      description: "7-day streak",
      icon: "flame",
      unlocked: true,
      unlockedAt: "2026-08-05T09:00:00Z",
    },
    {
      id: "streak-10",
      name: "10-Day Streak",
      description: "Maintained a 10-day streak",
      icon: "trophy",
      unlocked: true,
      unlockedAt: "2026-08-08T09:00:00Z",
    },
    {
      id: "asking-help",
      name: "Asking for Help Pro",
      description: "Completed 5 workplace-communication lessons",
      icon: "chat",
      unlocked: false,
      unlockedAt: null,
      progress: 3,
      goal: 5,
    },
    {
      id: "retail-module",
      name: "Retail Ready",
      description: "Completed the retail job simulation module",
      icon: "store",
      unlocked: false,
      unlockedAt: null,
      progress: 0,
      goal: 1,
    },
  ],
  currentLessonId: "lesson-communication-003",
  currentLessonProgress: 0.47,
};

export const useUserStore = create<UserStore>()((set) => ({
  user: mockUser,
  gamification: mockGamification,
  isLoading: false,

  setUser: (user: User | null) => set({ user }),

  setGamification: (snapshot: GamificationSnapshot | null) =>
    set({ gamification: snapshot }),

  updateGamification: (partial: Partial<GamificationSnapshot>) =>
    set((state) => ({
      gamification: state.gamification
        ? { ...state.gamification, ...partial }
        : null,
    })),

  addXP: (amount: number) =>
    set((state) => {
      if (!state.gamification) return state;
      const newXP = state.gamification.xp + amount;
      const leveledUp = newXP >= state.gamification.xpToNext;
      const overflow = leveledUp
        ? newXP - state.gamification.xpToNext
        : 0;
      return {
        gamification: {
          ...state.gamification,
          xp: leveledUp ? overflow : newXP,
          level: leveledUp
            ? state.gamification.level + 1
            : state.gamification.level,
          xpToNext: leveledUp
            ? Math.round(state.gamification.xpToNext * 1.2)
            : state.gamification.xpToNext,
        },
      };
    }),

  addGems: (amount: number) =>
    set((state) => ({
      gamification: state.gamification
        ? {
            ...state.gamification,
            gems: state.gamification.gems + amount,
          }
        : null,
    })),

  adjustEnergy: (delta: number) =>
    set((state) => ({
      gamification: state.gamification
        ? {
            ...state.gamification,
            energy: Math.max(0, Math.min(5, state.gamification.energy + delta)),
          }
        : null,
    })),

  extendStreak: () =>
    set((state) => ({
      gamification: state.gamification
        ? { ...state.gamification, streak: state.gamification.streak + 1 }
        : null,
    })),

  setStreakFreeze: (active: boolean) =>
    set((state) => ({
      gamification: state.gamification
        ? { ...state.gamification, streakFreezeActive: active }
        : null,
    })),

  unlockAchievement: (id: string) =>
    set((state) => ({
      gamification: state.gamification
        ? {
            ...state.gamification,
            achievements: state.gamification.achievements.map((a) =>
              a.id === id
                ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() }
                : a
            ),
          }
        : null,
    })),

  setLoading: (loading: boolean) => set({ isLoading: loading }),

  reset: () =>
    set({
      user: null,
      gamification: null,
      isLoading: false,
    }),
}));
