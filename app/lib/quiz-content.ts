export interface QuizOption {
  id: string;
  text: string;
  correct: boolean;
}

export interface QuizQuestion {
  id: string;
  type: "multi" | "single";
  prompt: string;
  points: number;
  options: QuizOption[];
  /** Student selection on a passed attempt */
  selectedIds: string[];
}

export interface QuizAssignment {
  itemId: string;
  title: string;
  minutes: number;
  passPercent: number;
  dueLabel: string;
  submittedLabel: string;
  attempts: string;
  timeLimit: string;
  questions: QuizQuestion[];
}

const DUE = "Sep 7, 11:59 PM";
const SUBMITTED = "Submitted Aug 19, 6:42 PM";

function multi(
  id: string,
  prompt: string,
  options: QuizOption[],
): QuizQuestion {
  return {
    id,
    type: "multi",
    prompt,
    points: 1,
    options,
    selectedIds: options.filter((o) => o.correct).map((o) => o.id),
  };
}

function single(
  id: string,
  prompt: string,
  options: QuizOption[],
  selectedId: string,
): QuizQuestion {
  return {
    id,
    type: "single",
    prompt,
    points: 1,
    options,
    selectedIds: [selectedId],
  };
}

const MATH_CHANGE: QuizQuestion[] = [
  multi("q1", "Which habits help you make change the right way? Select all that apply.", [
    { id: "a", text: "Count the bills on the counter so the customer can see them.", correct: true },
    { id: "b", text: "If you lose count, stop and start over.", correct: true },
    { id: "c", text: "Rush so the line moves, even if you skip a bill.", correct: false },
    { id: "d", text: "Say the total out loud as you set each bill down.", correct: true },
  ]),
  single(
    "q2",
    "An item costs $7. The customer pays with a $10 bill. What should you do?",
    [
      { id: "a", text: "Give back $3, counted on the counter where they can watch.", correct: true },
      { id: "b", text: "Hand them a $5 and hope they do not notice.", correct: false },
      { id: "c", text: "Keep the extra as a tip.", correct: false },
    ],
    "a",
  ),
];

const MATH_COUNT: QuizQuestion[] = [
  multi("q1", "You are counting a till. What should you do? Select all that apply.", [
    { id: "a", text: "Count twice if the first total looks off.", correct: true },
    { id: "b", text: "Group the same bills together.", correct: true },
    { id: "c", text: "Guess the total so you can close faster.", correct: false },
  ]),
  single(
    "q2",
    "You see a $10, a $5, and four $1 bills. How much is that?",
    [
      { id: "a", text: "$19 — recount before you close if the till should be $20.", correct: true },
      { id: "b", text: "$25 — close the drawer anyway.", correct: false },
      { id: "c", text: "It does not matter as long as it looks full.", correct: false },
    ],
    "a",
  ),
];

const SCIENCE_SAFE: QuizQuestion[] = [
  multi("q1", "A spill is on the floor. What should you do? Select all that apply.", [
    { id: "a", text: "Stay with it until it is marked or cleaned.", correct: true },
    { id: "b", text: "Warn people walking up.", correct: true },
    { id: "c", text: "Walk away and hope someone else sees it.", correct: false },
  ]),
  single(
    "q2",
    "A box is too heavy to lift alone. What is the safe choice?",
    [
      { id: "a", text: "Ask a teammate by name to lift it with you.", correct: true },
      { id: "b", text: "Lift it anyway so you look strong.", correct: false },
      { id: "c", text: "Kick it down the aisle.", correct: false },
    ],
    "a",
  ),
];

const FALLBACK: QuizQuestion[] = [
  multi("q1", "Which choices show you are ready for a shift? Select all that apply.", [
    { id: "a", text: "Slow down when something looks off.", correct: true },
    { id: "b", text: "Ask for help when you are unsure.", correct: true },
    { id: "c", text: "Guess and hope nobody notices.", correct: false },
  ]),
  single(
    "q2",
    "You are new and you see something unsafe. What should you do?",
    [
      { id: "a", text: "Tell a supervisor in a short, clear sentence.", correct: true },
      { id: "b", text: "Stay quiet because you just started.", correct: false },
      { id: "c", text: "Ignore it until the end of the shift.", correct: false },
    ],
    "a",
  ),
];

function bankFor(itemId: string): QuizQuestion[] {
  if (itemId.includes("m1u4") || itemId.includes("m1u5")) return MATH_CHANGE;
  if (itemId.startsWith("m1")) return MATH_COUNT;
  if (itemId.startsWith("s1")) return SCIENCE_SAFE;
  return FALLBACK;
}

export function getQuizAssignment(itemId: string, title: string): QuizAssignment {
  return {
    itemId,
    title,
    minutes: 40,
    passPercent: 80,
    dueLabel: DUE,
    submittedLabel: SUBMITTED,
    attempts: "3 attempts every 24 hours",
    timeLimit: "40 min per attempt",
    questions: bankFor(itemId),
  };
}
