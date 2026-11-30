import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { addDays, todayIso } from '../src/common/utils/date.util';
import { setupApp } from '../src/setup-app';

/**
 * Runs against a real PostgreSQL database (DATABASE_URL). All tables are truncated first,
 * so never point this at a database with data you care about.
 */
describe('LifeCare API (e2e)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
  const today = todayIso();

  const register = async (email: string) => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: 'Passw0rd!', name: 'Tester' })
      .expect(201);
    return {
      token: res.body.accessToken as string,
      cookie: res.get('Set-Cookie')?.[0] ?? '',
    };
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    await app
      .get(DataSource)
      .query('TRUNCATE users, habits, habit_check_ins, mood_entries, meal_entries CASCADE');
    http = request(app.getHttpServer());
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /api/health is public', () => {
    return http.get('/api/health').expect(200, { status: 'ok' });
  });

  describe('auth', () => {
    it('rejects protected routes without a token', () => {
      return request(app.getHttpServer()).get('/api/users/me').expect(401);
    });

    it('validates the registration payload', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ email: 'not-an-email', password: 'short', name: 'A', role: 'admin' })
        .expect(400);
      expect(res.body.message).toEqual(
        expect.arrayContaining(['property role should not exist', 'email must be an email']),
      );
    });

    it('registers, refreshes with rotation and rejects a reused refresh token', async () => {
      const { token, cookie } = await register('auth@example.com');
      expect(cookie).toContain('HttpOnly');

      await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe('auth@example.com');
          expect(res.body).not.toHaveProperty('passwordHash');
        });

      const refreshed = await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', cookie)
        .expect(200);
      expect(refreshed.body.accessToken).toEqual(expect.any(String));

      // The old cookie was rotated away; using it again revokes the session.
      await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', cookie)
        .expect(401);
    });

    it('rejects a duplicate email', async () => {
      await register('dup@example.com');
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ email: 'DUP@example.com', password: 'Passw0rd!', name: 'Tester' })
        .expect(409);
    });
  });

  describe('habits', () => {
    it('creates a habit, checks in and reports a streak', async () => {
      const { token } = await register('habits@example.com');
      const auth = { Authorization: `Bearer ${token}` };

      const created = await request(app.getHttpServer())
        .post('/api/habits')
        .set(auth)
        .send({ name: 'Walk', color: '#4caf50', targetDays: [0, 1, 2, 3, 4, 5, 6] })
        .expect(201);
      const habitId = created.body.id as string;

      const yesterday = addDays(today, -1);
      for (const date of [yesterday, today, today]) {
        await request(app.getHttpServer())
          .put(`/api/habits/${habitId}/check-ins/${date}`)
          .set(auth)
          .expect(204);
      }

      const list = await request(app.getHttpServer())
        .get('/api/habits')
        .query({ from: addDays(today, -6), to: today, today })
        .set(auth)
        .expect(200);
      expect(list.body).toHaveLength(1);
      expect(list.body[0]).toMatchObject({
        checkIns: [yesterday, today],
        currentStreak: 2,
        longestStreak: 2,
      });

      await request(app.getHttpServer())
        .delete(`/api/habits/${habitId}/check-ins/${today}`)
        .set(auth)
        .expect(204);
    });

    it("does not expose another user's habits", async () => {
      const owner = await register('owner@example.com');
      const stranger = await register('stranger@example.com');

      const created = await request(app.getHttpServer())
        .post('/api/habits')
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ name: 'Private', color: '#000000', targetDays: [1] })
        .expect(201);

      await request(app.getHttpServer())
        .patch(`/api/habits/${created.body.id}`)
        .set('Authorization', `Bearer ${stranger.token}`)
        .send({ name: 'Hacked' })
        .expect(404);
    });
  });

  describe('mood & nutrition', () => {
    it('upserts a mood entry per day and aggregates stats', async () => {
      const { token } = await register('mood@example.com');
      const auth = { Authorization: `Bearer ${token}` };

      await request(app.getHttpServer())
        .put(`/api/mood/${today}`)
        .set(auth)
        .send({ mood: 2, energy: 2, stress: 4, tags: ['Work'] })
        .expect(200);
      await request(app.getHttpServer())
        .put(`/api/mood/${today}`)
        .set(auth)
        .send({ mood: 4, energy: 3, stress: 2, sleepHours: 7.5, tags: ['work', 'sport'] })
        .expect(200);

      const stats = await request(app.getHttpServer())
        .get('/api/mood/stats')
        .query({ from: addDays(today, -29), to: today })
        .set(auth)
        .expect(200);
      expect(stats.body).toMatchObject({ entries: 1, avgMood: 4, avgSleep: 7.5 });
      expect(stats.body.topTags).toEqual(
        expect.arrayContaining([
          { tag: 'work', count: 1 },
          { tag: 'sport', count: 1 },
        ]),
      );
    });

    it('logs meals and returns zero-filled daily totals', async () => {
      const { token } = await register('food@example.com');
      const auth = { Authorization: `Bearer ${token}` };
      const meal = { date: today, mealType: 'lunch', protein: 30, carbs: 50, fat: 10 };

      await request(app.getHttpServer())
        .post('/api/nutrition/meals')
        .set(auth)
        .send({ ...meal, name: 'Bowl', calories: 500 })
        .expect(201);
      await request(app.getHttpServer())
        .post('/api/nutrition/meals')
        .set(auth)
        .send({ ...meal, name: 'Soup', calories: 300 })
        .expect(201);

      const summary = await request(app.getHttpServer())
        .get('/api/nutrition/summary')
        .query({ from: addDays(today, -2), to: today })
        .set(auth)
        .expect(200);
      expect(summary.body).toHaveLength(3);
      expect(summary.body[0].calories).toBe(0);
      expect(summary.body[2]).toMatchObject({ calories: 800, protein: 60, meals: 2 });
    });
  });
});
