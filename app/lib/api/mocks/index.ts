/**
 * Mock data — fake but realistic responses matching the API types.
 *
 * Used by the API client in development so every screen is functional
 * against fake data before the real FastAPI backend is wired in.
 */

import { unitsForCourse } from "../../course-outlines";
import type {
  UserStateDto,
  AccessibilityPreferencesDto,
  LessonPathDto,
  LessonDto,
  LessonStepDto,
  LessonAttemptResponse,
  LessonCompletionResponse,
  ChoiceOptionDto,
  DailyQuestsDto,
  QuestDto,
  LeaderboardDto,
  LeaderboardEntry,
  AchievementDto,
  PortfolioDto,
  PortfolioSkill,
  WorkExperienceDto,
  ModuleDto,
  ModuleDetailDto,
} from "../../../types/api";

// ── Helpers ──────────────────────────────────────────────────────────────────

const now = new Date().toISOString();
const weekOf = new Date(Date.now() - new Date().getDay() * 86400000).toISOString().slice(0, 10);

// ── User state ────────────────────────────────────────────────────────────────

const mockUserState: UserStateDto = {
  profile: {
    id: "student-001",
    name: "Alex Rivera",
    email: "alex.rivera@example.org",
    role: "student",
    gradeBand: "9-12",
    avatarUrl: null,
  },
  gamification: {
    xp: 2450,
    level: 8,
    xpToNext: 3000,
    streak: 12,
    streakFreezeActive: false,
    energy: 3,
    gems: 47,
    currentLessonId: "lesson-communication-003",
    currentLessonProgress: 0.3,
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
  },
};

export function getUserState(id: string): UserStateDto {
  if (id === "student-001") return mockUserState;
  throw new Error(`User not found: ${id}`);
}

const mockPrefs: AccessibilityPreferencesDto = {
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

export function getAccessibilityPreferences(id: string): AccessibilityPreferencesDto {
  return mockPrefs;
}

export function updateAccessibilityPreferences(
  id: string,
  prefs: AccessibilityPreferencesDto
): AccessibilityPreferencesDto {
  return prefs;
}

// ── Lesson path ───────────────────────────────────────────────────────────────

function makeLesson(
  id: string,
  title: string,
  description: string,
  category: string,
  gradeBand: "k-5" | "6-8" | "9-12",
  order: number,
  locked: boolean,
  steps: LessonStepDto[],
  skillPracticed: string,
  totalXp: number,
  moduleId?: string,
): LessonDto {
  return {
    id,
    title,
    description,
    category,
    gradeBand,
    order,
    locked,
    steps,
    totalXp,
    skillPracticed,
    moduleId,
  };
}

const lessonComm1: LessonDto = makeLesson(
  "lesson-communication-001",
  "Greeting a Supervisor",
  "Practice saying hi and getting started on a shift",
  "Communication",
  "9-12",
  1,
  false,
  [
    {
      id: "step-1",
      type: "multiple-choice",
      prompt: "You arrive at your shift a few minutes early. Your supervisor, Maria, is at the front counter. What do you do?",
      promptAudio: "You arrive at your shift a few minutes early. Your supervisor, Maria, is at the front counter. What do you do?",
      icon: "chat",
      options: [
        { id: "a", text: "Walk over and say 'Hi Maria, I'm here for my shift.'", symbol: "greeting", isCorrect: true },
        { id: "b", text: "Wait quietly until she notices you.", symbol: "waiting", isCorrect: false },
        { id: "c", text: "Text her from your phone that you arrived.", symbol: "texting", isCorrect: false },
      ],
      correctAnswer: "a",
      explanation: "A friendly greeting lets your supervisor know you're ready to start. It's professional and builds rapport.",
      hint: "Think about what a supervisor would want to know when you arrive — that you're here and ready.",
      xpReward: 15,
    },
    {
      id: "step-2",
      type: "multiple-choice",
      prompt: "Maria says: 'Great, thanks Alex. Can you stock the snack aisle before the lunch rush?' What's the best response?",
      promptAudio: "Maria says: Great, thanks Alex. Can you stock the snack aisle before the lunch rush? What's the best response?",
      icon: "clipboard",
      options: [
        { id: "a", text: "'Sure, I'll get started on that now.'", symbol: "agree", isCorrect: true },
        { id: "b", text: "'That's not really my job.'", symbol: "refuse", isCorrect: false },
        { id: "c", text: "Say nothing and walk away.", symbol: "ignore", isCorrect: false },
      ],
      correctAnswer: "a",
      explanation: "Agreeing to the task and starting promptly shows you're a reliable employee. If you don't understand something, you can ask for clarification — but not refusing or ignoring.",
      hint: "What would a good employee say when given a task? A short acknowledgment and getting started is usually best.",
      xpReward: 15,
    },
    {
      id: "step-3",
      type: "multiple-choice",
      prompt: "While stocking, you notice some snacks are out of place and the shelf looks messy. What do you do?",
      promptAudio: "While stocking, you notice some snacks are out of place and the shelf looks messy. What do you do?",
      icon: "lightbulb",
      options: [
        { id: "a", text: "Fix it as part of stocking — straighten the items and make the shelf look neat.", symbol: "fix", isCorrect: true },
        { id: "b", text: "Ignore it — that's someone else's job.", symbol: "ignore", isCorrect: false },
        { id: "c", text: "Ask Maria to come look at it before you do anything.", symbol: "ask", isCorrect: false },
      ],
      correctAnswer: "a",
      explanation: "Taking initiative to keep the workspace neat is a great workplace skill. You were already stocking — fixing the mess goes with the task.",
      hint: "Think about what would make the customer's experience better when they walk by this aisle.",
      xpReward: 15,
    },
  ],
  "greeting and accepting tasks",
  45
);

const lessonComm2: LessonDto = makeLesson(
  "lesson-communication-002",
  "Following Directions",
  "Listen and follow a 3-step task instruction",
  "Communication",
  "9-12",
  2,
  false,
  [
    {
      id: "step-1",
      type: "multiple-choice",
      prompt: "Your supervisor gives you this instruction: 'Please take the delivery box to the stockroom, check the invoice, and let me know if anything is missing.' How many steps are in this instruction?",
      promptAudio: "Your supervisor gives you this instruction: Please take the delivery box to the stockroom, check the invoice, and let me know if anything is missing. How many steps are in this instruction?",
      icon: "clipboard",
      options: [
        { id: "a", text: "One — just take the box.", isCorrect: false },
        { id: "b", text: "Three — take the box, check invoice, report missing items.", isCorrect: true },
        { id: "c", text: "Two — take the box and check invoice.", isCorrect: false },
      ],
      correctAnswer: "b",
      explanation: "There are three steps: (1) take the box to the stockroom, (2) check the invoice, (3) let the supervisor know if anything is missing. Breaking down multi-step instructions helps you follow them correctly.",
      hint: "Read each action separately: take, check, let know. Count them.",
      xpReward: 10,
    },
    {
      id: "step-2",
      type: "sequencing",
      prompt: "Put these steps in the correct order to follow the supervisor's instruction.",
      promptAudio: "Put these steps in the correct order to follow the supervisor's instruction.",
      icon: "list",
      sequenceItems: ["Check the invoice against the delivery", "Take the delivery box to the stockroom", "Let the supervisor know if anything is missing"],
      correctAnswer: "1,2,3",
      explanation: "First you take the box to the stockroom, then you check the invoice, then you report back. The order matters because you need to have the box and invoice in the stockroom before you can check and report.",
      hint: "Which step needs to happen first — you can't check the invoice until the box is in the stockroom.",
      xpReward: 15,
    },
  ],
  "following multi-step directions",
  25
);

const lessonComm3: LessonDto = makeLesson(
  "lesson-communication-003",
  "Asking for Help",
  "Know when and how to ask your supervisor for support",
  "Communication",
  "9-12",
  3,
  false,
  [
    {
      id: "step-1",
      type: "multiple-choice",
      prompt: "You're stocking the beverage aisle and you can't reach the top shelf. The items are heavy and the ladder isn't nearby. What should you do?",
      promptAudio: "You're stocking the beverage aisle and you can't reach the top shelf. The items are heavy and the ladder isn't nearby. What should you do?",
      icon: "help",
      options: [
        { id: "a", text: "Stop what you're doing and yell for help across the store.", isCorrect: false },
        { id: "b", text: "Keep trying harder until you can reach it — never ask for help.", isCorrect: false },
        { id: "c", text: "Find your supervisor and ask: 'Can you help me reach the top shelf? I need the ladder.'", isCorrect: true },
      ],
      correctAnswer: "c",
      explanation: "Asking for help is a good workplace skill — especially when something is unsafe or you can't do it alone. The best approach is to find your supervisor calmly and ask clearly, explaining what you need.",
      hint: "What's the safest and most professional way to get help when you can't reach something?",
      xpReward: 15,
    },
    {
      id: "step-2",
      type: "multiple-choice",
      prompt: "You've been working on the register for 20 minutes and a customer just handed you a $100 bill, but you're not sure if it's real. What do you do?",
      promptAudio: "You've been working on the register for 20 minutes and a customer just handed you a $100 bill, but you're not sure if it's real. What do you do?",
      icon: "help",
      options: [
        { id: "a", text: "Assume it's real and put it in the register.", isCorrect: false },
        { id: "b", text: "Politely tell the customer you need to check with your supervisor.", isCorrect: true },
        { id: "c", text: "Refuse to take the bill and tell the customer to leave.", isCorrect: false },
      ],
      correctAnswer: "b",
      explanation: "When you're unsure about something like a bill, the right thing to do is politely involve your supervisor. You're not accusing the customer — you're following procedure. Most stores have a policy for checking large bills.",
      hint: "Think about store safety procedures — when in doubt, check with a supervisor rather than guessing.",
      xpReward: 15,
    },
    {
      id: "step-3",
      type: "multiple-choice",
      prompt: "A customer asks you a question about a product you don't know the answer to. What do you say?",
      promptAudio: "A customer asks you a question about a product you don't know the answer to. What do you say?",
      icon: "chat",
      options: [
        { id: "a", text: "'I don't know, I'm just a stocker.'", isCorrect: false },
        { id: "b", text: "'I'm not sure about that one — let me check with my supervisor and I'll get back to you.'", isCorrect: true },
        { id: "c", text: "Ignore the customer and keep working.", isCorrect: false },
      ],
      correctAnswer: "b",
      explanation: "Even if you don't know the answer, being helpful means acknowledging the customer and finding the right person. Saying 'let me check' is professional and keeps the customer's trust.",
      hint: "You don't have to know everything — but you should help the customer find the answer.",
      xpReward: 15,
    },
  ],
  "asking for help appropriately",
  45
);

const lessonHabits1: LessonDto = makeLesson(
  "lesson-habits-001",
  "Punctuality Basics",
  "Arrive on time and be ready to work",
  "Workplace Habits",
  "9-12",
  4,
  true,
  [
    {
      id: "step-1",
      type: "multiple-choice",
      prompt: "Your shift starts at 4:00 PM. What time should you aim to arrive?",
      promptAudio: "Your shift starts at 4:00 PM. What time should you aim to arrive?",
      icon: "clock",
      options: [
        { id: "a", text: "Exactly at 4:00 PM.", isCorrect: false },
        { id: "b", text: "5-10 minutes early, around 3:50-3:55 PM.", isCorrect: true },
        { id: "c", text: "15 minutes late — the supervisor won't mind.", isCorrect: false },
      ],
      correctAnswer: "b",
      explanation: "Arriving 5-10 minutes early gives you time to settle in, get any needed supplies, and be ready to start working at your shift time. It shows reliability.",
      hint: "Being on time means being ready to work, not just walking through the door at the start time.",
      xpReward: 10,
    },
  ],
  "punctuality and readiness",
  10
);

const lessonHabits2: LessonDto = makeLesson(
  "lesson-habits-002",
  "Task Cleanup",
  "Reset your workspace at the end of a shift",
  "Workplace Habits",
  "9-12",
  5,
  true,
  [
    {
      id: "step-1",
      type: "sequencing",
      prompt: "Put these end-of-shift cleanup steps in the correct order.",
      promptAudio: "Put these end-of-shift cleanup steps in the correct order.",
      icon: "list",
      sequenceItems: ["Put away any supplies you used", "Wipe down your workstation", "Check with supervisor if there's anything else to do", "Clock out"],
      correctAnswer: "1,2,3,4",
      explanation: "First clean up what you used, then wipe down the station, then check if there's anything else needed, then clock out. Leaving a clean workspace helps the next person and shows professionalism.",
      hint: "Think about what you'd want the workspace to look like if you were the next person starting a shift there.",
      xpReward: 10,
    },
  ],
  "workspace cleanup and handoff",
  10
);

const lessonHabits3: LessonDto = makeLesson(
  "lesson-habits-003",
  "Teamwork Snapshot",
  "Work alongside a coworker on a shared task",
  "Workplace Habits",
  "9-12",
  6,
  true,
  [
    {
      id: "step-1",
      type: "multiple-choice",
      prompt: "You're stocking shelves with a coworker, Jordan. Jordan is working on the top shelves and you're doing the lower ones. Jordan looks frustrated and is moving slowly. What's a good thing to do?",
      promptAudio: "You're stocking shelves with a coworker, Jordan, who looks frustrated and is moving slowly. What's a good thing to do?",
      icon: "star",
      options: [
        { id: "a", text: "Ignore it — it's not your problem.", isCorrect: false },
        { id: "b", text: "Ask Jordan if they need help with the top shelves.", isCorrect: true },
        { id: "c", text: "Tell Jordan to hurry up.", isCorrect: false },
      ],
      correctAnswer: "b",
      explanation: "Being a good team member means noticing when a coworker might need help and offering it in a friendly way. You don't have to take over — just offering is often enough.",
      hint: "What would you want a coworker to do if you were struggling with a task?",
      xpReward: 15,
    },
  ],
  "teamwork and offering help",
  15
);

const lessonRetail1: LessonDto = makeLesson(
  "lesson-retail-001",
  "Retail Role Play",
  "Practice greeting a customer and helping them find something",
  "Job Simulations",
  "9-12",
  7,
  true,
  [
    {
      id: "step-1",
      type: "multiple-choice",
      prompt: "A customer walks into the store and looks around. They seem to be looking for something but aren't sure where to start. What do you do?",
      promptAudio: "A customer walks into the store and looks around, seeming to look for something but not sure where to start. What do you do?",
      icon: "map",
      options: [
        { id: "a", text: "Walk up and ask: 'Hi there — can I help you find something today?'", isCorrect: true },
        { id: "b", text: "Keep stocking and ignore them — customers can ask if they need help.", isCorrect: false },
        { id: "c", text: "Watch them from a distance to see what they do first.", isCorrect: false },
      ],
      correctAnswer: "a",
      explanation: "Greeting a customer who looks like they need help is good customer service. A friendly offer to help makes customers feel welcome and can lead to a sale. It's one of the most important retail skills.",
      hint: "What would you want a store employee to do if you walked in looking for something?",
      xpReward: 20,
    },
    {
      id: "step-2",
      type: "multiple-choice",
      prompt: "The customer says they're looking for a specific brand of snacks, but you don't know if the store carries it. What do you say?",
      promptAudio: "The customer says they're looking for a specific brand of snacks, but you don't know if the store carries it. What do you say?",
      icon: "chat",
      options: [
        { id: "a", text: "'We don't carry that here.' (even though you're not sure)", isCorrect: false },
        { id: "b", text: "'Let me check — I want to make sure I give you the right answer.' Then look it up or ask your supervisor.", isCorrect: true },
        { id: "c", text: "Tell the customer to check the store website themselves.", isCorrect: false },
      ],
      correctAnswer: "b",
      explanation: "When you're not sure, the right thing to do is check — not guess. Looking it up or asking a supervisor shows you care about giving accurate information. It's better to take a moment to check than to give wrong information.",
      hint: "What's more helpful to a customer: a fast wrong answer, or a short delay to find the right answer?",
      xpReward: 20,
    },
  ],
  "customer greeting and product lookup",
  40
);

export function getLessonPath(gradeBand: "k-5" | "6-8" | "9-12"): LessonPathDto {
  if (gradeBand !== "9-12") {
    return { gradeBand, lessons: [] };
  }

  return {
    gradeBand: "9-12",
    lessons: [
      { ...lessonComm1, moduleId: "communication" },
      { ...lessonComm2, moduleId: "communication" },
      { ...lessonComm3, moduleId: "communication" },
      { ...lessonHabits1, moduleId: "workplace-habits" },
      { ...lessonHabits2, moduleId: "workplace-habits" },
      { ...lessonHabits3, moduleId: "workplace-habits" },
      { ...lessonRetail1, moduleId: "job-simulations" },
    ],
  };
}

function quickMc(
  id: string,
  title: string,
  description: string,
  category: string,
  moduleId: string,
  order: number,
  locked: boolean,
  skill: string,
  prompt: string,
  good: string,
  otherA: string,
  otherB: string,
  xp = 15,
): LessonDto {
  return makeLesson(
    id,
    title,
    description,
    category,
    "9-12",
    order,
    locked,
    [
      {
        id: `${id}-step-1`,
        type: "multiple-choice",
        prompt,
        promptAudio: prompt,
        options: [
          { id: "a", text: good, isCorrect: true },
          { id: "b", text: otherA, isCorrect: false },
          { id: "c", text: otherB, isCorrect: false },
        ],
        correctAnswer: "a",
        explanation: "That choice keeps you safe, clear, and ready for the next step.",
        hint: "Think about what a supervisor would want you to do.",
        xpReward: xp,
      },
      {
        id: `${id}-step-2`,
        type: "multiple-choice",
        prompt: `You finished the first part of “${title}”. What’s a good next move?`,
        promptAudio: `You finished the first part of ${title}. What’s a good next move?`,
        options: [
          { id: "a", text: "Check your work, then tell your supervisor you’re ready for the next task.", isCorrect: true },
          { id: "b", text: "Leave without saying anything.", isCorrect: false },
          { id: "c", text: "Guess and hope it was right.", isCorrect: false },
        ],
        correctAnswer: "a",
        explanation: "A short check-in shows you’re reliable.",
        hint: "Reliable teammates confirm before they move on.",
        xpReward: 10,
      },
    ],
    skill,
    xp + 10,
    moduleId,
  );
}

const extraModuleLessons: LessonDto[] = [
  quickMc(
    "lesson-intro-001",
    "Welcome to JobReady",
    "How this path works and how to pick up where you left off",
    "Getting Started",
    "intro-1",
    1,
    false,
    "using JobReady",
    "You open JobReady after school. What should you tap first?",
    "My Learning, then Resume on the module you started.",
    "Skip around until something looks fun.",
    "Wait for someone else to choose for you.",
  ),
  quickMc(
    "lesson-intro-002",
    "Energy and streaks",
    "What energy, XP, and a streak mean",
    "Getting Started",
    "intro-1",
    2,
    false,
    "energy and streaks",
    "You only have 1 energy left. What’s the best plan?",
    "Finish one short practice, then take a break.",
    "Keep going until energy hits zero and you feel stuck.",
    "Ignore energy — it doesn’t matter.",
  ),
  quickMc(
    "lesson-math-001",
    "Count the till",
    "Add bills and coins so the drawer matches the register",
    "Workplace Math",
    "math-1",
    1,
    false,
    "counting money",
    "The till should have $20. You see a $10, a $5, and four $1 bills. How much is that?",
    "$19 — you’re $1 short, so recount before you close.",
    "$25 — close the drawer anyway.",
    "It doesn’t matter as long as it looks full.",
  ),
  quickMc(
    "lesson-math-002",
    "Make change",
    "Give the right change without rushing",
    "Workplace Math",
    "math-1",
    2,
    false,
    "making change",
    "An item costs $7. The customer pays with a $10 bill. What do you give back?",
    "$3, counted out so they can see it.",
    "$2 and hope they don’t notice.",
    "The whole $10 — they can keep it.",
  ),
  quickMc(
    "lesson-math-003",
    "Double-check a total",
    "Pause when a total looks off",
    "Workplace Math",
    "math-1",
    3,
    false,
    "checking totals",
    "Two snacks are $3 each but the register shows $9. What do you do?",
    "Stop and recount with your supervisor before you charge the customer.",
    "Charge $9 so the line keeps moving.",
    "Delete the sale and start a new one without checking.",
  ),
  quickMc(
    "lesson-safety-001",
    "Wet floor",
    "Spot a spill and keep people safe",
    "Workplace Safety",
    "science-1",
    1,
    false,
    "spotting hazards",
    "You see a spill in the aisle. What’s first?",
    "Stay by the spill, warn people, and get a wet-floor sign or help.",
    "Walk around it and keep stocking.",
    "Wait until someone slips, then report it.",
  ),
  quickMc(
    "lesson-safety-002",
    "Lift with care",
    "Move a heavy box without hurting yourself",
    "Workplace Safety",
    "science-1",
    2,
    false,
    "safe lifting",
    "A delivery box is too heavy to lift alone. What do you do?",
    "Ask a teammate or use a cart. Don’t twist and yank.",
    "Rush it yourself so you look strong.",
    "Kick it down the aisle.",
  ),
  quickMc(
    "lesson-safety-003",
    "Tell someone",
    "Report a hazard even if you’re new",
    "Workplace Safety",
    "science-1",
    3,
    true,
    "reporting hazards",
    "A shelf looks wobbly. You’re new. What do you say?",
    "“I noticed this shelf is wobbly — can we check it before it falls?”",
    "Nothing. New people shouldn’t speak up.",
    "Post about it on your phone instead of telling a supervisor.",
  ),
  quickMc(
    "lesson-digital-001",
    "Unlock the work tablet",
    "Sign in without sharing your PIN",
    "Digital Workplace",
    "digital-1",
    1,
    false,
    "signing in",
    "A coworker asks to borrow your tablet PIN. What do you do?",
    "Say no politely and ask a supervisor how they can get their own access.",
    "Share the PIN so they can finish faster.",
    "Write the PIN on a sticky note on the screen.",
  ),
  quickMc(
    "lesson-digital-002",
    "Find a product in the app",
    "Look up an item instead of guessing the aisle",
    "Digital Workplace",
    "digital-1",
    2,
    false,
    "using a work app",
    "A customer asks for gluten-free crackers. The app search is on the tablet. What do you do?",
    "Search the name, then walk them to the aisle it shows.",
    "Point at a random snack aisle.",
    "Tell them you don’t use the tablet.",
  ),
];

export function getAllLessons(): LessonDto[] {
  return [...getLessonPath("9-12").lessons, ...extraModuleLessons];
}

export function getModules(): ModuleDto[] {
  return [
    {
      id: "intro-1",
      title: "Getting Started",
      category: "Getting Started",
      description: "How JobReady works — XP, energy, and picking up where you left off",
      status: "complete",
      progress: 1,
      currentLessonId: null,
      lessonCount: 2,
      completedCount: 2,
      minutesLeft: 0,
      programIndex: 1,
      programTotal: 8,
      units: unitsForCourse("intro-1"),
      nextCourseId: "science-1",
      nextCourseTitle: "General Science 1",
    },
    {
      id: "science-1",
      title: "General Science 1",
      category: "General Science",
      description: "Observe, stay safe, and notice living things and matter on a shift",
      status: "in-progress",
      progress: 0.38,
      currentLessonId: "lesson-safety-001",
      currentUnitId: "sci-1-u3",
      lessonCount: 5,
      completedCount: 2,
      nextTitle: "Wet floor",
      nextKind: "Practice",
      minutesLeft: 14,
      units: unitsForCourse("science-1"),
      programIndex: 2,
      programTotal: 8,
      nextCourseId: "math-1",
      nextCourseTitle: "Math 1",
    },
    {
      id: "math-1",
      title: "Math 1",
      category: "Mathematics",
      description: "Count, make change, and check a total before you charge a customer",
      status: "in-progress",
      progress: 0.47,
      currentLessonId: "lesson-math-002",
      currentUnitId: "math-1-u4",
      lessonCount: 5,
      completedCount: 3,
      nextTitle: "Make change",
      nextKind: "Practice",
      minutesLeft: 13,
      units: unitsForCourse("math-1"),
      programIndex: 3,
      programTotal: 8,
      nextCourseId: "comm-1",
      nextCourseTitle: "Communication 1",
    },
    stubCourse("comm-1", "Communication 1", "Communication", 4, "Greet people, follow directions, and ask for help"),
    stubCourse("digital-1", "Digital Workplace", "Digital skills", 5, "Unlock a tablet, look up a product, keep a PIN private"),
    stubCourse("habits-1", "Workplace Habits", "Workplace Habits", 6, "Show up on time, reset your area, work with a teammate"),
    stubCourse("customer-1", "Customer Ready", "Customer service", 7, "Greet a customer and keep a line moving without rushing"),
    stubCourse("shift-1", "On the Job", "Job simulations", 8, "Put the path together on a short store-floor simulation"),
  ];
}

function stubCourse(
  id: string,
  title: string,
  category: string,
  programIndex: number,
  description: string,
): ModuleDto {
  return {
    id,
    title,
    category,
    description,
    status: "not-started",
    progress: 0,
    currentLessonId: null,
    lessonCount: 5,
    completedCount: 0,
    minutesLeft: 0,
    programIndex,
    programTotal: 8,
  };
}

export function getModuleDetail(id: string): ModuleDetailDto {
  const module = getModules().find((m) => m.id === id);
  if (!module) throw new Error(`Module not found: ${id}`);
  const lessons = getAllLessons().filter((l) => l.moduleId === id);
  return { module, lessons };
}

export function getLesson(id: string): LessonDto {
  const lesson = getAllLessons().find((l) => l.id === id);
  if (!lesson) throw new Error(`Lesson not found: ${id}`);
  return lesson;
}

export function submitLessonAttempt(
  lessonId: string,
  stepId: string,
  optionId: string
): LessonAttemptResponse {
  const lesson = getLesson(lessonId);
  const step = lesson.steps.find((s) => s.id === stepId);
  if (!step) throw new Error(`Step not found: ${stepId}`);

  const option = step.options?.find((o) => o.id === optionId);
  const correct = option?.isCorrect ?? false;

  return {
    success: true,
    correct,
    explanation: correct ? step.explanation : undefined,
    attemptsUsed: 1,
    xpEarned: correct ? (step.xpReward ?? 10) : 0,
    gemsEarned: correct ? 1 : 0,
  };
}

export function completeLesson(lessonId: string): LessonCompletionResponse {
  const lesson = getLesson(lessonId);

  const totalXp = lesson.steps.reduce((sum, s) => sum + (s.xpReward ?? 10), 0);

  const achievementsUnlocked: string[] = [];
  if (lesson.id === "lesson-communication-001") {
    achievementsUnlocked.push("first-lesson");
  }
  if (lesson.id.includes("communication") && Math.random() < 0.3) {
    achievementsUnlocked.push("asking-help");
  }

  return {
    success: true,
    xpEarned: totalXp,
    gemsEarned: lesson.steps.length,
    achievementsUnlocked,
    newLevel: null,
    energyDelta: -1,
  };
}

// ── Daily quests ──────────────────────────────────────────────────────────────

export function getDailyQuests(): DailyQuestsDto {
  return {
    date: new Date().toISOString().slice(0, 10),
    quests: [
      {
        id: "quest-1",
        title: "Complete a lesson",
        description: "Finish one job-readiness lesson today",
        progress: 0,
        goal: 1,
        reward: "20 gems",
        rewardType: "gems",
        rewardAmount: 20,
        completed: false,
      },
      {
        id: "quest-2",
        title: "Maintain your streak",
        description: "Log in and complete at least one lesson to keep your streak going",
        progress: 1,
        goal: 1,
        reward: "Streak Freeze",
        rewardType: "streakFreeze",
        rewardAmount: 1,
        completed: true,
      },
      {
        id: "quest-3",
        title: "Try a new category",
        description: "Complete a lesson from a category you haven't tried yet",
        progress: 0,
        goal: 1,
        reward: "25 gems",
        rewardType: "gems",
        rewardAmount: 25,
        completed: false,
      },
      {
        id: "quest-4",
        title: "Earn 50 XP today",
        description: "Complete lessons to earn at least 50 XP in one day",
        progress: 30,
        goal: 50,
        reward: "30 gems",
        rewardType: "gems",
        rewardAmount: 30,
        completed: false,
      },
    ],
    totalAvailable: 4,
  };
}

// ── Leaderboard ───────────────────────────────────────────────────────────────
export const completeQuest = (questId: string): { success: boolean; gemsEarned: number; xpEarned: number } => {
  const quests = getDailyQuests();
  const quest = quests.quests.find((q) => q.id === questId);
  if (!quest) return { success: false, gemsEarned: 0, xpEarned: 0 };
  if (quest.completed) return { success: true, gemsEarned: 0, xpEarned: 0 };
  const gems = quest.rewardAmount ?? (quest.rewardType === "gems" ? 20 : 0);
  const xp = quest.rewardType === "gems" ? 10 : 0;
  return { success: true, gemsEarned: gems, xpEarned: xp };
};

const mockEntries: LeaderboardEntry[] = [
  { rank: 1, userId: "student-010", userName: "Jordan M.", xpThisWeek: 1250, streak: 15 },
  { rank: 2, userId: "student-007", userName: "Sam T.", xpThisWeek: 1100, streak: 10 },
  { rank: 3, userId: "student-001", userName: "Alex Rivera", xpThisWeek: 980, streak: 12 },
  { rank: 4, userId: "student-015", userName: "Taylor W.", xpThisWeek: 820, streak: 8 },
  { rank: 5, userId: "student-022", userName: "Casey K.", xpThisWeek: 710, streak: 6 },
  { rank: 6, userId: "student-009", userName: "Morgan L.", xpThisWeek: 650, streak: 9 },
  { rank: 7, userId: "student-018", userName: "Riley P.", xpThisWeek: 520, streak: 4 },
  { rank: 8, userId: "student-012", userName: "Jamie D.", xpThisWeek: 440, streak: 7 },
  { rank: 9, userId: "student-025", userName: "Avery B.", xpThisWeek: 380, streak: 3 },
  { rank: 10, userId: "student-030", userName: "Quinn S.", xpThisWeek: 290, streak: 5 },
];

export function getLeaderboard(mode: "personal" | "class" | "friendly"): LeaderboardDto {
  if (mode === "personal") {
    return {
      mode: "personal",
      weekOf,
      entries: [],
      classGoal: undefined,
      classProgress: undefined,
      isOptedIn: undefined,
    };
  }

  if (mode === "class") {
    return {
      mode: "class",
      weekOf,
      entries: [],
      classGoal: 50,
      classProgress: 38,
      isOptedIn: undefined,
    };
  }

  return {
    mode: "friendly",
    weekOf,
    entries: mockEntries.slice(0, 10),
    classGoal: undefined,
    classProgress: undefined,
    isOptedIn: true,
  };
}

// ── Achievements ──────────────────────────────────────────────────────────────

export function getAchievements(userId: string): AchievementDto[] {
  const state = getUserState(userId);
  return state.gamification.achievements;
}

// ── Portfolio (grades 9-12) ──────────────────────────────────────────────────

export function getPortfolio(userId: string): PortfolioDto {
  return {
    userId,
    gradeBand: "9-12",
    skills: [
      {
        category: "Communication",
        skills: ["Greeting supervisors", "Following directions", "Asking for help", "Accepting feedback"],
        proficiency: "practicing",
        lessonsCompleted: 3,
        lastPracticed: now,
      },
      {
        category: "Workplace Habits",
        skills: ["Punctuality", "Task cleanup", "Teamwork"],
        proficiency: "intro",
        lessonsCompleted: 0,
        lastPracticed: undefined,
      },
      {
        category: "Job Simulations — Retail",
        skills: ["Customer greeting", "Product lookup", "Handling customer questions"],
        proficiency: "intro",
        lessonsCompleted: 0,
        lastPracticed: undefined,
      },
    ],
    skillProgress: [
      { name: "Greeting supervisors", xp: 45, xpGoal: 200 },
      { name: "Following directions", xp: 25, xpGoal: 200 },
      { name: "Asking for help", xp: 21, xpGoal: 200 },
      { name: "Accepting tasks", xp: 45, xpGoal: 200 },
      { name: "Workplace communication", xp: 91, xpGoal: 400 },
      { name: "Customer greeting", xp: 12, xpGoal: 300 },
      { name: "Accepting feedback", xp: 9, xpGoal: 200 },
      { name: "Punctuality basics", xp: 3, xpGoal: 200 },
    ],
    totalLessonsCompleted: 3,
    totalXpEarned: 2450,
    workExperiences: [
      {
        id: "we-001",
        type: "schoolJob",
        title: "Library Aide",
        organization: "Lincoln High School",
        startDate: "2026-01-15",
        endDate: undefined,
        description: "Helped organize books and assisted students with finding materials during study periods.",
        verified: true,
      },
    ],
    createdAt: "2026-08-01T00:00:00Z",
    updatedAt: now,
  };
}
