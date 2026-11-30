import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1764158400000 implements MigrationInterface {
  name = 'InitialSchema1764158400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(255) NOT NULL,
        "password_hash" varchar NOT NULL,
        "name" varchar(80) NOT NULL,
        "refresh_token_hash" varchar,
        "calorie_goal" integer NOT NULL DEFAULT 2000,
        "protein_goal" integer NOT NULL DEFAULT 120,
        "carbs_goal" integer NOT NULL DEFAULT 250,
        "fat_goal" integer NOT NULL DEFAULT 70,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "habits" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "name" varchar(80) NOT NULL,
        "description" varchar(255),
        "color" varchar(7) NOT NULL DEFAULT '#4caf50',
        "target_days" smallint[] NOT NULL DEFAULT '{0,1,2,3,4,5,6}',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_habits" PRIMARY KEY ("id"),
        CONSTRAINT "FK_habits_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_habits_user_id" ON "habits" ("user_id")`);

    await queryRunner.query(`
      CREATE TABLE "habit_check_ins" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "habit_id" uuid NOT NULL,
        "date" date NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_habit_check_ins" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_habit_check_ins_habit_date" UNIQUE ("habit_id", "date"),
        CONSTRAINT "FK_habit_check_ins_habit" FOREIGN KEY ("habit_id") REFERENCES "habits"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "mood_entries" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "date" date NOT NULL,
        "mood" smallint NOT NULL CHECK ("mood" BETWEEN 1 AND 5),
        "energy" smallint NOT NULL CHECK ("energy" BETWEEN 1 AND 5),
        "stress" smallint NOT NULL CHECK ("stress" BETWEEN 1 AND 5),
        "sleep_hours" real,
        "tags" text[] NOT NULL DEFAULT '{}',
        "note" text,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_mood_entries" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_mood_entries_user_date" UNIQUE ("user_id", "date"),
        CONSTRAINT "FK_mood_entries_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(
      `CREATE TYPE "meal_type_enum" AS ENUM ('breakfast', 'lunch', 'dinner', 'snack')`,
    );
    await queryRunner.query(`
      CREATE TABLE "meal_entries" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "date" date NOT NULL,
        "meal_type" "meal_type_enum" NOT NULL,
        "name" varchar(120) NOT NULL,
        "calories" integer NOT NULL,
        "protein" real NOT NULL DEFAULT 0,
        "carbs" real NOT NULL DEFAULT 0,
        "fat" real NOT NULL DEFAULT 0,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_meal_entries" PRIMARY KEY ("id"),
        CONSTRAINT "FK_meal_entries_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_meal_entries_user_date" ON "meal_entries" ("user_id", "date")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "meal_entries"`);
    await queryRunner.query(`DROP TYPE "meal_type_enum"`);
    await queryRunner.query(`DROP TABLE "mood_entries"`);
    await queryRunner.query(`DROP TABLE "habit_check_ins"`);
    await queryRunner.query(`DROP TABLE "habits"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
