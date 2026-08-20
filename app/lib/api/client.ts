/** @internal */
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

/**
 * API client — typed fetch layer against the FastAPI backend.
 *
 * When NEXT_PUBLIC_API_BASE_URL is unset (local dev without backend), this falls
 * back to the mock layer below so every screen is clickable before the backend
 * is up. When the env var is set, real fetch calls go to the FastAPI backend.
 * If the backend is unreachable, each method falls back to mock data so the UI
 * keeps working.
 *
 * Usage:
 *   import { api } from "@/lib/api/client";
 *   const user = await api.users.get("student-001");
 */

import * as mocks from "./mocks";
import type {
  UserStateDto,
  AccessibilityPreferencesDto,
  LessonPathDto,
  LessonDto,
  ModuleDto,
  ModuleDetailDto,
  LessonAttemptResponse,
  LessonCompletionResponse,
  DailyQuestsDto,
  LeaderboardDto,
  PortfolioDto,
} from "../../types/api";

function mockFor(path: string, init?: RequestInit): unknown | null {
  const [pathname, query] = path.split("?");
  const params = new URLSearchParams(query ?? "");
  const method = (init?.method ?? "GET").toUpperCase();

  const userMatch = pathname.match(/^\/users\/([^/]+)$/);
  if (userMatch) return mocks.getUserState(userMatch[1]);

  const prefsMatch = pathname.match(/^\/users\/([^/]+)\/preferences$/);
  if (prefsMatch) {
    if (method === "PUT") {
      try {
        return JSON.parse(String(init?.body ?? "{}"));
      } catch {
        return mocks.getAccessibilityPreferences(prefsMatch[1]);
      }
    }
    return mocks.getAccessibilityPreferences(prefsMatch[1]);
  }

  if (pathname === "/modules") return mocks.getModules();

  const moduleMatch = pathname.match(/^\/modules\/([^/]+)$/);
  if (moduleMatch) return mocks.getModuleDetail(moduleMatch[1]);

  if (pathname === "/lessons/path") {
    const band = (params.get("gradeBand") as "k-5" | "6-8" | "9-12") ?? "9-12";
    return mocks.getLessonPath(band);
  }

  const lessonMatch = pathname.match(/^\/lessons\/([^/]+)$/);
  if (lessonMatch) return mocks.getLesson(lessonMatch[1]);

  const attemptMatch = pathname.match(/^\/lessons\/([^/]+)\/attempt$/);
  if (attemptMatch) {
    return mocks.submitLessonAttempt(
      attemptMatch[1],
      params.get("stepId") ?? "",
      params.get("optionId") ?? "",
    );
  }

  const completeMatch = pathname.match(/^\/lessons\/([^/]+)\/complete$/);
  if (completeMatch) return mocks.completeLesson(completeMatch[1]);

  if (pathname === "/quests/daily") return mocks.getDailyQuests();

  const questComplete = pathname.match(/^\/quests\/([^/]+)\/complete$/);
  if (questComplete) return mocks.completeQuest(questComplete[1]);

  if (pathname === "/leaderboard") {
    const mode = params.get("mode");
    const resolved =
      mode === "class" || mode === "friendly" || mode === "personal" ? mode : "personal";
    return mocks.getLeaderboard(resolved);
  }

  const portfolioMatch = pathname.match(/^\/portfolio\/([^/]+)$/);
  if (portfolioMatch) return mocks.getPortfolio(portfolioMatch[1]);

  return null;
}

async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    const fallback = mockFor(path, init);
    if (fallback) return fallback as T;
    throw new Error(`Cannot reach backend at ${url} and no mock available for ${path}`);
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const fallback = mockFor(path, init);
    if (fallback) {
      console.warn(`[api] backend returned ${res.status} for ${path}, using mock fallback`);
      return fallback as T;
    }
    throw new Error(`API error ${res.status} ${res.statusText}: ${body.slice(0, 500)}`);
  }
  return res.json() as Promise<T>;
}

// ── API client object ─────────────────────────────────────────────────────────

export const api = {
  users: {
    async get(id: string): Promise<UserStateDto> {
      return fetchApi<UserStateDto>(`/users/${id}`);
    },

    async getPreferences(id: string): Promise<AccessibilityPreferencesDto> {
      return fetchApi<AccessibilityPreferencesDto>(`/users/${id}/preferences`);
    },

    async putPreferences(
      id: string,
      prefs: AccessibilityPreferencesDto,
    ): Promise<AccessibilityPreferencesDto> {
      const url = `/users/${id}/preferences`;
      let res: Response;
      try {
        res = await fetch(`${BASE_URL}${url}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(prefs),
        });
      } catch {
        return prefs; // offline: return what was submitted
      }
      if (!res.ok) {
        const fallback = prefs;
        console.warn(`[api] PUT ${url} returned ${res.status}, using fallback`);
        return fallback;
      }
      return res.json() as Promise<AccessibilityPreferencesDto>;
    },
  },

  lessons: {
    async getPath(gradeBand: "k-5" | "6-8" | "9-12"): Promise<LessonPathDto> {
      return fetchApi<LessonPathDto>(`/lessons/path?gradeBand=${gradeBand}`);
    },

    async get(id: string): Promise<LessonDto> {
      return fetchApi<LessonDto>(`/lessons/${id}`);
    },

    async submitAttempt(
      lessonId: string,
      stepId: string,
      optionId: string,
    ): Promise<LessonAttemptResponse> {
      const params = new URLSearchParams({ stepId, optionId });
      return fetchApi<LessonAttemptResponse>(
        `/lessons/${lessonId}/attempt?${params}`,
      );
    },

    async complete(lessonId: string): Promise<LessonCompletionResponse> {
      return fetchApi<LessonCompletionResponse>(
        `/lessons/${lessonId}/complete`,
        { method: "POST" },
      );
    },
  },

  modules: {
    async list(): Promise<ModuleDto[]> {
      return fetchApi<ModuleDto[]>("/modules");
    },

    async get(id: string): Promise<ModuleDetailDto> {
      return fetchApi<ModuleDetailDto>(`/modules/${id}`);
    },
  },

  quests: {
    async getDaily(): Promise<DailyQuestsDto> {
      return fetchApi<DailyQuestsDto>("/quests/daily");
    },

    async complete(questId: string): Promise<{ success: boolean; gemsEarned: number; xpEarned: number }> {
      return fetchApi(`/quests/${questId}/complete`, { method: "POST" });
    },
  },

  leaderboard: {
    async get(
      mode: "personal" | "class" | "friendly",
    ): Promise<LeaderboardDto> {
      return fetchApi<LeaderboardDto>(`/leaderboard?mode=${mode}`);
    },
  },

  achievements: {
    async get(userId: string) {
      return mocks.getAchievements(userId);
    },
  },

  portfolio: {
    async get(userId: string): Promise<PortfolioDto> {
      return fetchApi<PortfolioDto>(`/portfolio/${userId}`);
    },
  },
};

// ── TypeScript helpers ────────────────────────────────────────────────────────

export type ApiClient = typeof api;
