/**
 * API types — TypeScript types for the assumed FastAPI backend.
 *
 * These mirror the API contract from Section 9 of the spec.
 * Components should consume these types, not ad-hoc inline shapes.
 */

// ── User & profile ──────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "student" | "teacher" | "parent" | "admin";
  gradeBand: "k-5" | "6-8" | "9-12" | null;
  avatarUrl: string | null;
}

export interface UserGamification {
  xp: number;
  level: number;
  xpToNext: number;
  streak: number;
  streakFreezeActive: boolean;
  energy: number;         // 0-5, reframed "hearts"
  gems: number;
  achievements: AchievementDto[];
  currentLessonId: string | null;
  currentLessonProgress: number;
}

export interface UserStateDto {
  profile: UserProfile;
  gamification: UserGamification;
}

// ── Accessibility preferences ───────────────────────────────────────────────

export type ContrastModeApi = "default" | "highContrast";
export type AACModeApi = "off" | "symbols" | "symbolsLarge";
export type PacingModeApi = "default" | "noTimers";
export type InputModeApi = "default" | "sequentialScan";

export interface AccessibilityPreferencesDto {
  fontSize: number;
  fontScalePct: number;
  dyslexiaFont: boolean;
  lineSpacing: number;
  textToSpeech: boolean;
  narrationSpeed: number;
  contrastMode: ContrastModeApi;
  reduceAnimation: boolean;
  reduceBackgroundPattern: boolean;
  calmMode: boolean;
  aacMode: AACModeApi;
  pacing: PacingModeApi;
  inputMode: InputModeApi;
  reducedMotion: boolean;
  reducedSound: boolean;
  simplifiedVisuals: boolean;
}

// ── Lessons ─────────────────────────────────────────────────────────────────

export type InteractionType = "multiple-choice" | "sequencing" | "scenario";

export interface ChoiceOptionDto {
  id: string;
  text: string;
  symbol?: string;
  icon?: string;
  isCorrect?: boolean;
}

export interface LessonStepDto {
  id: string;
  type: InteractionType;
  prompt: string;
  promptAudio?: string;
  icon?: string;
  options?: ChoiceOptionDto[];
  sequenceItems?: string[];
  correctAnswer?: string | number;
  explanation?: string;
  hint?: string;
  xpReward?: number;
}

export interface LessonDto {
  id: string;
  title: string;
  description: string;
  category: string;
  gradeBand: "k-5" | "6-8" | "9-12";
  steps: LessonStepDto[];
  totalXp: number;
  skillPracticed: string;
  order: number;           // position on the path
  prerequisiteId?: string; // unlocks after completing this lesson
  locked: boolean;
  moduleId?: string;       // parent module, e.g. "math-1"
}

export type ModuleStatus = "in-progress" | "complete" | "not-started" | "locked";

export type CourseItemKind = "video" | "reading" | "practice" | "lab" | "quiz";
export type CourseItemStatus = "complete" | "current" | "upcoming";
export type CourseUnitStatus = "complete" | "current" | "upcoming" | "locked";

export interface CourseItemDto {
  id: string;
  title: string;
  kind: CourseItemKind;
  minutes: number;
  status: CourseItemStatus;
  lessonId?: string;
  grade?: string;
}

export interface CourseSectionDto {
  id: string;
  title: string;
  complete?: boolean;
  items: CourseItemDto[];
}

export interface CourseUnitDto {
  id: string;
  number: number;
  title: string;
  status: CourseUnitStatus;
  description: string;
  objectives: string[];
  videosLeftMin: number;
  readingsLeftMin: number;
  practiceDone: boolean;
  sections: CourseSectionDto[];
}

export interface ModuleDto {
  id: string;
  title: string;
  category: string;
  description: string;
  status: ModuleStatus;
  progress: number;
  currentLessonId: string | null;
  currentUnitId?: string | null;
  lessonCount: number;
  completedCount: number;
  nextTitle?: string;
  nextKind?: string;
  minutesLeft?: number;
  units?: CourseUnitDto[];
  programIndex?: number;
  programTotal?: number;
  nextCourseId?: string;
  nextCourseTitle?: string;
}

export interface ModuleDetailDto {
  module: ModuleDto;
  lessons: LessonDto[];
}

export interface LessonPathDto {
  gradeBand: "k-5" | "6-8" | "9-12";
  lessons: LessonDto[];
}

// ── Attempt / completion ────────────────────────────────────────────────────

export interface LessonAttemptResponse {
  success: boolean;
  correct: boolean;
  explanation?: string;
  attemptsUsed: number;
  xpEarned: number;
  gemsEarned: number;
}

export interface LessonCompletionResponse {
  success: boolean;
  xpEarned: number;
  gemsEarned: number;
  achievementsUnlocked: string[];
  newLevel: number | null;
  energyDelta: number;
}

// ── Quests ───────────────────────────────────────────────────────────────────

export interface QuestDto {
  id: string;
  title: string;
  description: string;
  progress: number;       // 0-100
  goal: number;
  reward: string;         // e.g. "20 gems"
  rewardType: "gems" | "xp" | "hearts" | "streakFreeze";
  rewardAmount: number;
  completed: boolean;
  dueDate?: string;       // ISO date for time-boxed quests
}

export interface DailyQuestsDto {
  date: string;
  quests: QuestDto[];
  totalAvailable: number;
}

// ── Leaderboard ──────────────────────────────────────────────────────────────

export type LeaderboardMode = "personal" | "class" | "friendly";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  xpThisWeek: number;
  streak: number;
  avatarUrl?: string;
}

export interface LeaderboardDto {
  mode: LeaderboardMode;
  weekOf: string;         // ISO date
  entries: LeaderboardEntry[];
  classGoal?: number;     // for class challenge mode
  classProgress?: number; // for class challenge mode
  isOptedIn?: boolean;    // for friendly league
}

// ── Achievements ─────────────────────────────────────────────────────────────

export interface AchievementDto {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt: string | null;
  progress?: number;
  goal?: number;
}

// ── Portfolio (grades 9-12) ──────────────────────────────────────────────────

export interface PortfolioSkill {
  category: string;
  skills: string[];
  proficiency: "intro" | "practicing" | "confident" | "ready";
  lessonsCompleted: number;
  lastPracticed?: string;
}

export interface SkillXpDto {
  name: string;
  xp: number;
  xpGoal: number;
}

export interface PortfolioDto {
  userId: string;
  gradeBand: "9-12";
  skills: PortfolioSkill[];
  skillProgress: SkillXpDto[];
  totalLessonsCompleted: number;
  totalXpEarned: number;
  workExperiences: WorkExperienceDto[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkExperienceDto {
  id: string;
  type: "schoolJob" | "volunteer" | "internship" | "workStudy";
  title: string;
  organization: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  verified: boolean;
}

// ── API error ────────────────────────────────────────────────────────────────

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
