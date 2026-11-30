export const MOOD_LEVELS = [
  { value: 1, emoji: '😞', label: 'Awful' },
  { value: 2, emoji: '🙁', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
] as const;

export const moodEmoji = (value: number | null | undefined) =>
  value ? (MOOD_LEVELS[Math.round(value) - 1]?.emoji ?? '—') : '—';

export const moodLabel = (value: number | null | undefined) =>
  value ? (MOOD_LEVELS[Math.round(value) - 1]?.label ?? '') : '';

export const TAG_SUGGESTIONS = [
  'work',
  'sport',
  'family',
  'friends',
  'study',
  'nature',
  'travel',
  'rest',
  'health',
  'creativity',
];
