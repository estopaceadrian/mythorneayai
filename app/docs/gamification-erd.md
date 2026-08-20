# JobReady gamification ERD

Data model for rewards: XP and level, energy (not lives), gems, streaks, daily quests, achievements, and opt-in leaderboards. Built for K–12 students with IDD — progress is logged; failure is not a public score.

Source: `app/types/api.ts` (`UserGamification`, `QuestDto`, `AchievementDto`, `LeaderboardDto`) and mock Alex Rivera in `app/lib/user-store.ts`.

Example `reward_account` (Alex): **2,450 XP**, **level 8**, **3 / 5 energy**, **12-day streak**, **47 gems**.

---

## Entity relationship diagram

Crow's foot: `||` one, `|o` zero-or-one, `|{` one-or-more, `}o` zero-or-more.

### Overview

```
                              +------------------+
                              |      user        |
                              +--------+---------+
                                       |
          +----------------------------+----------------------------+
          |              |             |             |              |
         1:1            1:N           1:N           1:N            1:0..1
          |              |             |             |              |
          v              v             v             v              v
+---------+--------+  reward_event  energy_event  streak_day  leaderboard_opt_in
| reward_account   |       |             |             |
+------------------+       +------+------+             |
                                  |                    |
                                  v                    |
                      (credits reward_account) <-------+

          +----------------------------+----------------------------+
          |              |             |             |              |
         1:N            1:N           1:N           1:N            1:N
          |              |             |             |              |
          v              v             v             v              v
   user_achievement  quest_progress  leaderboard_  skill_xp   lesson_attempt
                          |            entry                       quiz_attempt
                          |              |
                          v              v
                     quest (catalog)  leaderboard_week
   achievement (catalog)
```

### Reward account (1:1 with student)

```
+---------------------------+       1:1       +------------------------------+
| user                      |-----------------| reward_account               |
|---------------------------|                 |------------------------------|
| PK  id                    |                 | PK FK user_id                |
|     name                  |                 |     xp                       |
|     email                 |                 |     lifetime_xp              |
|     role                  |                 |     level                    |
|     grade_band            |                 |     xp_to_next               |
+------------+--------------+                 |     xp_this_week             |
             |                                |     streak                   |
             |                                |     streak_freeze            |
             |                                |     energy            (0-5)  |
             |                                |     gems                     |
             |                                |     current_lesson_id        |
             |                                +--------------+---------------+
             |                                               |
             | 1:N                                           | 1:N
             |                                               |
             +----------------------+------------------------+
                                    |
         +--------------------------+--------------------------+
         |                          |                          |
         v                          v                          v
+--------------------+   +--------------------+   +----------------------+
| reward_event       |   | energy_event       |   | streak_day           |
|--------------------|   |--------------------|   |----------------------|
| PK  id             |   | PK  id             |   | PK  id               |
| FK  user_id        |   | FK  user_id        |   | FK  user_id          |
|     source_type    |   |     delta          |   |     local_date       |
|     source_id      |   |     reason         |   |     practiced        |
|     xp_delta       |   |     energy_after   |   |     freeze_used      |
|     gems_delta     |   |     created_at     |   |     school_tz        |
|     energy_delta   |   +--------------------+   +----------------------+
|     reason         |                            UK (user_id, local_date)
|     created_at     |
+--------------------+
```

`reward_account` holds balances. `reward_event` and `energy_event` are the ledger. `streak_day` is one row per school-local calendar day practiced.

### Catalog vs earned

```
+----------------------+          +------------------------+
| achievement          |          | quest                  |
|----------------------|          |------------------------|
| PK  id               |          | PK  id                 |
| UK  slug             |          |     title              |
|     name             |          |     description        |
|     description      |          |     goal               |
|     icon             |          |     reward_type        |
|     goal             |          |     reward_amount      |
|     grade_band_min   |          +-----------+------------+
+----------+-----------+                      |
           | 1                                | 1
           |                                  |
           | N                                | N   UK (user_id, quest_id, for_date)
           v                                  v
+------------------------+        +------------------------+
| user_achievement       |        | quest_progress         |
|------------------------|        |------------------------|
| PK  id                 |        | PK  id                 |
| FK  user_id            |        | FK  user_id            |
| FK  achievement_id     |        | FK  quest_id           |
|     progress           |        |     for_date           |
|     unlocked           |        |     progress           |
|     unlocked_at        |        |     completed          |
+------------------------+        |     completed_at       |
UK (user_id, achievement_id)      +------------------------+

+------------------------+        +------------------------+
| leaderboard_opt_in     |        | leaderboard_week       |
|------------------------|        |------------------------|
| PK FK user_id    1:0..1|        | PK  week_of            |
|     mode               |        | PK  mode               |
|     opted_in           |        +-----------+------------+
|     opted_in_at        |                    | 1
+------------------------+                    |
        |                                     | N
        | only if opted_in = true             v
        |                         +------------------------+
        +------------------------>| leaderboard_entry      |
                                  |------------------------|
                                  | PK  id                 |
                                  | FK  user_id            |
                                  | FK  week_of, mode      |
                                  |     xp_this_week       |
                                  |     streak             |
                                  |     rank (computed)    |
                                  +------------------------+
                                  UK (week_of, user_id, mode)
```

### What writes rewards

```
+----------------------+   +----------------------+   +----------------------+
| lesson_attempt       |   | quiz_attempt         |   | quest_progress       |
|----------------------|   |----------------------|   |----------------------|
| PK  id               |   | PK  id               |   | (see catalog)        |
| FK  user_id          |   | FK  user_id          |   | reward_type:         |
|     lesson_id        |   |     item_id          |   |   gems | xp |        |
|     step_id          |   |     percent          |   |   energy |           |
|     xp_earned        |   |     passed           |   |   streak_freeze      |
|     gems_earned      |   +----------+-----------+   +----------+-----------+
+----------+-----------+              |                          |
           |                          |                          |
           +--------------------------+--------------------------+
                                      |
                                      v
                         +----------------------+
                         | reward_event         |
                         | xp / gems / energy   |
                         +----------+-----------+
                                    | may credit
                                    v
                         +----------------------+
                         | skill_xp             |
                         |----------------------|
                         | PK  id               |
                         | FK  user_id          |
                         |     skill_name       |
                         |     xp               |
                         |     xp_goal          |
                         +----------------------+
                         UK (user_id, skill_name)
                         portfolio, grade band 9-12
```

### Cardinality notes

- `reward_account` is **1:1** with `user`. It holds balances; `reward_event` and `energy_event` are the ledger.
- `streak_day` is **one row per calendar day** the student practiced (`unique(user_id, local_date)`).
- `achievement` 1—N `user_achievement`; `quest` 1—N `quest_progress` per day (`unique(user_id, quest_id, for_date)`).
- `leaderboard_entry` exists only if `leaderboard_opt_in.opted_in` is true.

---

## Reward loop

Energy is **effort left**, not lives lost. Completing practice can restore energy. Running out of energy pauses new attempts; it does not publish a fail. Hearts as a punishment currency are out of scope for IDD cohorts.

| Trigger | XP | Gems | Energy | Other |
| --- | --- | --- | --- | --- |
| Correct lesson step | `step.xp_reward` (often 10) | +1 if correct | unchanged | hint after 2 misses; no public fail |
| Finish lesson | sum of steps | from completion | +1 (cap 5) | may unlock achievement; may level up |
| Pass module quiz (≥80%) | challenge XP | optional | unchanged | keep highest percent; 3 attempts / 24h |
| Complete daily quest | if `reward_type=xp` | if `reward_type=gems` | if `reward_type=energy` | or `streak_freeze` token |
| Practice on a new calendar day | unchanged | unchanged | unchanged | `streak_day` insert; streak +1 or freeze used |

**Level curve (in store today):** on overflow past `xp_to_next`, level +1 and the threshold becomes `round(xp_to_next × 1.2)`. Remainder XP carries. Persist both in-level `xp` and `lifetime_xp` on `reward_event` so a teacher can audit.

**Quest rewards:** `reward_type` is `gems` | `xp` | `energy` | `streak_freeze`. Daily quests reset on `quest_progress.for_date`, not on a rolling 24h clock, so time zones stay school-local.

---

## Tables to persist (FastAPI)

The frontend holds a denormalized snapshot. These tables are what the backend should own so K–5 and 9–12 share one `reward_account`.

| Table | PK | FKs / uniques | Columns |
| --- | --- | --- | --- |
| `reward_account` | `user_id` | 1:1 user | `xp`, `lifetime_xp`, `level`, `xp_to_next`, `xp_this_week`, `streak`, `streak_freeze`, `energy` (0–5), `gems`, `current_lesson_id` |
| `reward_event` | `id` | `user_id`, `source_type`, `source_id` | `xp_delta`, `gems_delta`, `energy_delta`, `created_at`, `reason` |
| `energy_event` | `id` | `user_id` | `delta`, `reason` (`spend` \| `refill` \| `quest` \| `lesson`), `created_at`, `energy_after` |
| `streak_day` | `id` | unique(`user_id`, `local_date`) | `practiced`, `freeze_used`, `school_tz` |
| `achievement` | `id` | `slug` unique | `name`, `description`, `icon`, `goal`, `grade_band_min` |
| `user_achievement` | `id` | unique(`user_id`, `achievement_id`) | `progress`, `unlocked`, `unlocked_at` |
| `quest` | `id` | active-on date range | `title`, `description`, `goal`, `reward_type`, `reward_amount` |
| `quest_progress` | `id` | unique(`user_id`, `quest_id`, `for_date`) | `progress`, `completed`, `completed_at` |
| `leaderboard_opt_in` | `user_id` | 1:1 user | `mode` (`personal` \| `class` \| `friendly`), `opted_in`, `opted_in_at` |
| `leaderboard_entry` | `id` | unique(`week_of`, `user_id`, `mode`) | `xp_this_week`, `streak`, `rank` (computed) |
| `skill_xp` | `id` | unique(`user_id`, `skill_name`) | `xp`, `xp_goal` (portfolio, 9–12) |

Do **not** store a `fail_count` on the student. `lesson_attempt` already has attempts used per step. Summing that into a student-level fail score would leak into teacher walls and leaderboards. Keep misses on the attempt row only.

---

## IDD rules (same tables, different visibility)

| Band | Show in UI | Hide or default off |
| --- | --- | --- |
| K–2 / 3–5 | Energy pips, today’s streak, one badge at a time | Weekly XP, class rank, quiz grade percents |
| 6–8 | XP bar, gems, daily quests, badges | Friendly league unless guardian opts in |
| 9–12 | Full `reward_account`, module quiz %, portfolio skill XP | Class rank still opt-in; no shame board |

**Energy cap 5.** `session_max_minutes` on the support plan should stop a sitting before energy hits 0 when possible. Refill on lesson complete, not on waiting out a timer that a student with IDD cannot parse.

**Streak freeze.** A freeze token is a quest reward. Using it writes `streak_day.freeze_used = true` for that local date so a missed school day does not reset a 12-day streak. Teachers must not see freeze use as cheating.
