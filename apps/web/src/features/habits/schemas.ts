import { z } from 'zod';

export const HABIT_COLORS = [
  '#4caf50',
  '#2196f3',
  '#7e57c2',
  '#26a69a',
  '#ff7043',
  '#ec407a',
  '#ffb300',
  '#78909c',
] as const;

export const habitSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'At most 80 characters'),
  description: z.string().trim().max(255, 'At most 255 characters'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  targetDays: z.array(z.number().int().min(0).max(6)).min(1, 'Pick at least one day'),
});

export type HabitFormValues = z.infer<typeof habitSchema>;
