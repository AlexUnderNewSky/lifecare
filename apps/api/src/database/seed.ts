/* Seeds a demo account with ~6 weeks of realistic data: `npm run seed` */
import * as bcrypt from 'bcryptjs';
import { addDays, todayIso, weekdayOf } from '../common/utils/date.util';
import { HabitCheckIn } from '../habits/habit-check-in.entity';
import { Habit } from '../habits/habit.entity';
import { MoodEntry } from '../mood/mood-entry.entity';
import { MealEntry, MealType } from '../nutrition/meal-entry.entity';
import { User } from '../users/user.entity';
import dataSource from './data-source';

export const DEMO_EMAIL = 'demo@lifecare.dev';
export const DEMO_PASSWORD = 'Demo12345';
const DAYS = 42;

/** Small deterministic PRNG (mulberry32) so every seed run produces the same data. */
function createRandom(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = createRandom(42);
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
const between = (min: number, max: number) => Math.round(min + random() * (max - min));

const HABITS = [
  { name: 'Drink 2L of water', color: '#2196f3', targetDays: [0, 1, 2, 3, 4, 5, 6], rate: 0.85 },
  { name: 'Morning workout', color: '#ff7043', targetDays: [1, 3, 5], rate: 0.75 },
  { name: 'Read 20 pages', color: '#7e57c2', targetDays: [0, 1, 2, 3, 4, 5, 6], rate: 0.6 },
  { name: 'Meditate 10 min', color: '#26a69a', targetDays: [1, 2, 3, 4, 5], rate: 0.7 },
];

const MEALS: Record<
  MealType,
  { name: string; calories: number; p: number; c: number; f: number }[]
> = {
  [MealType.Breakfast]: [
    { name: 'Oatmeal with berries', calories: 350, p: 12, c: 58, f: 7 },
    { name: 'Greek yogurt & granola', calories: 320, p: 20, c: 40, f: 9 },
    { name: 'Scrambled eggs & toast', calories: 420, p: 24, c: 30, f: 22 },
  ],
  [MealType.Lunch]: [
    { name: 'Chicken & rice bowl', calories: 620, p: 45, c: 70, f: 14 },
    { name: 'Lentil soup', calories: 380, p: 22, c: 55, f: 6 },
    { name: 'Tuna salad', calories: 450, p: 35, c: 18, f: 25 },
  ],
  [MealType.Dinner]: [
    { name: 'Salmon with vegetables', calories: 540, p: 38, c: 22, f: 30 },
    { name: 'Turkey pasta', calories: 650, p: 40, c: 80, f: 16 },
    { name: 'Tofu stir-fry', calories: 480, p: 26, c: 50, f: 18 },
  ],
  [MealType.Snack]: [
    { name: 'Apple & peanut butter', calories: 250, p: 7, c: 28, f: 14 },
    { name: 'Protein bar', calories: 210, p: 20, c: 22, f: 7 },
    { name: 'Handful of almonds', calories: 170, p: 6, c: 6, f: 15 },
  ],
};

const TAGS = ['work', 'sport', 'family', 'friends', 'study', 'nature', 'travel', 'rest'];

async function seed() {
  await dataSource.initialize();
  await dataSource.runMigrations();

  const users = dataSource.getRepository(User);
  await users.delete({ email: DEMO_EMAIL }); // cascades to all demo data

  const user = await users.save(
    users.create({
      email: DEMO_EMAIL,
      name: 'Demo User',
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 12),
      calorieGoal: 2100,
      proteinGoal: 130,
      carbsGoal: 230,
      fatGoal: 70,
    }),
  );

  const today = todayIso();
  const start = addDays(today, -DAYS);

  const habits = await dataSource
    .getRepository(Habit)
    .save(HABITS.map(({ rate: _rate, ...habit }) => ({ ...habit, userId: user.id })));

  const checkIns: Partial<HabitCheckIn>[] = [];
  HABITS.forEach((config, index) => {
    for (let i = 0; i <= DAYS; i++) {
      const date = addDays(start, i);
      if (!config.targetDays.includes(weekdayOf(date))) continue;
      // Recent days are a bit more consistent, so the demo shows a live streak.
      const rate = i > DAYS - 5 ? 0.95 : config.rate;
      if (random() < rate) checkIns.push({ habitId: habits[index].id, date });
    }
  });
  await dataSource.getRepository(HabitCheckIn).save(checkIns);

  const moods: Partial<MoodEntry>[] = [];
  for (let i = 0; i <= DAYS; i++) {
    if (random() < 0.15) continue; // skipped days look more realistic
    const date = addDays(start, i);
    const weekend = [0, 6].includes(weekdayOf(date));
    const sleepHours = Math.round((5.5 + random() * 3) * 2) / 2;
    const mood = Math.min(
      5,
      Math.max(
        1,
        between(2, 4) + (weekend ? 1 : 0) + (sleepHours >= 7.5 ? 1 : 0) - 1 + between(0, 1),
      ),
    );
    moods.push({
      userId: user.id,
      date,
      mood,
      energy: Math.min(5, Math.max(1, mood + between(-1, 1))),
      stress: Math.min(5, Math.max(1, 6 - mood + between(-1, 0))),
      sleepHours,
      tags: [...new Set([pick(TAGS), pick(TAGS)])].slice(0, between(1, 2)),
      note: random() < 0.3 ? 'Felt focused today, took a short walk after lunch.' : null,
    });
  }
  await dataSource.getRepository(MoodEntry).save(moods);

  const meals: Partial<MealEntry>[] = [];
  for (let i = DAYS - 20; i <= DAYS; i++) {
    const date = addDays(start, i);
    for (const mealType of Object.values(MealType)) {
      if (mealType === MealType.Snack && random() < 0.4) continue;
      const meal = pick(MEALS[mealType]);
      meals.push({
        userId: user.id,
        date,
        mealType,
        name: meal.name,
        calories: meal.calories,
        protein: meal.p,
        carbs: meal.c,
        fat: meal.f,
      });
    }
  }
  await dataSource.getRepository(MealEntry).save(meals);

  console.log(
    `Seeded ${DEMO_EMAIL} / ${DEMO_PASSWORD}: ${habits.length} habits, ${checkIns.length} check-ins, ` +
      `${moods.length} mood entries, ${meals.length} meals`,
  );
  await dataSource.destroy();
}

seed().catch(async (error) => {
  console.error(error);
  if (dataSource.isInitialized) await dataSource.destroy();
  process.exit(1);
});
