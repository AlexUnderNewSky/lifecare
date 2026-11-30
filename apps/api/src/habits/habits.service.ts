import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { IsoDate } from '../common/utils/date.util';
import { CreateHabitDto } from './dto/create-habit.dto';
import { HabitResponseDto } from './dto/habit-response.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { HabitCheckIn } from './habit-check-in.entity';
import { Habit } from './habit.entity';
import { calculateCurrentStreak, calculateLongestStreak } from './streak.util';

@Injectable()
export class HabitsService {
  constructor(
    @InjectRepository(Habit) private readonly habits: Repository<Habit>,
    @InjectRepository(HabitCheckIn) private readonly checkIns: Repository<HabitCheckIn>,
  ) {}

  async findAll(
    userId: string,
    range: { from: IsoDate; to: IsoDate },
    today: IsoDate,
  ): Promise<HabitResponseDto[]> {
    const habits = await this.habits.find({ where: { userId }, order: { createdAt: 'ASC' } });
    if (habits.length === 0) return [];

    // Full history is needed for streaks; a check-in row is tiny (habit id + date).
    const rows = await this.checkIns.find({
      select: { habitId: true, date: true },
      where: { habitId: In(habits.map((h) => h.id)) },
    });
    const datesByHabit = new Map<string, Set<IsoDate>>();
    for (const row of rows) {
      const set = datesByHabit.get(row.habitId) ?? new Set<IsoDate>();
      set.add(row.date);
      datesByHabit.set(row.habitId, set);
    }

    return habits.map((habit) => {
      const doneDates = datesByHabit.get(habit.id) ?? new Set<IsoDate>();
      const streakInput = { targetDays: habit.targetDays, doneDates, today };
      return {
        id: habit.id,
        name: habit.name,
        description: habit.description,
        color: habit.color,
        targetDays: habit.targetDays,
        createdAt: habit.createdAt,
        checkIns: [...doneDates].filter((d) => d >= range.from && d <= range.to).sort(),
        currentStreak: calculateCurrentStreak(streakInput),
        longestStreak: calculateLongestStreak(streakInput),
      };
    });
  }

  async create(userId: string, dto: CreateHabitDto): Promise<Habit> {
    const habit = this.habits.create({
      ...dto,
      userId,
      targetDays: [...dto.targetDays].sort((a, b) => a - b),
    });
    return this.habits.save(habit);
  }

  async update(userId: string, id: string, dto: UpdateHabitDto): Promise<Habit> {
    const habit = await this.findOwned(userId, id);
    Object.assign(habit, dto);
    if (dto.targetDays) habit.targetDays = [...dto.targetDays].sort((a, b) => a - b);
    return this.habits.save(habit);
  }

  async remove(userId: string, id: string): Promise<void> {
    const habit = await this.findOwned(userId, id);
    await this.habits.remove(habit);
  }

  /** Idempotent: checking in twice for the same day is a no-op. */
  async checkIn(userId: string, habitId: string, date: IsoDate): Promise<void> {
    await this.findOwned(userId, habitId);
    await this.checkIns
      .createQueryBuilder()
      .insert()
      .into(HabitCheckIn)
      .values({ habitId, date })
      .orIgnore()
      .execute();
  }

  async undoCheckIn(userId: string, habitId: string, date: IsoDate): Promise<void> {
    await this.findOwned(userId, habitId);
    await this.checkIns.delete({ habitId, date });
  }

  /** Returns 404 for both missing habits and habits of other users (no existence leak). */
  private async findOwned(userId: string, id: string): Promise<Habit> {
    const habit = await this.habits.findOneBy({ id, userId });
    if (!habit) throw new NotFoundException('Habit not found');
    return habit;
  }
}
