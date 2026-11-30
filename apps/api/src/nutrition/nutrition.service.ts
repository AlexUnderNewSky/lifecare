import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { dateRange, IsoDate } from '../common/utils/date.util';
import { CreateMealDto } from './dto/create-meal.dto';
import { DailyTotalsDto } from './dto/daily-totals.dto';
import { UpdateMealDto } from './dto/update-meal.dto';
import { MealEntry } from './meal-entry.entity';

interface TotalsRow {
  date: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  meals: string;
}

const round1 = (value: number) => Math.round(value * 10) / 10;

@Injectable()
export class NutritionService {
  constructor(@InjectRepository(MealEntry) private readonly meals: Repository<MealEntry>) {}

  findByDate(userId: string, date: IsoDate): Promise<MealEntry[]> {
    return this.meals.find({ where: { userId, date }, order: { createdAt: 'ASC' } });
  }

  create(userId: string, dto: CreateMealDto): Promise<MealEntry> {
    return this.meals.save(this.meals.create({ ...dto, userId }));
  }

  async update(userId: string, id: string, dto: UpdateMealDto): Promise<MealEntry> {
    const meal = await this.findOwned(userId, id);
    Object.assign(meal, dto);
    return this.meals.save(meal);
  }

  async remove(userId: string, id: string): Promise<void> {
    const meal = await this.findOwned(userId, id);
    await this.meals.remove(meal);
  }

  /** Per-day totals for every date in the range (days without meals are zero-filled). */
  async dailyTotals(userId: string, from: IsoDate, to: IsoDate): Promise<DailyTotalsDto[]> {
    const rows = await this.meals
      .createQueryBuilder('meal')
      .select('meal.date', 'date')
      .addSelect('COALESCE(SUM(meal.calories), 0)', 'calories')
      .addSelect('COALESCE(SUM(meal.protein), 0)', 'protein')
      .addSelect('COALESCE(SUM(meal.carbs), 0)', 'carbs')
      .addSelect('COALESCE(SUM(meal.fat), 0)', 'fat')
      .addSelect('COUNT(*)', 'meals')
      .where('meal.userId = :userId', { userId })
      .andWhere('meal.date BETWEEN :from AND :to', { from, to })
      .groupBy('meal.date')
      .getRawMany<TotalsRow>();

    const byDate = new Map(rows.map((row) => [row.date, row]));
    return dateRange(from, to).map((date) => {
      const row = byDate.get(date);
      return {
        date,
        calories: Number(row?.calories ?? 0),
        protein: round1(Number(row?.protein ?? 0)),
        carbs: round1(Number(row?.carbs ?? 0)),
        fat: round1(Number(row?.fat ?? 0)),
        meals: Number(row?.meals ?? 0),
      };
    });
  }

  private async findOwned(userId: string, id: string): Promise<MealEntry> {
    const meal = await this.meals.findOneBy({ id, userId });
    if (!meal) throw new NotFoundException('Meal not found');
    return meal;
  }
}
