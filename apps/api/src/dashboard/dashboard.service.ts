import { Injectable } from '@nestjs/common';
import { addDays, dateRange, IsoDate, weekdayOf } from '../common/utils/date.util';
import { HabitsService } from '../habits/habits.service';
import { MoodService } from '../mood/mood.service';
import { NutritionService } from '../nutrition/nutrition.service';
import { UsersService } from '../users/users.service';

/** Aggregates one day of data from all modules so the dashboard needs a single request. */
@Injectable()
export class DashboardService {
  constructor(
    private readonly users: UsersService,
    private readonly habits: HabitsService,
    private readonly mood: MoodService,
    private readonly nutrition: NutritionService,
  ) {}

  async getDay(userId: string, date: IsoDate) {
    const weekStart = addDays(date, -6);

    const [user, habits, moodWeek, nutritionWeek] = await Promise.all([
      this.users.findById(userId),
      this.habits.findAll(userId, { from: weekStart, to: date }, date),
      this.mood.findRange(userId, weekStart, date),
      this.nutrition.dailyTotals(userId, weekStart, date),
    ]);

    const weekday = weekdayOf(date);
    const habitItems = habits.map((habit) => ({
      id: habit.id,
      name: habit.name,
      color: habit.color,
      scheduled: habit.targetDays.includes(weekday),
      done: habit.checkIns.includes(date),
      currentStreak: habit.currentStreak,
    }));
    const scheduledToday = habitItems.filter((h) => h.scheduled);

    const moodByDate = new Map(moodWeek.map((entry) => [entry.date, entry]));
    const caloriesByDate = new Map(nutritionWeek.map((day) => [day.date, day.calories]));

    return {
      date,
      habits: {
        scheduled: scheduledToday.length,
        completed: scheduledToday.filter((h) => h.done).length,
        items: habitItems,
      },
      mood: moodByDate.get(date) ?? null,
      nutrition: {
        totals: nutritionWeek[nutritionWeek.length - 1],
        goals: {
          calories: user.calorieGoal,
          protein: user.proteinGoal,
          carbs: user.carbsGoal,
          fat: user.fatGoal,
        },
      },
      week: dateRange(weekStart, date).map((day) => ({
        date: day,
        mood: moodByDate.get(day)?.mood ?? null,
        calories: caloriesByDate.get(day) ?? 0,
        habitsCompleted: habits.filter((h) => h.checkIns.includes(day)).length,
      })),
    };
  }
}
