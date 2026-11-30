import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { IsoDate } from '../common/utils/date.util';
import { MoodStatsDto } from './dto/mood-stats.dto';
import { UpsertMoodDto } from './dto/upsert-mood.dto';
import { MoodEntry } from './mood-entry.entity';

interface AveragesRow {
  entries: string;
  avg_mood: string | null;
  avg_energy: string | null;
  avg_stress: string | null;
  avg_sleep: string | null;
}

const round1 = (value: string | null) => (value === null ? null : Math.round(+value * 10) / 10);

@Injectable()
export class MoodService {
  constructor(@InjectRepository(MoodEntry) private readonly entries: Repository<MoodEntry>) {}

  findRange(userId: string, from: IsoDate, to: IsoDate): Promise<MoodEntry[]> {
    return this.entries.find({
      where: { userId, date: Between(from, to) },
      order: { date: 'ASC' },
    });
  }

  findByDate(userId: string, date: IsoDate): Promise<MoodEntry | null> {
    return this.entries.findOneBy({ userId, date });
  }

  async upsert(userId: string, date: IsoDate, dto: UpsertMoodDto): Promise<MoodEntry> {
    const entry = (await this.findByDate(userId, date)) ?? this.entries.create({ userId, date });
    Object.assign(entry, {
      mood: dto.mood,
      energy: dto.energy,
      stress: dto.stress,
      sleepHours: dto.sleepHours ?? null,
      tags: dto.tags ?? [],
      note: dto.note?.trim() || null,
    });
    return this.entries.save(entry);
  }

  async remove(userId: string, date: IsoDate): Promise<void> {
    const result = await this.entries.delete({ userId, date });
    if (!result.affected) throw new NotFoundException('No mood entry for this date');
  }

  async stats(userId: string, from: IsoDate, to: IsoDate): Promise<MoodStatsDto> {
    const averages = await this.entries
      .createQueryBuilder('m')
      .select('COUNT(*)', 'entries')
      .addSelect('AVG(m.mood)', 'avg_mood')
      .addSelect('AVG(m.energy)', 'avg_energy')
      .addSelect('AVG(m.stress)', 'avg_stress')
      .addSelect('AVG(m.sleepHours)', 'avg_sleep')
      .where('m.userId = :userId', { userId })
      .andWhere('m.date BETWEEN :from AND :to', { from, to })
      .getRawOne<AveragesRow>();

    const topTags: { tag: string; count: string }[] = await this.entries.query(
      `SELECT tag, COUNT(*) AS count
         FROM mood_entries, unnest(tags) AS tag
        WHERE user_id = $1 AND date BETWEEN $2 AND $3
        GROUP BY tag
        ORDER BY count DESC, tag ASC
        LIMIT 8`,
      [userId, from, to],
    );

    return {
      entries: Number(averages?.entries ?? 0),
      avgMood: round1(averages?.avg_mood ?? null),
      avgEnergy: round1(averages?.avg_energy ?? null),
      avgStress: round1(averages?.avg_stress ?? null),
      avgSleep: round1(averages?.avg_sleep ?? null),
      topTags: topTags.map((row) => ({ tag: row.tag, count: Number(row.count) })),
    };
  }
}
