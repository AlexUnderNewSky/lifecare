import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

const config: Record<string, unknown> = {
  JWT_ACCESS_SECRET: 'a'.repeat(32),
  JWT_REFRESH_SECRET: 'b'.repeat(32),
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_TTL_DAYS: 7,
};

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 'user-1',
    email: 'alex@example.com',
    name: 'Alex',
    passwordHash: '',
    refreshTokenHash: null,
    calorieGoal: 2000,
    proteinGoal: 120,
    carbsGoal: 250,
    fatGoal: 70,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let users: jest.Mocked<
    Pick<
      UsersService,
      | 'existsByEmail'
      | 'create'
      | 'findByEmailWithPassword'
      | 'findByIdWithRefreshHash'
      | 'setRefreshTokenHash'
    >
  >;

  beforeEach(async () => {
    users = {
      existsByEmail: jest.fn(),
      create: jest.fn(),
      findByEmailWithPassword: jest.fn(),
      findByIdWithRefreshHash: jest.fn(),
      setRefreshTokenHash: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        JwtService,
        { provide: UsersService, useValue: users },
        { provide: ConfigService, useValue: { getOrThrow: (key: string) => config[key] } },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  describe('register', () => {
    it('rejects a duplicate email', async () => {
      users.existsByEmail.mockResolvedValue(true);
      await expect(
        service.register({ email: 'alex@example.com', password: 'Passw0rd!', name: 'Alex' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('hashes the password and returns a session without secrets', async () => {
      users.existsByEmail.mockResolvedValue(false);
      users.create.mockImplementation(async (data) => makeUser(data));

      const session = await service.register({
        email: 'alex@example.com',
        password: 'Passw0rd!',
        name: '  Alex ',
      });

      const created = users.create.mock.calls[0][0];
      expect(created.name).toBe('Alex');
      expect(await bcrypt.compare('Passw0rd!', created.passwordHash)).toBe(true);
      expect(session.accessToken).toEqual(expect.any(String));
      expect(session.user).not.toHaveProperty('passwordHash');
      expect(users.setRefreshTokenHash).toHaveBeenCalledWith('user-1', expect.any(String));
    });
  });

  describe('login', () => {
    it('rejects an unknown email with a generic message', async () => {
      users.findByEmailWithPassword.mockResolvedValue(null);
      await expect(
        service.login({ email: 'nobody@example.com', password: 'whatever1' }),
      ).rejects.toThrow(new UnauthorizedException('Invalid email or password'));
    });

    it('rejects a wrong password', async () => {
      const passwordHash = await bcrypt.hash('Correct123', 4);
      users.findByEmailWithPassword.mockResolvedValue(makeUser({ passwordHash }));
      await expect(
        service.login({ email: 'alex@example.com', password: 'Wrong1234' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('refresh', () => {
    it('rotates the refresh token and revokes the session on reuse', async () => {
      users.existsByEmail.mockResolvedValue(false);
      users.create.mockImplementation(async (data) => makeUser(data));
      const first = await service.register({
        email: 'alex@example.com',
        password: 'Passw0rd!',
        name: 'Alex',
      });
      const storedHash = users.setRefreshTokenHash.mock.calls[0][1];

      users.findByIdWithRefreshHash.mockResolvedValue(makeUser({ refreshTokenHash: storedHash }));
      const second = await service.refresh(first.refreshToken);
      expect(second.refreshToken).not.toBe(first.refreshToken);

      // Simulate the DB now holding the rotated hash; the old token must be rejected.
      const rotatedHash = users.setRefreshTokenHash.mock.calls[1][1];
      users.findByIdWithRefreshHash.mockResolvedValue(makeUser({ refreshTokenHash: rotatedHash }));
      await expect(service.refresh(first.refreshToken)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(users.setRefreshTokenHash).toHaveBeenLastCalledWith('user-1', null);
    });

    it('rejects a malformed token', async () => {
      await expect(service.refresh('not-a-jwt')).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });
});
