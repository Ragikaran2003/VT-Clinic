import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { AuthenticatedUser, CurrentUser } from '@vt-clinic/lib-auth';
import { normalizeSriLankaPhone, okResponse, RoleName } from '@vt-clinic/lib-common';
import { loadConfig } from '@vt-clinic/lib-config';
import { PrismaService } from '@vt-clinic/lib-database';
import { VT_EVENTS } from '@vt-clinic/lib-messaging';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  private readonly config = loadConfig();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  @Post('register')
  async register(
    @Body()
    body: {
      fullName: string;
      phone: string;
      email?: string;
      password: string;
      role?: RoleName;
      preferredLanguage?: string;
    },
  ) {
    const phone = normalizeSriLankaPhone(body.phone);
    const existing = await this.prisma.user.findUnique({ where: { phone } });
    if (existing) {
      throw new ConflictException('Account with this mobile number already exists');
    }

    const passwordHash = await argon2.hash(body.password);
    const targetRoleName = body.role ?? RoleName.PATIENT;

    const role = await this.prisma.role.upsert({
      where: { name: targetRoleName },
      update: {},
      create: { name: targetRoleName, description: targetRoleName },
    });

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = crypto.createHash('sha256').update(otpCode).digest('hex');

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          fullName: body.fullName,
          phone,
          email: body.email || null,
          passwordHash,
          preferredLanguage: body.preferredLanguage ?? 'en-LK',
          roles: { create: [{ roleId: role.id }] },
          ...(targetRoleName === RoleName.PATIENT ? { patient: { create: {} } } : {}),
        },
        include: { roles: { include: { role: true } } },
      });

      await tx.otpVerification.create({
        data: {
          userId: created.id,
          destination: phone,
          otpHash,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: VT_EVENTS.USER_REGISTERED,
          aggregateType: 'User',
          aggregateId: created.id,
          payload: { userId: created.id, phone, role: targetRoleName },
        },
      });

      return created;
    });

    return okResponse(
      {
        userId: user.id,
        phone: user.phone,
        status: user.status,
        ...(this.config.nodeEnv !== 'production' ? { devOtp: otpCode } : {}),
      },
      'Account registered. OTP sent to mobile number.',
    );
  }

  @Post('verify-otp')
  async verifyOtp(@Body() body: { phone: string; otp: string }) {
    const phone = normalizeSriLankaPhone(body.phone);
    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) throw new BadRequestException('User not found');

    const latestOtp = await this.prisma.otpVerification.findFirst({
      where: { userId: user.id, verifiedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!latestOtp || latestOtp.expiresAt < new Date()) {
      throw new BadRequestException('OTP expired or not found');
    }

    const otpHash = crypto.createHash('sha256').update(body.otp).digest('hex');
    if (otpHash !== latestOtp.otpHash) {
      await this.prisma.otpVerification.update({
        where: { id: latestOtp.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid OTP code');
    }

    await this.prisma.$transaction([
      this.prisma.otpVerification.update({
        where: { id: latestOtp.id },
        data: { verifiedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { status: 'ACTIVE' },
      }),
    ]);

    return okResponse({ verified: true }, 'Mobile number verified');
  }

  @Post('login')
  async login(@Body() body: { phoneOrEmail: string; password: string; device?: string }) {
    const normalizedPhone = normalizeSriLankaPhone(body.phoneOrEmail);
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ phone: normalizedPhone }, { email: body.phoneOrEmail }] },
      include: { roles: { include: { role: true } } },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const validArgon = user.passwordHash.startsWith('$argon2')
      ? await argon2.verify(user.passwordHash, body.password)
      : crypto.createHash('sha256').update(body.password).digest('hex') === user.passwordHash;

    if (!validArgon) throw new UnauthorizedException('Invalid credentials');
    if (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED') {
      throw new UnauthorizedException('Account is suspended or deactivated');
    }

    const roles = user.roles.map((r) => r.role.name as RoleName);
    const tokens = await this.issueTokenPair(user.id, user.phone, user.email, roles, user.preferredLanguage, body.device);

    return okResponse(
      {
        ...tokens,
        user: {
          id: user.id,
          fullName: user.fullName,
          phone: user.phone,
          email: user.email,
          roles,
          preferredLanguage: user.preferredLanguage,
        },
      },
      'Login successful',
    );
  }

  @Post('refresh')
  async refresh(@Body() body: { refreshToken: string }) {
    const tokenHash = crypto.createHash('sha256').update(body.refreshToken).digest('hex');
    const stored = await this.prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null },
      include: { user: { include: { roles: { include: { role: true } } } } },
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Rotate refresh token
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const roles = stored.user.roles.map((r) => r.role.name as RoleName);
    const tokens = await this.issueTokenPair(
      stored.user.id,
      stored.user.phone,
      stored.user.email,
      roles,
      stored.user.preferredLanguage,
      stored.device ?? undefined,
    );
    return okResponse(tokens, 'Tokens refreshed');
  }

  @Post('logout')
  async logout(@Body() body: { refreshToken?: string }) {
    if (body.refreshToken) {
      const tokenHash = crypto.createHash('sha256').update(body.refreshToken).digest('hex');
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return okResponse({ loggedOut: true }, 'Logged out successfully');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() currentUser: AuthenticatedUser) {
    const user = await this.prisma.user.findUnique({
      where: { id: currentUser.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        avatarUrl: true,
        status: true,
        preferredLanguage: true,
        roles: { select: { role: { select: { name: true } } } },
      },
    });
    return okResponse(user);
  }

  private async issueTokenPair(
    userId: string,
    phone: string,
    email: string | null,
    roles: RoleName[],
    preferredLanguage: string,
    device?: string,
  ) {
    const payload: AuthenticatedUser = { sub: userId, phone, email, roles, preferredLanguage };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.jwtAccessSecret,
      expiresIn: this.config.jwtAccessExpiresIn as never,
    });
    const refreshToken = crypto.randomBytes(48).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        device,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken };
  }
}
