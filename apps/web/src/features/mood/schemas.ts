import { z } from 'zod';
import type { MoodEntry, MoodInput } from '@/api/types';

export const moodSchema = z.object({
  mood: z.number({ invalid_type_error: 'Pick how you feel' }).int().min(1).max(5),
  energy: z.number().int().min(1).max(5),
  stress: z.number().int().min(1).max(5),
  /** Kept as a string in the form so the field can be empty. */
  sleepHours: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d{1,2}(\.\d)?$/.test(v) && Number(v) <= 24), {
      message: 'Enter hours between 0 and 24 (e.g. 7.5)',
    }),
  tags: z.array(z.string().trim().min(1).max(30)).max(10, 'Up to 10 tags'),
  note: z.string().max(2000, 'At most 2000 characters'),
});

export type MoodFormValues = z.input<typeof moodSchema>;

export function toFormValues(entry: MoodEntry | undefined): MoodFormValues {
  return {
    mood: entry?.mood ?? (undefined as unknown as number),
    energy: entry?.energy ?? 3,
    stress: entry?.stress ?? 3,
    sleepHours: entry?.sleepHours != null ? String(entry.sleepHours) : '',
    tags: entry?.tags ?? [],
    note: entry?.note ?? '',
  };
}

export function toMoodInput(values: MoodFormValues): MoodInput {
  return {
    mood: values.mood,
    energy: values.energy,
    stress: values.stress,
    sleepHours: values.sleepHours.trim() === '' ? null : Number(values.sleepHours),
    tags: values.tags,
    note: values.note.trim() || null,
  };
}
