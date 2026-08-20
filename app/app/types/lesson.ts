/**
 * Lesson path types — shared between the student home and the lesson player.
 *
 * Kept out of colocated route modules so Next.js static-page type generation
 * (Turbopack / webpack) doesn't conflict with module-level exports.
 */

export interface LessonNodeData {
  id: string;
  title: string;
  description?: string;
  icon: string;           // lucide icon name
  category?: string;
  completed: boolean;
  current: boolean;
  locked: boolean;
  xpReward?: number;
  order: number;
}
