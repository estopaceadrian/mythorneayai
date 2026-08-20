import type { CourseItemKind } from "../types/api";
import type { FlatCourseItem } from "./course-outlines";

export interface TranscriptLine {
  startSec: number;
  text: string;
}

export interface LectureFile {
  id: string;
  name: string;
  ext: string;
  label: string;
}

export interface ReadingStep {
  title: string;
  body: string;
}

export interface LectureContent {
  itemId: string;
  title: string;
  kind: CourseItemKind;
  minutes: number;
  durationSec: number;
  summary: string;
  instructor: string;
  transcript: TranscriptLine[];
  paragraphs: string[];
  steps: ReadingStep[];
  attachment?: { name: string; type: string };
  practiceNote: string;
  practiceXp: number;
  files: LectureFile[];
}

const INSTRUCTORS: Record<string, string> = {
  "intro-1": "Coach Alex",
  "math-1": "Coach Sam",
  "science-1": "Coach Maya",
};

const RICH: Record<string, Partial<LectureContent>> = {
  m1u4i1: {
    summary: "A short talk about slowing down at the register so the customer can see every bill you count.",
    transcript: [
      { startSec: 0, text: "When you make change, count it out where the customer can see it." },
      { startSec: 8, text: "Start with the coins, then the bills, and say the total as you go." },
      { startSec: 18, text: "If you lose count, stop. Start over. Nobody is late for a correct total." },
      { startSec: 32, text: "A smile and a slow count beat a fast count that is wrong." },
      { startSec: 48, text: "Next, you will read how to count change so they can watch your hands." },
    ],
    paragraphs: [
      "Count out loud. Put each bill on the counter. The customer should see the same numbers you see.",
    ],
  },
  m1u4i2: {
    summary: "How to count change back so the customer can watch your hands and hear the total.",
    paragraphs: [
      "Making change is not a race. The customer paid with a bill. You owe them the difference. Count that difference onto the counter, in order, so they can see it.",
      "If the sale is $6.25 and they give you $10, you owe $3.75. Coins first, then bills. Say each amount as you set it down.",
    ],
    steps: [
      {
        title: "Step 1",
        body: "Look at the register total. Say it once, quietly, so you lock it in.",
      },
      {
        title: "Step 2",
        body: "Count coins up to the next dollar, then bills up to the amount they paid. Keep your hands on the counter.",
      },
    ],
    attachment: { name: "Change-count-card", type: "PDF" },
  },
  m1u4i3: {
    summary: "Practice counting change for a $10 bill. This does not change your course grade — it is to check that the steps feel steady.",
    practiceNote:
      "You will see a customer, a total, and a $10 bill. Count the change in order. You can try as many times as you need.",
    practiceXp: 80,
  },
  m1u4i4: {
    summary: "What to do when someone pays with a fifty or a hundred and the sale is small.",
    paragraphs: [
      "A large bill is not a problem. It is a reason to slow down and, if you are unsure, ask a supervisor before you open the drawer.",
      "Never put a large bill in the drawer until you have counted the change onto the counter. That way you still have the bill if you need to start over.",
    ],
    steps: [
      {
        title: "Step 1",
        body: "Hold the large bill on the register, not in the drawer, until change is counted.",
      },
      {
        title: "Step 2",
        body: "If the drawer does not have enough small bills, call a supervisor. Do not guess.",
      },
    ],
  },
  m1u4i5: {
    summary: "A short talk about pausing when a register total looks too high or too low.",
    transcript: [
      { startSec: 0, text: "If a total looks wrong, you do not have to charge it." },
      { startSec: 10, text: "Stop. Recount. Ask a supervisor if it still looks off." },
      { startSec: 22, text: "Customers would rather wait ten seconds than pay the wrong amount." },
      { startSec: 38, text: "You are allowed to say, I want to double-check this." },
      { startSec: 55, text: "Next you will read how to balance speed and being right." },
    ],
  },
  m1u4i6: {
    summary: "Speed matters on a busy shift. Being right matters more.",
    paragraphs: [
      "A line at the register is stressful. Your job is still a correct total. If you rush and miss a zero, the store and the customer both lose.",
      "A good habit: glance at the total before you hit charge. If it looks surprising, pause.",
    ],
    steps: [
      { title: "Step 1", body: "Read the total out loud once before you take payment." },
      { title: "Step 2", body: "If it does not match what you expected, do not charge. Get a supervisor." },
    ],
  },
  m1u4i7: {
    summary: "Practice spotting a total that does not match the items on the counter.",
    practiceNote:
      "You will compare a short list of prices with a register total. If they do not match, you stop and ask for a recount.",
    practiceXp: 80,
  },
  s1u3i1: {
    summary: "A short talk about walking an aisle the way you would walk a lab — looking down as well as ahead.",
    transcript: [
      { startSec: 0, text: "A wet floor is a hazard even if you did not spill it." },
      { startSec: 9, text: "You stop. You warn people. You stay until it is marked." },
      { startSec: 20, text: "Feeling new is not a reason to walk past something that can hurt someone." },
      { startSec: 34, text: "Science class and a store share that rule." },
      { startSec: 48, text: "Next you will read what a wet floor actually does." },
    ],
  },
  s1u3i2: {
    summary: "Why a spill on tile is more than a mess — it is a slip risk.",
    paragraphs: [
      "Water on tile is almost invisible from a few steps away. People look at shelves, not at the floor. That is why a spill needs a cone or a person standing there until it is cleaned.",
      "You do not need to mop it yourself if that is not your job. You do need to stop the next person from walking into it.",
    ],
    steps: [
      { title: "Step 1", body: "Do not walk around it and hope. Stand near it and say, wet floor." },
      { title: "Step 2", body: "Send someone for a cone or a supervisor. Stay until help arrives." },
    ],
    attachment: { name: "Spill-warning-card", type: "PDF" },
  },
  s1u3i3: {
    summary: "Practice what you do first when you see a wet floor. This check does not count toward your grade.",
    practiceNote:
      "You will see a short scene in an aisle. Choose the next safe action. You can try again as many times as you need.",
    practiceXp: 80,
  },
  s1u3i4: {
    summary: "Closed shoes, gloves when you need them, and why a lab coat is like a store apron.",
    paragraphs: [
      "In a lab you cover skin because spills happen. In a store, closed shoes and an apron do the same job: they keep a splash or a dropped jar from becoming an injury.",
      "If the rule is gloves for a chemical or for food, you put them on before you start, not after you notice a problem.",
    ],
    steps: [
      { title: "Step 1", body: "Check your shoes and apron before you go on the floor." },
      { title: "Step 2", body: "If a task needs gloves, stop and get them. Do not skip that step to save time." },
    ],
  },
  s1u3i5: {
    summary: "A short talk about asking for a second person before you lift something heavy.",
    transcript: [
      { startSec: 0, text: "If a box feels too heavy on the first try, it is too heavy." },
      { startSec: 12, text: "Get a teammate. Count together. Lift with your legs, not your back." },
      { startSec: 28, text: "Pride is not worth a hurt back on day three of a job." },
      { startSec: 44, text: "Next you will read how to balance safety and finishing the task." },
    ],
  },
  s1u3i6: {
    summary: "You can still get the job done. You just do not do it alone when it is unsafe.",
    paragraphs: [
      "A supervisor would rather you take two extra minutes than send someone home hurt. Asking for help is part of the job, not a failure.",
    ],
    steps: [
      { title: "Step 1", body: "Test the weight with one corner. If it does not move easily, stop." },
      { title: "Step 2", body: "Ask a teammate by name: Can you lift this with me?" },
    ],
  },
  s1u3i7: {
    summary: "Practice choosing a safe lift with a teammate.",
    practiceNote: "You will see a heavy load and two choices: lift alone, or get help. Pick the safe one.",
    practiceXp: 70,
  },
  s1u3i8: {
    summary: "Practice telling a supervisor about a hazard even if you just started.",
    practiceNote: "You will choose what to say. Short and clear is enough: I saw a spill in aisle three.",
    practiceXp: 70,
  },
  m1w1: {
    summary: "JobReady has a community of learners. You can read posts and ask a question when you are stuck.",
    paragraphs: [
      "You do not have to learn alone. Other students are on the same Math 1 path.",
      "If a step feels confusing, write one sentence about what you tried. A coach or classmate can help from there.",
    ],
  },
  m1w2: {
    summary: "A short list of Math 1 words you can keep beside you on a shift.",
    paragraphs: [
      "Till: the cash drawer. Change: money you give back. Recount: count again when a total looks off.",
      "You can open Workplace words in the course menu any time.",
    ],
  },
  m1w3: {
    summary: "You finished the Math 1 lessons. Slow and careful counting is the habit to keep.",
    transcript: [
      { startSec: 0, text: "You made it to the end of Math 1." },
      { startSec: 8, text: "The skill is not speed. It is counting so the customer can see it." },
      { startSec: 20, text: "Next you will use these habits on a real-looking shift in later courses." },
    ],
  },
  m1w4: {
    summary: "Communication 1 is next after Math 1. You will practice greeting people and asking for help.",
    paragraphs: [
      "Coming up: Communication 1. Same short videos and practice, new skill — talking at work.",
      "You can start it from My Learning when Math 1 is complete.",
    ],
  },
  s1w1: {
    summary: "Say hello in the JobReady community if you want a teammate while you learn science safety.",
    paragraphs: [
      "Other learners are practicing spills and lifting too. You can read how they asked for help.",
    ],
  },
  s1w2: {
    summary: "Hazard, observation, wet-floor sign — words from General Science 1.",
    paragraphs: [
      "A hazard can hurt someone. An observation is what you notice and write so someone else can use it.",
    ],
  },
  s1w3: {
    summary: "You finished General Science 1. Stopping for a spill is the habit to keep.",
    transcript: [
      { startSec: 0, text: "Science on a shift is noticing, then acting." },
      { startSec: 10, text: "If the floor is wet, stay with it until it is marked." },
    ],
  },
  s1w4: {
    summary: "Math 1 is next if you have not started it, or Communication 1 if Math is done.",
    paragraphs: [
      "Coming up next in JobReady: keep the same slow pace. The next course uses short practice too.",
    ],
  },
};

function fallbackTranscript(title: string, kind: CourseItemKind): TranscriptLine[] {
  if (kind !== "video") return [];
  return [
    { startSec: 0, text: `Today we are going to talk about ${title.toLowerCase()}.` },
    { startSec: 8, text: "Watch once. You can pause any time and read the transcript on the right." },
    { startSec: 20, text: "The next item in this module will let you practice the same idea." },
    { startSec: 34, text: "Take it slow. Careful beats fast on a real shift." },
  ];
}

function fallbackParagraphs(item: FlatCourseItem): string[] {
  return [
    `${item.title} is part of Module ${item.unitNumber}: ${item.unitTitle}.`,
    item.kind === "reading"
      ? "Read the steps once. If a word is new, check Workplace words in the course menu when you go back."
      : item.kind === "quiz"
        ? "This challenge checks the module. It counts toward your grade. Take it slow."
        : "This item is here so you can see the idea before you practice it.",
  ];
}

export function getLectureContent(courseId: string, item: FlatCourseItem): LectureContent {
  const rich = RICH[item.id] ?? {};
  const durationSec = Math.max(60, item.minutes * 60);
  const instructor = INSTRUCTORS[courseId] ?? "Coach Alex";
  const transcript = rich.transcript ?? fallbackTranscript(item.title, item.kind);
  const paragraphs = rich.paragraphs ?? fallbackParagraphs(item);
  const files: LectureFile[] =
    item.kind === "video"
      ? [
          { id: "v240", name: "Lecture video (240p)", ext: "mp4", label: "mp4" },
          { id: "v720", name: "Lecture video (720p)", ext: "mp4", label: "mp4" },
          { id: "sub", name: "Subtitles (English)", ext: "vtt", label: "WebVTT" },
          { id: "tr", name: "Transcript (English)", ext: "txt", label: "txt" },
        ]
      : [
          { id: "tr", name: "Transcript (English)", ext: "txt", label: "txt" },
          ...(item.kind === "reading"
            ? [{ id: "read", name: item.title, ext: "txt", label: "txt" }]
            : []),
        ];

  return {
    itemId: item.id,
    title: item.title,
    kind: item.kind,
    minutes: item.minutes,
    durationSec,
    summary:
      rich.summary ??
      `${item.title} — ${item.kind === "quiz" ? "a graded challenge" : item.kind === "practice" ? "a short practice" : "a short lesson"} in ${item.sectionTitle}.`,
    instructor,
    transcript,
    paragraphs,
    steps: rich.steps ?? [],
    attachment: rich.attachment,
    practiceNote:
      rich.practiceNote ??
      (item.kind === "quiz"
        ? "This challenge checks the module. It counts toward your grade. You can review a missed question after you submit."
        : "This practice checks that the idea is clear. It does not count toward your grade. You can try as many times as you need."),
    practiceXp: rich.practiceXp ?? 60,
    files,
  };
}

export function transcriptAsText(content: LectureContent) {
  return content.transcript.map((line) => `[${formatClock(line.startSec)}] ${line.text}`).join("\n");
}

export function formatClock(totalSec: number) {
  const clamped = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
