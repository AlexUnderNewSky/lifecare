import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', select: false })
  passwordHash: string;

  @Column({ type: 'varchar', length: 80 })
  name: string;

  /** SHA-256 of the currently valid refresh token (rotated on every refresh). */
  @Column({ name: 'refresh_token_hash', type: 'varchar', nullable: true, select: false })
  refreshTokenHash: string | null;

  @Column({ name: 'calorie_goal', type: 'integer', default: 2000 })
  calorieGoal: number;

  @Column({ name: 'protein_goal', type: 'integer', default: 120 })
  proteinGoal: number;

  @Column({ name: 'carbs_goal', type: 'integer', default: 250 })
  carbsGoal: number;

  @Column({ name: 'fat_goal', type: 'integer', default: 70 })
  fatGoal: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
