import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { HabitCheckIn } from './habit-check-in.entity';

export const ALL_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

@Entity('habits')
@Index('IDX_habits_user_id', ['userId'])
export class Habit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 80 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 7, default: '#4caf50' })
  color: string;

  /** Weekdays the habit is scheduled for: 0 = Sunday … 6 = Saturday. */
  @Column({
    name: 'target_days',
    type: 'smallint',
    array: true,
    default: () => "'{0,1,2,3,4,5,6}'",
  })
  targetDays: number[];

  @OneToMany(() => HabitCheckIn, (checkIn) => checkIn.habit)
  checkIns: HabitCheckIn[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
