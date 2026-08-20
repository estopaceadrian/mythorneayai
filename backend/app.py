# FastAPI backend for ThorneAI / Job-Ready Learning Platform
#
# Contract mirrors the frontend API types in app/types/api.ts.
# Run with: uv run uvicorn app:app --reload --port 8000
#
import datetime
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pydantic.types import PastDatetime

app = FastAPI(
    title="ThorneAI Backend",
    description="Job-readiness learning platform API (K-12, IDD-inclusive)",
    version="0.1.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Frontend dev server runs on localhost:3000.
ALLOWED_ORIGINS = ["http://localhost:3000", "http://localhost:3001"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Pydantic models — mirror types/api.ts exactly
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ── User & profile ────────────────────────────────────────────────────────────

class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    role: str  # student | teacher | parent | admin
    gradeBand: Optional[str] = None  # k-5 | 6-8 | 9-12
    avatarUrl: Optional[str] = None


class AchievementDto(BaseModel):
    id: str
    name: str
    description: str
    icon: str
    unlocked: bool
    unlockedAt: Optional[str] = None
    progress: Optional[int] = None
    goal: Optional[int] = None


class UserGamification(BaseModel):
    xp: int
    level: int
    xpToNext: int
    streak: int
    streakFreezeActive: bool
    energy: int  # 0-5
    gems: int
    achievements: list[AchievementDto]
    currentLessonId: Optional[str] = None
    currentLessonProgress: int = 0


class UserStateDto(BaseModel):
    profile: UserProfile
    gamification: UserGamification


# ── Accessibility preferences ─────────────────────────────────────────────────

class AccessibilityPreferencesDto(BaseModel):
    fontSize: int
    fontScalePct: int
    dyslexiaFont: bool
    lineSpacing: float
    textToSpeech: bool
    narrationSpeed: float
    contrastMode: str  # default | highContrast
    reduceAnimation: bool
    reduceBackgroundPattern: bool
    calmMode: bool
    aacMode: str  # off | symbols | symbolsLarge
    pacing: str  # default | noTimers
    inputMode: str  # default | sequentialScan
    reducedMotion: bool
    reducedSound: bool
    simplifiedVisuals: bool


# ── Lessons ───────────────────────────────────────────────────────────────────

InteractionType = str  # "multiple-choice" | "sequencing" | "scenario"

class ChoiceOptionDto(BaseModel):
    id: str
    text: str
    symbol: Optional[str] = None
    icon: Optional[str] = None
    isCorrect: Optional[bool] = None


class LessonStepDto(BaseModel):
    id: str
    type: InteractionType
    prompt: str
    promptAudio: Optional[str] = None
    icon: Optional[str] = None
    options: Optional[list[ChoiceOptionDto]] = None
    sequenceItems: Optional[list[str]] = None
    correctAnswer: Optional[str | int] = None
    explanation: Optional[str] = None
    hint: Optional[str] = None
    xpReward: Optional[int] = None


class LessonDto(BaseModel):
    id: str
    title: str
    description: str
    category: str
    gradeBand: str  # k-5 | 6-8 | 9-12
    steps: list[LessonStepDto]
    totalXp: int
    skillPracticed: str
    order: int
    prerequisiteId: Optional[str] = None
    locked: bool = False


class LessonPathDto(BaseModel):
    gradeBand: str
    lessons: list[LessonDto]


# ── Attempt / completion ──────────────────────────────────────────────────────

class LessonAttemptResponse(BaseModel):
    success: bool
    correct: bool
    explanation: Optional[str] = None
    attemptsUsed: int
    xpEarned: int
    gemsEarned: int


class LessonCompletionResponse(BaseModel):
    success: bool
    xpEarned: int
    gemsEarned: int
    achievementsUnlocked: list[str]
    newLevel: Optional[int] = None
    energyDelta: int


# ── Quests ────────────────────────────────────────────────────────────────────

class QuestDto(BaseModel):
    id: str
    title: str
    description: str
    progress: int  # 0-100
    goal: int
    reward: str
    rewardType: str  # gems | xp | hearts | streakFreeze
    rewardAmount: int
    completed: bool
    dueDate: Optional[str] = None


class DailyQuestsDto(BaseModel):
    date: str
    quests: list[QuestDto]
    totalAvailable: int


# ── Leaderboard ───────────────────────────────────────────────────────────────

class LeaderboardEntry(BaseModel):
    rank: int
    userId: str
    userName: str
    xpThisWeek: int
    streak: int
    avatarUrl: Optional[str] = None


class LeaderboardDto(BaseModel):
    mode: str  # personal | class | friendly
    weekOf: str
    entries: list[LeaderboardEntry]
    classGoal: Optional[int] = None
    classProgress: Optional[int] = None
    isOptedIn: Optional[bool] = None


# ── Portfolio ─────────────────────────────────────────────────────────────────

class PortfolioSkill(BaseModel):
    category: str
    skills: list[str]
    proficiency: str  # intro | practicing | confident | ready
    lessonsCompleted: int
    lastPracticed: Optional[str] = None


class WorkExperienceDto(BaseModel):
    id: str
    type: str  # schoolJob | volunteer | internship | workStudy
    title: str
    organization: str
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    description: Optional[str] = None
    verified: bool


class PortfolioDto(BaseModel):
    userId: str
    gradeBand: str  # 9-12
    skills: list[PortfolioSkill]
    totalLessonsCompleted: int
    totalXpEarned: int
    workExperiences: list[WorkExperienceDto]
    createdAt: str
    updatedAt: str


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# In-memory data — mirrors frontend mock data so contract is 1:1
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NOW = datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
WEEK_OF = (datetime.datetime.utcnow() - datetime.timedelta(days=datetime.datetime.utcnow().weekday())).strftime("%Y-%m-%d")


# ── User state ────────────────────────────────────────────────────────────────

MOCK_USER_STATE: UserStateDto = UserStateDto(
    profile=UserProfile(
        id="student-001",
        name="Alex Rivera",
        email="alex.rivera@example.org",
        role="student",
        gradeBand="9-12",
        avatarUrl=None,
    ),
    gamification=UserGamification(
        xp=2450,
        level=8,
        xpToNext=3000,
        streak=12,
        streakFreezeActive=False,
        energy=3,
        gems=47,
        currentLessonId="lesson-communication-003",
        currentLessonProgress=0,
        achievements=[
            AchievementDto(id="first-lesson", name="First Steps", description="Completed your first lesson", icon="star", unlocked=True, unlockedAt="2026-08-01T09:00:00Z"),
            AchievementDto(id="streak-7", name="One Week Strong", description="7-day streak", icon="flame", unlocked=True, unlockedAt="2026-08-05T09:00:00Z"),
            AchievementDto(id="streak-10", name="10-Day Streak", description="Maintained a 10-day streak", icon="trophy", unlocked=True, unlockedAt="2026-08-08T09:00:00Z"),
            AchievementDto(id="asking-help", name="Asking for Help Pro", description="Completed 5 workplace-communication lessons", icon="chat", unlocked=False, unlockedAt=None, progress=3, goal=5),
            AchievementDto(id="retail-module", name="Retail Ready", description="Completed the retail job simulation module", icon="store", unlocked=False, unlockedAt=None, progress=0, goal=1),
        ],
    ),
)


# ── Accessibility preferences ─────────────────────────────────────────────────

MOCK_PREFS: AccessibilityPreferencesDto = AccessibilityPreferencesDto(
    fontSize=18,
    fontScalePct=100,
    dyslexiaFont=False,
    lineSpacing=1.5,
    textToSpeech=False,
    narrationSpeed=1.0,
    contrastMode="default",
    reduceAnimation=False,
    reduceBackgroundPattern=False,
    calmMode=False,
    aacMode="off",
    pacing="default",
    inputMode="default",
    reducedMotion=False,
    reducedSound=False,
    simplifiedVisuals=False,
)


# ── Lesson steps ──────────────────────────────────────────────────────────────

def _step(
    id: str,
    type: InteractionType,
    prompt: str,
    promptAudio: Optional[str] = None,
    icon: Optional[str] = None,
    options: Optional[list[ChoiceOptionDto]] = None,
    sequenceItems: Optional[list[str]] = None,
    correctAnswer: Optional[str | int] = None,
    explanation: Optional[str] = None,
    hint: Optional[str] = None,
    xpReward: Optional[int] = None,
) -> LessonStepDto:
    return LessonStepDto(
        id=id, type=type, prompt=prompt, promptAudio=promptAudio, icon=icon,
        options=options, sequenceItems=sequenceItems, correctAnswer=correctAnswer,
        explanation=explanation, hint=hint, xpReward=xpReward,
    )


LESSON_COMM_001 = LessonDto(
    id="lesson-communication-001",
    title="Greeting a Supervisor",
    description="Practice saying hi and getting started on a shift",
    category="Communication",
    gradeBand="9-12",
    order=1,
    locked=False,
    steps=[
        _step("step-1", "multiple-choice",
            "You arrive at your shift a few minutes early. Your supervisor, Maria, is at the front counter. What do you do?",
            promptAudio="You arrive at your shift a few minutes early. Your supervisor, Maria, is at the front counter. What do you do?",
            icon="chat",
            options=[
                ChoiceOptionDto(id="a", text="Walk over and say 'Hi Maria, I'm here for my shift.'", symbol="greeting", isCorrect=True),
                ChoiceOptionDto(id="b", text="Wait quietly until she notices you.", symbol="waiting", isCorrect=False),
                ChoiceOptionDto(id="c", text="Text her from your phone that you arrived.", symbol="texting", isCorrect=False),
            ],
            correctAnswer="a",
            explanation="A friendly greeting lets your supervisor know you're ready to start. It's professional and builds rapport.",
            hint="Think about what a supervisor would want to know when you arrive — that you're here and ready.",
            xpReward=15),
        _step("step-2", "multiple-choice",
            "Maria says: 'Great, thanks Alex. Can you stock the snack aisle before the lunch rush?' What's the best response?",
            promptAudio="Maria says: Great, thanks Alex. Can you stock the snack aisle before the lunch rush? What's the best response?",
            icon="clipboard",
            options=[
                ChoiceOptionDto(id="a", text="'Sure, I'll get started on that now.'", symbol="agree", isCorrect=True),
                ChoiceOptionDto(id="b", text="'That's not really my job.'", symbol="refuse", isCorrect=False),
                ChoiceOptionDto(id="c", text="Say nothing and walk away.", symbol="ignore", isCorrect=False),
            ],
            correctAnswer="a",
            explanation="Agreeing to the task and starting promptly shows you're a reliable employee. If you don't understand something, you can ask for clarification — but not refusing or ignoring.",
            hint="What would a good employee say when given a task? A short acknowledgment and getting started is usually best.",
            xpReward=15),
        _step("step-3", "multiple-choice",
            "While stocking, you notice some snacks are out of place and the shelf looks messy. What do you do?",
            promptAudio="While stocking, you notice some snacks are out of place and the shelf looks messy. What do you do?",
            icon="lightbulb",
            options=[
                ChoiceOptionDto(id="a", text="Fix it as part of stocking — straighten the items and make the shelf look neat.", symbol="fix", isCorrect=True),
                ChoiceOptionDto(id="b", text="Ignore it — that's someone else's job.", symbol="ignore", isCorrect=False),
                ChoiceOptionDto(id="c", text="Ask Maria to come look at it before you do anything.", symbol="ask", isCorrect=False),
            ],
            correctAnswer="a",
            explanation="Taking initiative to keep the workspace neat is a great workplace skill. You were already stocking — fixing the mess goes with the task.",
            hint="Think about what would make the customer's experience better when they walk by this aisle.",
            xpReward=15),
    ],
    totalXp=45,
    skillPracticed="greeting and accepting tasks",
)

LESSON_COMM_002 = LessonDto(
    id="lesson-communication-002",
    title="Following Directions",
    description="Listen and follow a 3-step task instruction",
    category="Communication",
    gradeBand="9-12",
    order=2,
    locked=False,
    steps=[
        _step("step-1", "multiple-choice",
            "Your supervisor gives you this instruction: 'Please take the delivery box to the stockroom, check the invoice, and let me know if anything is missing.' How many steps are in this instruction?",
            promptAudio="Your supervisor gives you this instruction: Please take the delivery box to the stockroom, check the invoice, and let me know if anything is missing. How many steps are in this instruction?",
            icon="clipboard",
            options=[
                ChoiceOptionDto(id="a", text="One — just take the box.", isCorrect=False),
                ChoiceOptionDto(id="b", text="Three — take the box, check invoice, report missing items.", isCorrect=True),
                ChoiceOptionDto(id="c", text="Two — take the box and check invoice.", isCorrect=False),
            ],
            correctAnswer="b",
            explanation="There are three steps: (1) take the box to the stockroom, (2) check the invoice, (3) let the supervisor know if anything is missing. Breaking down multi-step instructions helps you follow them correctly.",
            hint="Read each action separately: take, check, let know. Count them.",
            xpReward=10),
        _step("step-2", "sequencing",
            "Put these steps in the correct order to follow the supervisor's instruction.",
            promptAudio="Put these steps in the correct order to follow the supervisor's instruction.",
            icon="list",
            sequenceItems=["Check the invoice against the delivery", "Take the delivery box to the stockroom", "Let the supervisor know if anything is missing"],
            correctAnswer="1,2,3",
            explanation="First you take the box to the stockroom, then you check the invoice, then you report back. The order matters because you need to have the box and invoice in the stockroom before you can check and report.",
            hint="Which step needs to happen first — you can't check the invoice until the box is in the stockroom.",
            xpReward=15),
    ],
    totalXp=25,
    skillPracticed="following multi-step directions",
)

LESSON_COMM_003 = LessonDto(
    id="lesson-communication-003",
    title="Asking for Help",
    description="Know when and how to ask your supervisor for support",
    category="Communication",
    gradeBand="9-12",
    order=3,
    locked=False,
    steps=[
        _step("step-1", "multiple-choice",
            "You're stocking the beverage aisle and you can't reach the top shelf. The items are heavy and the ladder isn't nearby. What should you do?",
            promptAudio="You're stocking the beverage aisle and you can't reach the top shelf. The items are heavy and the ladder isn't nearby. What should you do?",
            icon="help",
            options=[
                ChoiceOptionDto(id="a", text="Stop what you're doing and yell for help across the store.", isCorrect=False),
                ChoiceOptionDto(id="b", text="Keep trying harder until you can reach it — never ask for help.", isCorrect=False),
                ChoiceOptionDto(id="c", text="Find your supervisor and ask: 'Can you help me reach the top shelf? I need the ladder.'", isCorrect=True),
            ],
            correctAnswer="c",
            explanation="Asking for help is a good workplace skill — especially when something is unsafe or you can't do it alone. The best approach is to find your supervisor calmly and ask clearly, explaining what you need.",
            hint="What's the safest and most professional way to get help when you can't reach something?",
            xpReward=15),
        _step("step-2", "multiple-choice",
            "You've been working on the register for 20 minutes and a customer just handed you a $100 bill, but you're not sure if it's real. What do you do?",
            promptAudio="You've been working on the register for 20 minutes and a customer just handed you a $100 bill, but you're not sure if it's real. What do you do?",
            icon="help",
            options=[
                ChoiceOptionDto(id="a", text="Assume it's real and put it in the register.", isCorrect=False),
                ChoiceOptionDto(id="b", text="Politely tell the customer you need to check with your supervisor.", isCorrect=True),
                ChoiceOptionDto(id="c", text="Refuse to take the bill and tell the customer to leave.", isCorrect=False),
            ],
            correctAnswer="b",
            explanation="When you're unsure about something like a bill, the right thing to do is politely involve your supervisor. You're not accusing the customer — you're following procedure. Most stores have a policy for checking large bills.",
            hint="Think about store safety procedures — when in doubt, check with a supervisor rather than guessing.",
            xpReward=15),
        _step("step-3", "multiple-choice",
            "A customer asks you a question about a product you don't know the answer to. What do you say?",
            promptAudio="A customer asks you a question about a product you don't know the answer to. What do you say?",
            icon="chat",
            options=[
                ChoiceOptionDto(id="a", text="'I don't know, I'm just a stocker.'", isCorrect=False),
                ChoiceOptionDto(id="b", text="'I'm not sure about that one — let me check with my supervisor and I'll get back to you.'", isCorrect=True),
                ChoiceOptionDto(id="c", text="Ignore the customer and keep working.", isCorrect=False),
            ],
            correctAnswer="b",
            explanation="Even if you don't know the answer, being helpful means acknowledging the customer and finding the right person. Saying 'let me check' is professional and keeps the customer's trust.",
            hint="You don't have to know everything — but you should help the customer find the answer.",
            xpReward=15),
    ],
    totalXp=45,
    skillPracticed="asking for help appropriately",
)

LESSON_HABITS_001 = LessonDto(
    id="lesson-habits-001",
    title="Punctuality Basics",
    description="Arrive on time and be ready to work",
    category="Workplace Habits",
    gradeBand="9-12",
    order=4,
    locked=True,
    steps=[
        _step("step-1", "multiple-choice",
            "Your shift starts at 4:00 PM. What time should you aim to arrive?",
            promptAudio="Your shift starts at 4:00 PM. What time should you aim to arrive?",
            icon="clock",
            options=[
                ChoiceOptionDto(id="a", text="Exactly at 4:00 PM.", isCorrect=False),
                ChoiceOptionDto(id="b", text="5-10 minutes early, around 3:50-3:55 PM.", isCorrect=True),
                ChoiceOptionDto(id="c", text="15 minutes late — the supervisor won't mind.", isCorrect=False),
            ],
            correctAnswer="b",
            explanation="Arriving 5-10 minutes early gives you time to settle in, get any needed supplies, and be ready to start working at your shift time. It shows reliability.",
            hint="Being on time means being ready to work, not just walking through the door at the start time.",
            xpReward=10),
    ],
    totalXp=10,
    skillPracticed="punctuality and readiness",
)

LESSON_HABITS_002 = LessonDto(
    id="lesson-habits-002",
    title="Task Cleanup",
    description="Reset your workspace at the end of a shift",
    category="Workplace Habits",
    gradeBand="9-12",
    order=5,
    locked=True,
    steps=[
        _step("step-1", "sequencing",
            "Put these end-of-shift cleanup steps in the correct order.",
            promptAudio="Put these end-of-shift cleanup steps in the correct order.",
            icon="list",
            sequenceItems=["Put away any supplies you used", "Wipe down your workstation", "Check with supervisor if there's anything else to do", "Clock out"],
            correctAnswer="1,2,3,4",
            explanation="First clean up what you used, then wipe down the station, then check if there's anything else needed, then clock out. Leaving a clean workspace helps the next person and shows professionalism.",
            hint="Think about what you'd want the workspace to look like if you were the next person starting a shift there.",
            xpReward=10),
    ],
    totalXp=10,
    skillPracticed="workspace cleanup and handoff",
)

LESSON_HABITS_003 = LessonDto(
    id="lesson-habits-003",
    title="Teamwork Snapshot",
    description="Work alongside a coworker on a shared task",
    category="Workplace Habits",
    gradeBand="9-12",
    order=6,
    locked=True,
    steps=[
        _step("step-1", "multiple-choice",
            "You're stocking shelves with a coworker, Jordan. Jordan is working on the top shelves and you're doing the lower ones. Jordan looks frustrated and is moving slowly. What's a good thing to do?",
            promptAudio="You're stocking shelves with a coworker, Jordan, who looks frustrated and is moving slowly. What's a good thing to do?",
            icon="star",
            options=[
                ChoiceOptionDto(id="a", text="Ignore it — it's not your problem.", isCorrect=False),
                ChoiceOptionDto(id="b", text="Ask Jordan if they need help with the top shelves.", isCorrect=True),
                ChoiceOptionDto(id="c", text="Tell Jordan to hurry up.", isCorrect=False),
            ],
            correctAnswer="b",
            explanation="Being a good team member means noticing when a coworker might need help and offering it in a friendly way. You don't have to take over — just offering is often enough.",
            hint="What would you want a coworker to do if you were struggling with a task?",
            xpReward=15),
    ],
    totalXp=15,
    skillPracticed="teamwork and offering help",
)

LESSON_RETAIL_001 = LessonDto(
    id="lesson-retail-001",
    title="Retail Role Play",
    description="Practice greeting a customer and helping them find something",
    category="Job Simulations",
    gradeBand="9-12",
    order=7,
    locked=True,
    steps=[
        _step("step-1", "multiple-choice",
            "A customer walks into the store and looks around. They seem to be looking for something but aren't sure where to start. What do you do?",
            promptAudio="A customer walks into the store and looks around, seeming to look for something but not sure where to start. What do you do?",
            icon="map",
            options=[
                ChoiceOptionDto(id="a", text="Walk up and ask: 'Hi there — can I help you find something today?'", isCorrect=True),
                ChoiceOptionDto(id="b", text="Keep stocking and ignore them — customers can ask if they need help.", isCorrect=False),
                ChoiceOptionDto(id="c", text="Watch them from a distance to see what they do first.", isCorrect=False),
            ],
            correctAnswer="a",
            explanation="Greeting a customer who looks like they need help is good customer service. A friendly offer to help makes customers feel welcome and can lead to a sale. It's one of the most important retail skills.",
            hint="What would you want a store employee to do if you walked in looking for something?",
            xpReward=20),
        _step("step-2", "multiple-choice",
            "The customer says they're looking for a specific brand of snacks, but you don't know if the store carries it. What do you say?",
            promptAudio="The customer says they're looking for a specific brand of snacks, but you don't know if the store carries it. What do you say?",
            icon="chat",
            options=[
                ChoiceOptionDto(id="a", text="'We don't carry that here.' (even though you're not sure)", isCorrect=False),
                ChoiceOptionDto(id="b", text="'Let me check — I want to make sure I give you the right answer.' Then look it up or ask your supervisor.", isCorrect=True),
                ChoiceOptionDto(id="c", text="Tell the customer to check the store website themselves.", isCorrect=False),
            ],
            correctAnswer="b",
            explanation="When you're not sure, the right thing to do is check — not guess. Looking it up or asking a supervisor shows you care about giving accurate information. It's better to take a moment to check than to give wrong information.",
            hint="What's more helpful to a customer: a fast wrong answer, or a short delay to find the right answer?",
            xpReward=20),
    ],
    totalXp=40,
    skillPracticed="customer greeting and product lookup",
)

LESSON_PATH = [LESSON_COMM_001, LESSON_COMM_002, LESSON_COMM_003,
               LESSON_HABITS_001, LESSON_HABITS_002, LESSON_HABITS_003,
               LESSON_RETAIL_001]

LESSON_BY_ID = {l.id: l for l in LESSON_PATH}


# ── Quests ────────────────────────────────────────────────────────────────────

MOCK_QUESTS: DailyQuestsDto = DailyQuestsDto(
    date=datetime.datetime.utcnow().strftime("%Y-%m-%d"),
    quests=[
        QuestDto(id="quest-1", title="Complete a lesson", description="Finish one job-readiness lesson today",
                 progress=0, goal=1, reward="20 gems", rewardType="gems", rewardAmount=20, completed=False),
        QuestDto(id="quest-2", title="Maintain your streak", description="Log in and complete at least one lesson to keep your streak going",
                 progress=1, goal=1, reward="Streak Freeze", rewardType="streakFreeze", rewardAmount=1, completed=True),
        QuestDto(id="quest-3", title="Try a new category", description="Complete a lesson from a category you haven't tried yet",
                 progress=0, goal=1, reward="25 gems", rewardType="gems", rewardAmount=25, completed=False),
        QuestDto(id="quest-4", title="Earn 50 XP today", description="Complete lessons to earn at least 50 XP in one day",
                 progress=30, goal=50, reward="30 gems", rewardType="gems", rewardAmount=30, completed=False),
    ],
    totalAvailable=4,
)


# ── Leaderboard ───────────────────────────────────────────────────────────────

MOCK_LEADERBOARD_ENTRIES = [
    LeaderboardEntry(rank=1, userId="student-010", userName="Jordan M.", xpThisWeek=1250, streak=15),
    LeaderboardEntry(rank=2, userId="student-007", userName="Sam T.", xpThisWeek=1100, streak=10),
    LeaderboardEntry(rank=3, userId="student-003", userName="Alex R.", xpThisWeek=980, streak=12),
    LeaderboardEntry(rank=4, userId="student-015", userName="Taylor W.", xpThisWeek=820, streak=8),
    LeaderboardEntry(rank=5, userId="student-022", userName="Casey K.", xpThisWeek=710, streak=6),
    LeaderboardEntry(rank=6, userId="student-009", userName="Morgan L.", xpThisWeek=650, streak=9),
    LeaderboardEntry(rank=7, userId="student-018", userName="Riley P.", xpThisWeek=520, streak=4),
    LeaderboardEntry(rank=8, userId="student-012", userName="Jamie D.", xpThisWeek=440, streak=7),
    LeaderboardEntry(rank=9, userId="student-025", userName="Avery B.", xpThisWeek=380, streak=3),
    LeaderboardEntry(rank=10, userId="student-030", userName="Quinn S.", xpThisWeek=290, streak=5),
]


# ── Portfolio ─────────────────────────────────────────────────────────────────

MOCK_PORTFOLIO: PortfolioDto = PortfolioDto(
    userId="student-001",
    gradeBand="9-12",
    skills=[
        PortfolioSkill(category="Communication",
                       skills=["Greeting supervisors", "Following directions", "Asking for help", "Accepting feedback"],
                       proficiency="practicing", lessonsCompleted=3, lastPracticed=NOW),
        PortfolioSkill(category="Workplace Habits",
                       skills=["Punctuality", "Task cleanup", "Teamwork"],
                       proficiency="intro", lessonsCompleted=0, lastPracticed=None),
        PortfolioSkill(category="Job Simulations — Retail",
                       skills=["Customer greeting", "Product lookup", "Handling customer questions"],
                       proficiency="intro", lessonsCompleted=0, lastPracticed=None),
    ],
    totalLessonsCompleted=3,
    totalXpEarned=2450,
    workExperiences=[
        WorkExperienceDto(id="we-001", type="schoolJob", title="Library Aide",
                          organization="Lincoln High School",
                          startDate="2026-01-15", endDate=None,
                          description="Helped organize books and assisted students with finding materials during study periods.",
                          verified=True),
    ],
    createdAt="2026-08-01T00:00:00Z",
    updatedAt=NOW,
)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# API endpoints
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ── Users ─────────────────────────────────────────────────────────────────────

@app.get("/api/v1/users/{user_id}", response_model=UserStateDto)
def get_user(user_id: str):
    if user_id != "student-001":
        raise HTTPException(status_code=404, detail=f"User not found: {user_id}")
    return MOCK_USER_STATE


@app.get("/api/v1/users/{user_id}/preferences", response_model=AccessibilityPreferencesDto)
def get_preferences(user_id: str):
    if user_id != "student-001":
        raise HTTPException(status_code=404, detail=f"User not found: {user_id}")
    return MOCK_PREFS


@app.put("/api/v1/users/{user_id}/preferences", response_model=AccessibilityPreferencesDto)
def put_preferences(user_id: str, prefs: AccessibilityPreferencesDto):
    if user_id != "student-001":
        raise HTTPException(status_code=404, detail=f"User not found: {user_id}")
    # In a real backend this persists; here we just echo back the submitted prefs.
    return prefs


# ── Lessons ───────────────────────────────────────────────────────────────────

@app.get("/api/v1/lessons/path", response_model=LessonPathDto)
def get_lesson_path(grade_band: str | None = Query(None, pattern="^(k-5|6-8|9-12)$")):
    if grade_band is None:
        # Default to 9-12 when no grade band specified (frontend-first convention).
        grade_band = "9-12"
    if grade_band != "9-12":
        return LessonPathDto(gradeBand=grade_band, lessons=[])
    return LessonPathDto(gradeBand="9-12", lessons=LESSON_PATH)


@app.get("/api/v1/lessons/{lesson_id}", response_model=LessonDto)
def get_lesson(lesson_id: str):
    lesson = LESSON_BY_ID.get(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail=f"Lesson not found: {lesson_id}")
    return lesson


@app.post("/api/v1/lessons/{lesson_id}/attempt", response_model=LessonAttemptResponse)
def submit_attempt(lesson_id: str, stepId: str, optionId: str):
    lesson = LESSON_BY_ID.get(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail=f"Lesson not found: {lesson_id}")
    step = next((s for s in lesson.steps if s.id == stepId), None)
    if not step:
        raise HTTPException(status_code=404, detail=f"Step not found: {stepId}")
    option = next((o for o in (step.options or []) if o.id == optionId), None)
    correct = bool(option.isCorrect) if option else False
    xp_earned = (step.xpReward or 10) if correct else 0
    gems_earned = 1 if correct else 0
    return LessonAttemptResponse(
        success=True,
        correct=correct,
        explanation=step.explanation if correct else None,
        attemptsUsed=1,
        xpEarned=xp_earned,
        gemsEarned=gems_earned,
    )


@app.post("/api/v1/lessons/{lesson_id}/complete", response_model=LessonCompletionResponse)
def complete_lesson(lesson_id: str):
    lesson = LESSON_BY_ID.get(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail=f"Lesson not found: {lesson_id}")
    total_xp = sum((s.xpReward or 10) for s in lesson.steps)
    achievements_unlocked: list[str] = []
    if lesson_id == "lesson-communication-001":
        achievements_unlocked.append("first-lesson")
    if "communication" in lesson_id and (hash(lesson_id) % 3 == 0):
        achievements_unlocked.append("asking-help")
    return LessonCompletionResponse(
        success=True,
        xpEarned=total_xp,
        gemsEarned=len(lesson.steps),
        achievementsUnlocked=achievements_unlocked,
        newLevel=None,
        energyDelta=-1,
    )


# ── Quests ────────────────────────────────────────────────────────────────────

@app.get("/api/v1/quests/daily", response_model=DailyQuestsDto)
def get_daily_quests():
    return MOCK_QUESTS


@app.post("/api/v1/quests/{quest_id}/complete", response_model=dict)
def complete_quest(quest_id: str):
    quest = next((q for q in MOCK_QUESTS.quests if q.id == quest_id), None)
    if not quest:
        raise HTTPException(status_code=404, detail=f"Quest not found: {quest_id}")
    if quest.completed:
        return {"success": True, "gemsEarned": 0, "xpEarned": 0}
    gems = quest.rewardAmount if quest.rewardType == "gems" else 0
    xp = 10
    return {"success": True, "gemsEarned": gems, "xpEarned": xp}


# ── Leaderboard ───────────────────────────────────────────────────────────────

@app.get("/api/v1/leaderboard", response_model=LeaderboardDto)
def get_leaderboard(mode: str = Query(..., pattern="^(personal|class|friendly)$")):
    if mode == "personal":
        return LeaderboardDto(mode="personal", weekOf=WEEK_OF, entries=[])
    if mode == "class":
        return LeaderboardDto(mode="class", weekOf=WEEK_OF, entries=[],
                              classGoal=50, classProgress=38)
    return LeaderboardDto(mode="friendly", weekOf=WEEK_OF,
                          entries=MOCK_LEADERBOARD_ENTRIES[:10], isOptedIn=True)


# ── Portfolio ─────────────────────────────────────────────────────────────────

@app.get("/api/v1/portfolio/{user_id}", response_model=PortfolioDto)
def get_portfolio(user_id: str):
    if user_id != "student-001":
        raise HTTPException(status_code=404, detail=f"Portfolio not found for user: {user_id}")
    return MOCK_PORTFOLIO
