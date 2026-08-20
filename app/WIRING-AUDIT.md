# Wiring Audit — JobReady App (2026-08-15)

## What's wired
- `app/page.tsx` — StudentHome: `api.lessons.getPath()` ✓, gamification header, lesson path rail
- `app/quests/page.tsx` — `api.quests.getDaily()` ✓, quest completion mutates store
- `app/leaderboard/page.tsx` — `api.leaderboard.get()` ✓, three modes, opt-in dialog
- `lib/api/client.ts` + `lib/api/mocks/index.ts` — full mock layer (users, lessons, quests, leaderboard, achievements, portfolio)
- `types/api.ts` — full contract including PortfolioDto, WorkExperienceDto
- `components/lesson-player.tsx` — `LessonPlayer` component complete, but no route consumes it
- `lib/accessibility-store.ts`, `lib/user-store.ts` — Zustand stores complete

## What's stub / missing
- `app/accessibility-settings/page.tsx` — reads prefs from Zustand only; no `api.users.getPreferences/putPreferences`
- `app/teacher/page.tsx` — static cohorts, no API
- `app/lesson/[id]/page.tsx` — missing; `LessonPlayer` has no route
- `app/profile/page.tsx` — missing; `api.portfolio.get()` exists but unused
- Calm-mode DOM attrs — `CalmModeProvider` exists but not rendered in root layout; `useReducedMotion()` not used in animated components

## Priority order
1. Wire accessibility-settings to `api.users.getPreferences/putPreferences`
2. Add `app/lesson/[id]/page.tsx` consuming `LessonPlayer` + `api.lessons.get/submitAttempt/complete`
3. Wire quests completion to API, leaderboard personal mode to gamification store
4. Add `app/profile/page.tsx` (portfolio / skill tree) wired to `api.portfolio.get()`
5. Teacher dashboard fidelity pass (mock API shape, per-cohort accessibility breakdown)
6. Calm-mode wiring completeness (render provider in root layout, useReducedMotion in animated components)
