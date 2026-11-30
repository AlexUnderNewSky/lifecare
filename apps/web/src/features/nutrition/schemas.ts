import { z } from 'zod';

/** Text-field friendly number: '' → `emptyValue` (or a "Required" error), otherwise parsed. */
function numberField(schema: z.ZodNumber, emptyValue?: number) {
  return z
    .union([z.string(), z.number()])
    .transform((raw, ctx) => {
      const value = typeof raw === 'string' ? raw.trim().replace(',', '.') : raw;
      if (value === '') {
        if (emptyValue !== undefined) return emptyValue;
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Required' });
        return z.NEVER;
      }
      const parsed = Number(value);
      if (Number.isNaN(parsed)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a number' });
        return z.NEVER;
      }
      return parsed;
    })
    .pipe(schema);
}

const macro = numberField(
  z.number().min(0, 'Cannot be negative').max(1000, 'Too large'),
  0,
).transform((v) => Math.round(v * 10) / 10);

export const mealSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  name: z.string().trim().min(1, 'Name is required').max(120),
  calories: numberField(
    z.number().int('Whole number, please').min(0, 'Cannot be negative').max(5000, 'Too large'),
  ),
  protein: macro,
  carbs: macro,
  fat: macro,
});

/** Inputs are strings/numbers from text fields; output is the validated, parsed payload. */
export type MealFormInput = z.input<typeof mealSchema>;
export type MealFormOutput = z.output<typeof mealSchema>;
