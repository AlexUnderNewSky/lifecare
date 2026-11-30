import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomUUID, timingSafeEqual } from 'crypto';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const BCRYPT_ROUNDS = 12;

interface RefreshTokenPayload {
  sub: string;
  jti: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: UserResponseDto;
}

/**
 * Access token: short-lived JWT returned in the response body and kept in memory on the client.
 * Refresh token: long-lived JWT in an httpOnly cookie. Only its SHA-256 hash is stored, and it is
 * rotated on every refresh — reusing an old token revokes the session.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthSession> {
    if (await this.usersService.existsByEmail(dto.email)) {
      throw new ConflictException('An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.usersService.create({
      email: dto.email,
      name: dto.name.trim(),
      passwordHash,
    });
    return this.createSession(user);
  }

  async login(dto: LoginDto): Promise<AuthSession> {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    const valid = user ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!user || !valid) {
      // Same message for unknown email and wrong password to avoid user enumeration.
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.createSession(user);
  }

  async refresh(refreshToken: string | undefined): Promise<AuthSession> {
    if (!refreshToken) throw new UnauthorizedException('Missing refresh token');

    const payload = await this.verifyRefreshToken(refreshToken);
    const user = await this.usersService.findByIdWithRefreshHash(payload.sub);
    if (!user?.refreshTokenHash) throw new UnauthorizedException('Session expired');

    if (!this.hashesMatch(user.refreshTokenHash, this.hashToken(refreshToken))) {
      // A valid but already-rotated token was presented: treat as theft and revoke the session.
      await this.usersService.setRefreshTokenHash(user.id, null);
      throw new UnauthorizedException('Session expired');
    }
    return this.createSession(user);
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    try {
      const payload = await this.verifyRefreshToken(refreshToken);
      await this.usersService.setRefreshTokenHash(payload.sub, null);
    } catch {
      // Token already invalid — nothing to revoke.
    }
  }

  get refreshTtlMs(): number {
    return this.config.getOrThrow<number>('JWT_REFRESH_TTL_DAYS') * 24 * 60 * 60 * 1000;
  }

  private async createSession(user: User): Promise<AuthSession> {
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email },
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.getOrThrow<string>('JWT_ACCESS_TTL') as JwtSignOptions['expiresIn'],
      },
    );
    const refreshToken = await this.jwt.signAsync(
      { sub: user.id, jti: randomUUID() } satisfies RefreshTokenPayload,
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: Math.floor(this.refreshTtlMs / 1000),
      },
    );
    await this.usersService.setRefreshTokenHash(user.id, this.hashToken(refreshToken));
    return { accessToken, refreshToken, user: UserResponseDto.fromEntity(user) };
  }

  private async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    try {
      return await this.jwt.verifyAsync<RefreshTokenPayload>(token, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Session expired');
    }
  }

  /**
   * SHA-256 instead of bcrypt: bcrypt only uses the first 72 bytes of input, and JWTs
   * share a long common prefix (header + payload start), so bcrypt would be unsafe here.
   */
  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private hashesMatch(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
  }
}
