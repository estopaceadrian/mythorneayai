/**
 * Course metadata for the JobReady Certificate shell.
 */

export const PROGRAM_NAME = "JobReady Certificate";

export type TopicView =
  | "material"
  | "progress"
  | "notes"
  | "messages"
  | "faq"
  | "glossary"
  | "info";

export interface TopicMeta {
  slug: string;
  category: string;
  title: string;
  summary: string;
  about: string;
  level: string;
  howToPass: string;
  objectives: string[];
  faq: { q: string; a: string }[];
  glossary: { term: string; meaning: string }[];
}

const TOPICS: TopicMeta[] = [
  {
    slug: "intro-1",
    category: "Getting Started",
    title: "Getting Started",
    summary: "How JobReady works — XP, energy, and Resume.",
    about:
      "A short intro so you know where to tap, what energy is for, and how a streak grows when you come back.",
    level: "Beginner",
    howToPass: "Finish both modules. You can review them anytime.",
    objectives: ["Open My Learning and resume a module", "Use energy without burning out"],
    faq: [
      {
        q: "Where do I start each day?",
        a: "Open My Learning. In Progress lists every module you’ve started — tap Resume.",
      },
    ],
    glossary: [
      { term: "XP", meaning: "Points you earn for finishing practice. They add up toward your level." },
      { term: "Energy", meaning: "How much practice you can do right now. It comes back over time." },
    ],
  },
  {
    slug: "math-1",
    category: "Mathematics",
    title: "Math 1",
    summary: "Count, make change, and check a total before you charge a customer.",
    about:
      "Math 1 is workplace number sense: price tags, a till, and change you count out so the customer can see it. Slow and careful beats fast and wrong.",
    level: "Beginner",
    howToPass: "Finish all five modules. You can review a module anytime.",
    objectives: ["Count bills in a till", "Make change for a $10", "Ask for a recount when a total looks off"],
    faq: [
      {
        q: "What if I’m slow at math?",
        a: "That’s okay. Take your time and count twice. Fast and wrong costs the store more.",
      },
    ],
    glossary: [
      { term: "Till", meaning: "The cash drawer in the register." },
      { term: "Change", meaning: "The money you give back when someone pays with a larger bill." },
    ],
  },
  {
    slug: "science-1",
    category: "General Science",
    title: "General Science 1",
    summary: "Observe, stay safe, and notice living things and matter around a shift.",
    about:
      "General Science 1 connects classroom science to a job: careful looking, spills, lifting, labels on bottles, and heat. You practice stopping when something could hurt someone.",
    level: "Beginner",
    howToPass: "Finish all five modules. Safety in the lab and store is the one you’re on now.",
    objectives: [
      "Make a careful observation",
      "Stay with a spill until it is marked",
      "Get help with a heavy load",
    ],
    faq: [
      {
        q: "Is this a real science lab?",
        a: "It’s practice. The same habits show up in a store: warn people, get help, don’t mix chemicals you don’t know.",
      },
    ],
    glossary: [
      { term: "Hazard", meaning: "Something that could hurt a person — a spill, a heavy lift, a shaky shelf." },
      { term: "Observation", meaning: "What you notice with your senses, written so someone else can use it." },
    ],
  },
  {
    slug: "digital-1",
    category: "Digital Workplace",
    title: "Digital Workplace",
    summary: "Sign in on a work tablet and look up a product in the app.",
    about:
      "Lots of shifts use a tablet. You’ll keep your PIN private and search for a product instead of guessing the aisle.",
    level: "Beginner",
    howToPass: "Finish both lessons.",
    objectives: ["Keep a work PIN private", "Search the store app for a product"],
    faq: [
      {
        q: "Can I share my PIN so a coworker can finish faster?",
        a: "No. Each person should have their own access. Ask a supervisor to help them sign in.",
      },
    ],
    glossary: [
      { term: "PIN", meaning: "A short secret number that unlocks your work tablet." },
      { term: "Lookup", meaning: "Searching the app for an item instead of guessing." },
    ],
  },
  {
    slug: "comm-1",
    category: "Communication",
    title: "Communication 1",
    summary: "Greet people, follow directions, and ask for help when you need it.",
    about: "Practice the talking and listening you use on a shift.",
    level: "Beginner",
    howToPass: "Finish every lesson in this course.",
    objectives: ["Greet a supervisor", "Follow a 3-step direction", "Ask for help"],
    faq: [{ q: "When does this open?", a: "After Math 1. You can still browse the course page now." }],
    glossary: [{ term: "Supervisor", meaning: "The person who leads your shift." }],
  },
  {
    slug: "habits-1",
    category: "Workplace Habits",
    title: "Workplace Habits",
    summary: "Show up on time, reset your area, and work alongside a teammate.",
    about: "Reliable habits make you someone a team can count on.",
    level: "Beginner",
    howToPass: "Finish every lesson in this course.",
    objectives: ["Arrive ready to work", "Reset your station"],
    faq: [{ q: "When does this open?", a: "After Digital Workplace." }],
    glossary: [{ term: "Station", meaning: "The area you are responsible for on a shift." }],
  },
  {
    slug: "customer-1",
    category: "Customer service",
    title: "Customer Ready",
    summary: "Greet a customer and keep a line moving without rushing.",
    about: "Customers notice when you are calm and clear.",
    level: "Beginner",
    howToPass: "Finish every lesson in this course.",
    objectives: ["Greet a customer", "Keep a line moving"],
    faq: [{ q: "When does this open?", a: "After Workplace Habits." }],
    glossary: [{ term: "Line", meaning: "People waiting to check out or get help." }],
  },
  {
    slug: "shift-1",
    category: "Job simulations",
    title: "On the Job",
    summary: "Put the path together on a short store-floor simulation.",
    about: "A short practice shift that uses science, math, and talking to people.",
    level: "Beginner",
    howToPass: "Finish the simulation lessons.",
    objectives: ["Use what you learned on one short shift"],
    faq: [{ q: "When does this open?", a: "This is the last course in the JobReady Certificate." }],
    glossary: [{ term: "Shift", meaning: "The block of time you are scheduled to work." }],
  },
];

export function getTopicBySlug(slug: string): TopicMeta | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

export interface CoachMessage {
  id: string;
  title: string;
  body: string;
  time: string;
  actionLabel: string;
  href: string;
}

export function topicMessages(slug: string): CoachMessage[] {
  if (slug === "intro-1") {
    return [
      {
        id: "ii1",
        title: "Getting Started is complete",
        body: "Nice work. General Science 1 is next — Resume Wet floor when you’re ready.",
        time: "This week",
        actionLabel: "Open General Science 1",
        href: "/learning/science-1",
      },
    ];
  }
  if (slug === "math-1") {
    return [
      {
        id: "mm1",
        title: "You’re in Module 4",
        body: "Math 1 — Making change. Resume Make change when you’re ready.",
        time: "This morning",
        actionLabel: "Resume lecture",
        href: "/learning/math-1/item/m1u4i3",
      },
    ];
  }
  if (slug === "science-1") {
    return [
      {
        id: "ss1",
        title: "You’re in Module 3",
        body: "General Science 1 — Safety in the lab and store. Resume Wet floor when you’re ready.",
        time: "Today",
        actionLabel: "Resume lecture",
        href: "/learning/science-1/item/s1u3i3",
      },
    ];
  }
  return [
    {
      id: "m0",
      title: "This module is waiting",
      body: "Finish an In Progress module, then this one will unlock.",
      time: "This week",
      actionLabel: "Back to My Learning",
      href: "/learning",
    },
  ];
}

export const TOPIC_VIEWS: { id: TopicView; label: string }[] = [
  { id: "progress", label: "Progress" },
  { id: "notes", label: "Notes" },
  { id: "messages", label: "Messages" },
];
