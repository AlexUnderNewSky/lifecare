export type IsoDate = string;

export interface User {
  id: string;
  email: string;
  name: string;
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Habit {
  id: string;
  name: string;
  description: string | null;
  color: string;
  /** 0 = Sunday … 6 = Saturday */
  targetDays: number[];
  checkIns: IsoDate[];
  currentStreak: number;
  longestStreak: number;
  createdAt: string;
}

export interface HabitInput {
  name: string;
  description?: string;
  color: string;
  targetDays: number[];
}

export interface MoodEntry {
  id: string;
  date: IsoDate;
  mood: number;
  energy: number;
  stress: number;
  sleepHours: number | null;
  tags: string[];
  note: string | null;
  updatedAt: string;
}

export type MoodInput = Pick<
  MoodEntry,
  'mood' | 'energy' | 'stress' | 'sleepHours' | 'tags' | 'note'
>;

export interface MoodStats {
  entries: number;
  avgMood: number | null;
  avgEnergy: number | null;
  avgStress: number | null;
  avgSleep: number | null;
  topTags: { tag: string; count: number }[];
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  date: IsoDate;
  mealType: MealType;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: string;
}

export type MealInput = Omit<Meal, 'id' | 'createdAt'>;

export interface DailyTotals {
  date: IsoDate;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meals: number;
}

export interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Dashboard {
  date: IsoDate;
  habits: {
    scheduled: number;
    completed: number;
    items: {
      id: string;
      name: string;
      color: string;
      scheduled: boolean;
      done: boolean;
      currentStreak: number;
    }[];
  };
  mood: MoodEntry | null;
  nutrition: { totals: DailyTotals; goals: NutritionGoals };
  week: { date: IsoDate; mood: number | null; calories: number; habitsCompleted: number }[];
}
