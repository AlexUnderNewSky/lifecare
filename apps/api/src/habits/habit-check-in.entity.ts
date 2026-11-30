import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Habit } from './habit.entity';

@Entity('habit_check_ins')
@Unique('UQ_habit_check_ins_habit_date', ['habitId', 'date'])
export class HabitCheckIn {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'habit_id', type: 'uuid' })
  habitId: string;

  @ManyToOne(() => Habit, (habit) => habit.checkIns, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'habit_id' })
  habit: Habit;

  /** Calendar date in the user's local time, YYYY-MM-DD. */
  @Column({ type: 'date' })
  date: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
