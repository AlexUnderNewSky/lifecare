import { types } from 'pg';
import { DataSourceOptions } from 'typeorm';
import { Habit } from '../habits/habit.entity';
import { HabitCheckIn } from '../habits/habit-check-in.entity';
import { MealEntry } from '../nutrition/meal-entry.entity';
import { MoodEntry } from '../mood/mood-entry.entity';
import { User } from '../users/user.entity';
import { InitialSchema1764158400000 } from './migrations/1764158400000-InitialSchema';

// Return DATE columns as plain 'YYYY-MM-DD' strings instead of JS Date objects,
// so calendar dates are never shifted by the server timezone (also in raw queries).
const PG_DATE_OID = 1082;
types.setTypeParser(PG_DATE_OID, (value: string) => value);

export const entities = [User, Habit, HabitCheckIn, MoodEntry, MealEntry];

export function buildDataSourceOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    entities,
    migrations: [InitialSchema1764158400000],
    synchronize: false,
  };
}
