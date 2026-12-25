import {
  Body, CanActivate, Controller, ExecutionContext, ForbiddenException, Get, HttpCode, HttpException, HttpStatus,
  Injectable, Module, Post, Req, Res, ServiceUnavailableException, UnauthorizedException,
} from '@nestjs/common';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import type { Request, Response } from 'express';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { Database } from './database';
import { userFields, userFromRow, type User, type UserRow } from './identity';
import { verifyPassword } from './password';

const cookieName = 'shahrnama_session';
const sessionHours = 24 * 7;
const demoCode = '123456';

class PhoneInput {
  @Matches(/^09[0-9]{9}$/)
  phone!: string;
}

class CodeInput extends PhoneInput {
  @Matches(/^[0-9]{6}$/)
  code!: string;
}

class AdminLoginInput {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  password!: string;
}

export type AuthenticatedRequest = Request & { viewer: User };

function tokenFromRequest(request: Request) {
  const match = request.headers.cookie?.match(/(?:^|;\s*)shahrnama_session=([A-Za-z0-9_-]{43})(?:;|$)/);
  return match?.[1];
}

function digest(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

function cookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/' };
}

function checkDemoOtp() {
  if (process.env.NODE_ENV === 'production' || process.env.DEMO_OTP_ENABLED !== 'true') {
    throw new ServiceUnavailableException('SMS sign-in is unavailable.');
  }
}

function tooManyRequests() {
  return new HttpException('Too many requests. Try again later.', HttpStatus.TOO_MANY_REQUESTS);
}

@Injectable()
export class AuthService {
  constructor(private readonly db: Database) {}

  async requestOtp(phone: string) {
    checkDemoOtp();
    const result = await this.db.query(`
      INSERT INTO otp_challenges (phone, window_started_at, request_count, requested_at, expires_at)
      VALUES ($1, now(), 1, now(), now() + interval '10 minutes')
      ON CONFLICT (phone) DO UPDATE SET
        window_started_at = CASE WHEN otp_challenges.window_started_at <= now() - interval '1 hour' THEN now()
          ELSE otp_challenges.window_started_at END,
        request_count = CASE WHEN otp_challenges.window_started_at <= now() - interval '1 hour' THEN 1
          ELSE otp_challenges.request_count + 1 END,
        requested_at = now(), expires_at = now() + interval '10 minutes',
        attempts = 0, consumed_at = NULL
      WHERE otp_challenges.requested_at <= now() - interval '60 seconds'
        AND (otp_challenges.request_count < 4 OR otp_challenges.window_started_at <= now() - interval '1 hour')
      RETURNING phone
    `, [phone]);
    if (!result.rowCount) throw tooManyRequests();
    return { demo: true };
  }

  async verifyOtp({ phone, code }: CodeInput) {
    checkDemoOtp();
    const session = await this.db.transaction(async (client) => {
      const challenge = await client.query<{ usable: boolean }>(`
        SELECT (expires_at > now() AND consumed_at IS NULL AND attempts < 5) AS usable
        FROM otp_challenges WHERE phone = $1 FOR UPDATE
      `, [phone]);
      if (!challenge.rows[0]?.usable) return null;

      await client.query('UPDATE otp_challenges SET attempts = attempts + 1 WHERE phone = $1', [phone]);
      if (code !== demoCode) return null;

      const customer = await client.query<UserRow>(`
        INSERT INTO users (id, phone, role) VALUES ($1, $2, 'customer')
        ON CONFLICT (phone) DO UPDATE SET phone = EXCLUDED.phone WHERE users.role = 'customer'
        RETURNING ${userFields}
      `, [randomUUID(), phone]);
      if (!customer.rows[0]) return null;

      await client.query('UPDATE otp_challenges SET consumed_at = now() WHERE phone = $1', [phone]);
      const user = userFromRow(customer.rows[0]);
      const token = await this.createSession(user.id, client);
      return { user, token };
    });

    if (!session) throw new UnauthorizedException('The code is incorrect or expired.');
    return session;
  }

  async loginAdmin({ email, password }: AdminLoginInput) {
    const normalizedEmail = email.toLowerCase();
    const limit = await this.db.query(`
      INSERT INTO admin_login_limits (email, attempts) VALUES ($1, 1)
      ON CONFLICT (email) DO UPDATE SET
        attempts = CASE WHEN admin_login_limits.window_started_at <= now() - interval '15 minutes' THEN 1
          ELSE admin_login_limits.attempts + 1 END,
        window_started_at = CASE WHEN admin_login_limits.window_started_at <= now() - interval '15 minutes' THEN now()
          ELSE admin_login_limits.window_started_at END
      WHERE admin_login_limits.attempts < 8 OR admin_login_limits.window_started_at <= now() - interval '15 minutes'
      RETURNING email
    `, [normalizedEmail]);
    if (!limit.rowCount) throw tooManyRequests();

    const result = await this.db.query<UserRow & { password_hash: string }>(`
      SELECT ${userFields}, password_hash FROM users WHERE email = $1 AND role = 'admin'
    `, [normalizedEmail]);
    const row = result.rows[0];
    const valid = await verifyPassword(password, row?.password_hash);
    if (!row || !valid) throw new UnauthorizedException('Incorrect email or password.');

    const user = userFromRow(row);
    const token = await this.db.transaction(async (client) => {
      await client.query('DELETE FROM admin_login_limits WHERE email = $1', [normalizedEmail]);
      return this.createSession(user.id, client);
    });
    return { user, token };
  }

  async session(request: Request) {
    const token = tokenFromRequest(request);
    if (!token) return null;

    const result = await this.db.query<UserRow>(`
      SELECT users.id, users.name, users.phone, users.email, users.role, users.created_at
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_digest = $1 AND sessions.expires_at > now()
    `, [digest(token)]);
    return result.rows[0] ? userFromRow(result.rows[0]) : null;
  }

  async logout(request: Request) {
    const token = tokenFromRequest(request);
    if (token) await this.db.query('DELETE FROM sessions WHERE token_digest = $1', [digest(token)]);
  }

  private async createSession(userId: string, client: PoolClient) {
    const token = randomBytes(32).toString('base64url');
    await client.query(`
      INSERT INTO sessions (token_digest, user_id, expires_at)
      VALUES ($1, $2, now() + ($3::int * interval '1 hour'))
    `, [digest(token), userId, sessionHours]);
    return token;
  }
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const viewer = await this.auth.session(request);
    if (!viewer) throw new UnauthorizedException('Sign in to continue.');
    request.viewer = viewer;
    return true;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly sessionGuard: SessionGuard) {}

  async canActivate(context: ExecutionContext) {
    await this.sessionGuard.canActivate(context);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (request.viewer.role !== 'admin') throw new ForbiddenException('Admin access is required.');
    return true;
  }
}

@Controller('auth')
class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('otp/request')
  @HttpCode(200)
  requestOtp(@Body() input: PhoneInput) {
    return this.auth.requestOtp(input.phone);
  }

  @Post('otp/verify')
  @HttpCode(200)
  async verifyOtp(@Body() input: CodeInput, @Res({ passthrough: true }) response: Response) {
    const { user, token } = await this.auth.verifyOtp(input);
    response.cookie(cookieName, token, { ...cookieOptions(), maxAge: sessionHours * 3_600_000 });
    return { user };
  }

  @Post('admin/login')
  @HttpCode(200)
  async loginAdmin(@Body() input: AdminLoginInput, @Res({ passthrough: true }) response: Response) {
    const { user, token } = await this.auth.loginAdmin(input);
    response.cookie(cookieName, token, { ...cookieOptions(), maxAge: sessionHours * 3_600_000 });
    return { user };
  }

  @Get('session')
  async session(@Req() request: Request) {
    return { user: await this.auth.session(request) };
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(request);
    response.clearCookie(cookieName, cookieOptions());
  }
}

@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionGuard, AdminGuard],
  exports: [AuthService, SessionGuard, AdminGuard],
})
export class AuthModule {}
