import type { MealType } from '@/api/types';

export const MEAL_TYPES: { value: MealType; label: string; emoji: string }[] = [
  { value: 'breakfast', label: 'Breakfast', emoji: '🥣' },
  { value: 'lunch', label: 'Lunch', emoji: '🥗' },
  { value: 'dinner', label: 'Dinner', emoji: '🍲' },
  { value: 'snack', label: 'Snacks', emoji: '🍎' },
];

export const MACROS = [
  { key: 'protein', label: 'Protein', color: '#26a69a' },
  { key: 'carbs', label: 'Carbs', color: '#ffb300' },
  { key: 'fat', label: 'Fat', color: '#ef6c4a' },
] as const;
