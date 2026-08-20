import type { CourseItemDto, CourseSectionDto, CourseUnitDto } from "../types/api";

function item(
  id: string,
  title: string,
  kind: CourseItemDto["kind"],
  minutes: number,
  status: CourseItemDto["status"],
  lessonId?: string,
  grade?: string,
): CourseItemDto {
  return { id, title, kind, minutes, status, lessonId, grade };
}

function challengeSection(
  prefix: string,
  moduleNumber: number,
  status: "complete" | "upcoming" | "ready",
  lessonId?: string,
): CourseSectionDto {
  const done = status === "complete";
  const glossaryDone = done || status === "ready";
  return {
    id: `${prefix}-challenge`,
    title: `Module ${moduleNumber} challenge`,
    complete: done,
    items: [
      item(
        `${prefix}g`,
        `Glossary terms from module ${moduleNumber}`,
        "reading",
        2,
        glossaryDone ? "complete" : "upcoming",
      ),
      item(
        `${prefix}q`,
        `Module ${moduleNumber} challenge`,
        "quiz",
        20,
        done ? "complete" : "upcoming",
        lessonId,
        done ? "100%" : "--",
      ),
    ],
  };
}

function wrapUpSection(
  prefix: string,
  glossaryLabel: string,
  status: "complete" | "upcoming" = "upcoming",
): CourseSectionDto {
  const done = status === "complete";
  const itemStatus = done ? "complete" : "upcoming";
  return {
    id: `${prefix}-wrap`,
    title: "Course wrap-up",
    complete: done,
    items: [
      item(`${prefix}w1`, "Join the community", "reading", 2, itemStatus),
      item(`${prefix}w2`, `${glossaryLabel} glossary`, "reading", 2, itemStatus),
      item(`${prefix}w3`, "Congratulations! Course wrap-up", "video", 3, itemStatus),
      item(`${prefix}w4`, "Coming up next...", "reading", 4, itemStatus),
    ],
  };
}

export const MATH_1_UNITS: CourseUnitDto[] = [
  {
    id: "math-1-u1",
    number: 1,
    title: "Numbers at work",
    status: "complete",
    description: "Read numbers on signs, tags, and a register so you know what they mean on a shift.",
    objectives: ["Read a price tag", "Tell ones from tens"],
    videosLeftMin: 0,
    readingsLeftMin: 0,
    practiceDone: true,
    sections: [
      {
        id: "math-1-u1-s1",
        title: "Place value",
        complete: true,
        items: [
          item("m1u1i1", "What a price tag is telling you", "video", 3, "complete"),
          item("m1u1i2", "Ones, tens, and hundreds", "reading", 4, "complete"),
          item("m1u1i3", "Read the tag", "practice", 5, "complete", "lesson-math-001"),
        ],
      },
      challengeSection("m1u1", 1, "complete", "lesson-math-001"),
    ],
  },
  {
    id: "math-1-u2",
    number: 2,
    title: "Count and compare",
    status: "complete",
    description: "Count a small stack of bills and say which amount is larger.",
    objectives: ["Count by 1s and 5s", "Compare two totals"],
    videosLeftMin: 0,
    readingsLeftMin: 0,
    practiceDone: true,
    sections: [
      {
        id: "math-1-u2-s1",
        title: "Counting bills",
        complete: true,
        items: [
          item("m1u2i1", "Count the till", "video", 4, "complete"),
          item("m1u2i2", "Which drawer has more?", "practice", 5, "complete", "lesson-math-001"),
        ],
      },
      challengeSection("m1u2", 2, "complete", "lesson-math-001"),
    ],
  },
  {
    id: "math-1-u3",
    number: 3,
    title: "Money on the shift",
    status: "complete",
    description: "Name coins and bills, then add a small set without rushing.",
    objectives: ["Name common coins", "Add a short list of bills"],
    videosLeftMin: 0,
    readingsLeftMin: 0,
    practiceDone: true,
    sections: [
      {
        id: "math-1-u3-s1",
        title: "Coins and bills",
        complete: true,
        items: [
          item("m1u3i1", "Meet the till", "video", 3, "complete"),
          item("m1u3i2", "Add four bills", "practice", 6, "complete", "lesson-math-001"),
        ],
      },
      challengeSection("m1u3", 3, "complete", "lesson-math-001"),
    ],
  },
  {
    id: "math-1-u4",
    number: 4,
    title: "Make change and check a total",
    status: "current",
    description:
      "Give the right change so the customer can see it, then pause if a register total looks off. This is the heart of Math 1 — slow and careful beats fast and wrong.",
    objectives: [
      "Count change back from a $10 bill",
      "Stop and recount when a total doesn’t match",
      "Ask a supervisor before charging a surprising total",
    ],
    videosLeftMin: 5,
    readingsLeftMin: 8,
    practiceDone: false,
    sections: [
      {
        id: "math-1-u4-s0",
        title: "Get started",
        complete: true,
        items: [
          item("m1u4i1", "Feel confident with money", "video", 1, "complete"),
          item("m1u4i2", "Count change so they can see it", "reading", 4, "complete"),
        ],
      },
      {
        id: "math-1-u4-s1",
        title: "Make the change",
        complete: false,
        items: [
          item("m1u4i3", "Make change", "practice", 6, "current", "lesson-math-002"),
          item("m1u4i4", "When a customer pays with a large bill", "reading", 4, "upcoming"),
        ],
      },
      {
        id: "math-1-u4-s2",
        title: "Check the total",
        complete: false,
        items: [
          item("m1u4i5", "When the register looks wrong", "video", 3, "upcoming"),
          item("m1u4i6", "Balance speed and accuracy", "reading", 4, "upcoming"),
          item("m1u4i7", "Double-check a total", "practice", 6, "upcoming", "lesson-math-003"),
        ],
      },
      challengeSection("m1u4", 4, "complete", "lesson-math-003"),
    ],
  },
  {
    id: "math-1-u5",
    number: 5,
    title: "Word problems on the floor",
    status: "upcoming",
    description: "Turn a spoken request into numbers: how many, how much, how much left.",
    objectives: ["Pick the numbers out of a sentence", "Choose add or subtract"],
    videosLeftMin: 6,
    readingsLeftMin: 5,
    practiceDone: false,
    sections: [
      {
        id: "math-1-u5-s1",
        title: "From words to numbers",
        items: [
          item("m1u5i1", "Listen for the numbers", "video", 4, "upcoming"),
          item("m1u5i2", "How many are left?", "practice", 6, "upcoming", "lesson-math-003"),
        ],
      },
      challengeSection("m1u5", 5, "upcoming", "lesson-math-003"),
      wrapUpSection("m1", "Math 1"),
    ],
  },
];

export const SCIENCE_1_UNITS: CourseUnitDto[] = [
  {
    id: "sci-1-u1",
    number: 1,
    title: "Observe and measure",
    status: "complete",
    description: "Use your eyes and a simple tool to notice what’s happening, then write it down.",
    objectives: ["Make a careful observation", "Record one measurement"],
    videosLeftMin: 0,
    readingsLeftMin: 0,
    practiceDone: true,
    sections: [
      {
        id: "sci-1-u1-s1",
        title: "Looking closely",
        complete: true,
        items: [
          item("s1u1i1", "What counts as an observation", "video", 3, "complete"),
          item("s1u1i2", "Write it so someone else can use it", "reading", 4, "complete"),
        ],
      },
      challengeSection("s1u1", 1, "complete", "lesson-safety-001"),
    ],
  },
  {
    id: "sci-1-u2",
    number: 2,
    title: "Living things at work",
    status: "complete",
    description: "Plants, people, and food safety — living things you meet on a shift.",
    objectives: ["Name living vs non-living", "Wash hands before food tasks"],
    videosLeftMin: 0,
    readingsLeftMin: 0,
    practiceDone: true,
    sections: [
      {
        id: "sci-1-u2-s1",
        title: "Hands and food",
        complete: true,
        items: [
          item("s1u2i1", "Why we wash", "video", 3, "complete"),
          item("s1u2i2", "Living vs not living on the floor", "reading", 5, "complete"),
        ],
      },
      challengeSection("s1u2", 2, "complete", "lesson-safety-001"),
    ],
  },
  {
    id: "sci-1-u3",
    number: 3,
    title: "Safety in the lab and store",
    status: "current",
    description:
      "Science class and a store share the same rule: if something can hurt someone, you stop, warn others, and get help. You’ll practice spills, lifting, and speaking up.",
    objectives: [
      "Stay with a spill until it is marked",
      "Get help with a heavy load",
      "Tell a supervisor about a hazard even if you are new",
    ],
    videosLeftMin: 8,
    readingsLeftMin: 6,
    practiceDone: false,
    sections: [
      {
        id: "sci-1-u3-s0",
        title: "Get started",
        complete: true,
        items: [
          item("s1u3i1", "Feel confident in the aisle", "video", 1, "complete"),
          item("s1u3i2", "What a wet floor does", "reading", 3, "complete"),
        ],
      },
      {
        id: "sci-1-u3-s1",
        title: "Spot the hazard",
        complete: false,
        items: [
          item("s1u3i3", "Wet floor", "practice", 5, "current", "lesson-safety-001"),
          item("s1u3i4", "Lab coat, gloves, closed shoes", "reading", 3, "upcoming"),
        ],
      },
      {
        id: "sci-1-u3-s2",
        title: "Move and report",
        complete: false,
        items: [
          item("s1u3i5", "Lift with a teammate", "video", 3, "upcoming"),
          item("s1u3i6", "Balance safety and getting the job done", "reading", 4, "upcoming"),
          item("s1u3i7", "Lift with care", "practice", 5, "upcoming", "lesson-safety-002"),
          item("s1u3i8", "Tell someone", "practice", 5, "upcoming", "lesson-safety-003"),
        ],
      },
      challengeSection("s1u3", 3, "ready", "lesson-safety-003"),
    ],
  },
  {
    id: "sci-1-u4",
    number: 4,
    title: "Matter and mixes",
    status: "upcoming",
    description: "Solids, liquids, and why you don’t mix cleaners unless a supervisor says so.",
    objectives: ["Name solid vs liquid", "Never mix unknown chemicals"],
    videosLeftMin: 7,
    readingsLeftMin: 5,
    practiceDone: false,
    sections: [
      {
        id: "sci-1-u4-s1",
        title: "What’s in the bottle",
        items: [
          item("s1u4i1", "Read the label first", "video", 4, "upcoming"),
          item("s1u4i2", "Solids, liquids, and spills", "reading", 5, "upcoming"),
        ],
      },
      challengeSection("s1u4", 4, "upcoming"),
    ],
  },
  {
    id: "sci-1-u5",
    number: 5,
    title: "Energy around us",
    status: "upcoming",
    description: "Heat, light, and unplugging equipment the safe way at the end of a shift.",
    objectives: ["Name a heat source", "Unplug with dry hands"],
    videosLeftMin: 5,
    readingsLeftMin: 4,
    practiceDone: false,
    sections: [
      {
        id: "sci-1-u5-s1",
        title: "Heat and power",
        items: [
          item("s1u5i1", "Warm, hot, too hot", "video", 3, "upcoming"),
          item("s1u5i2", "End of shift: power down", "reading", 4, "upcoming"),
        ],
      },
      challengeSection("s1u5", 5, "upcoming"),
      wrapUpSection("s1", "General Science 1"),
    ],
  },
];

export const INTRO_1_UNITS: CourseUnitDto[] = [
  {
    id: "intro-1-u1",
    number: 1,
    title: "How JobReady works",
    status: "complete",
    description: "Find Resume, spend energy on one short practice, then take a break.",
    objectives: ["Open My Learning and resume", "Use energy without burning out"],
    videosLeftMin: 0,
    readingsLeftMin: 0,
    practiceDone: true,
    sections: [
      {
        id: "intro-1-u1-s1",
        title: "Get started",
        complete: true,
        items: [
          item("i1u1i1", "Welcome to JobReady", "video", 2, "complete"),
          item("i1u1i2", "Where to tap each day", "reading", 3, "complete"),
          item("i1u1i3", "Welcome to JobReady", "practice", 5, "complete", "lesson-intro-001"),
        ],
      },
      challengeSection("i1u1", 1, "complete", "lesson-intro-001"),
    ],
  },
  {
    id: "intro-1-u2",
    number: 2,
    title: "Energy and streaks",
    status: "complete",
    description: "XP, energy, and coming back tomorrow so a streak can grow.",
    objectives: ["Finish one practice when energy is low", "Come back the next day"],
    videosLeftMin: 0,
    readingsLeftMin: 0,
    practiceDone: true,
    sections: [
      {
        id: "intro-1-u2-s1",
        title: "Keep going",
        complete: true,
        items: [
          item("i1u2i1", "What a streak is", "video", 2, "complete"),
          item("i1u2i2", "Energy and streaks", "practice", 5, "complete", "lesson-intro-002"),
        ],
      },
      challengeSection("i1u2", 2, "complete", "lesson-intro-002"),
      wrapUpSection("i1", "Getting Started", "complete"),
    ],
  },
];

export function unitsForCourse(id: string): CourseUnitDto[] {
  if (id === "math-1") return MATH_1_UNITS;
  if (id === "science-1") return SCIENCE_1_UNITS;
  if (id === "intro-1") return INTRO_1_UNITS;
  return [];
}

export type FlatCourseItem = CourseUnitDto["sections"][number]["items"][number] & {
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  sectionId: string;
  sectionTitle: string;
};

export function flattenCourseItems(units: CourseUnitDto[]): FlatCourseItem[] {
  const out: FlatCourseItem[] = [];
  for (const unit of units) {
    for (const section of unit.sections) {
      for (const entry of section.items) {
        out.push({
          ...entry,
          unitId: unit.id,
          unitNumber: unit.number,
          unitTitle: unit.title,
          sectionId: section.id,
          sectionTitle: section.title,
        });
      }
    }
  }
  return out;
}

export function findCourseItem(units: CourseUnitDto[], itemId: string) {
  return flattenCourseItems(units).find((entry) => entry.id === itemId) ?? null;
}

export function nextCourseItem(units: CourseUnitDto[], itemId: string) {
  const items = flattenCourseItems(units);
  const index = items.findIndex((entry) => entry.id === itemId);
  if (index < 0 || index >= items.length - 1) return null;
  return items[index + 1];
}

export function currentCourseItem(units: CourseUnitDto[]) {
  return flattenCourseItems(units).find((entry) => entry.status === "current") ?? null;
}

export function unitItems(unit: CourseUnitDto) {
  return unit.sections.flatMap((section) => section.items);
}

export function unitProgress(unit: CourseUnitDto) {
  const items = unitItems(unit);
  if (items.length === 0) return unit.status === "complete" ? 1 : 0;
  return items.filter((entry) => entry.status === "complete").length / items.length;
}

export function currentItemInUnit(unit: CourseUnitDto) {
  const items = unitItems(unit);
  return (
    items.find((entry) => entry.status === "current") ??
    items.find((entry) => entry.status !== "complete") ??
    items[0] ??
    null
  );
}
