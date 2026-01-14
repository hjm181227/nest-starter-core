import { Injectable, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import {
  LoginUseCase,
  RegisterUseCase,
  RefreshTokenUseCase,
  LogoutUseCase,
  LogoutAllUseCase,
  IUserRepository,
  ISessionRepository,
  USER_REPOSITORY,
  SESSION_REPOSITORY,
  IPasswordHasher,
  PASSWORD_HASHER,
  TokenPayload,
  AUTH_POLICY,
  validatePassword,
  BusinessError,
} from '@/core';
import { LoginDto, RegisterDto, AuthResponseDto } from '../dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: ISessionRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: LoginDto, userAgent?: string, ipAddress?: string): Promise<AuthResponseDto> {
    const loginUseCase = new LoginUseCase(this.userRepository, this.passwordHasher);

    const result = await loginUseCase.execute({
      email: dto.email,
      password: dto.password,
    });

    if (result.isFailure) {
      throw result.error;
    }

    const { userId, email, name, role } = result.value;
    const tokens = await this.generateTokens({ sub: userId, email, role });

    // 세션 생성
    await this.sessionRepository.create({
      id: uuidv4(),
      userId,
      token: tokens.refreshToken,
      userAgent,
      ipAddress,
      expiresAt: new Date(Date.now() + AUTH_POLICY.SESSION.SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000),
    });

    return {
      ...tokens,
      user: { id: userId, email, name, role },
    };
  }

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    // 비밀번호 정책 검증
    const passwordValidation = validatePassword(dto.password);
    if (!passwordValidation.valid) {
      throw new BusinessError('VALIDATION_ERROR', passwordValidation.errors.join(', '));
    }

    const registerUseCase = new RegisterUseCase(this.userRepository, this.passwordHasher, {
      generate: () => uuidv4(),
    });

    const result = await registerUseCase.execute({
      email: dto.email,
      password: dto.password,
      name: dto.name,
    });

    if (result.isFailure) {
      throw result.error;
    }

    const user = result.value;
    const tokens = await this.generateTokens({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    // 세션 생성
    await this.sessionRepository.create({
      id: uuidv4(),
      userId: user.id,
      token: tokens.refreshToken,
      expiresAt: new Date(Date.now() + AUTH_POLICY.SESSION.SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000),
    });

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refresh(refreshToken: string): Promise<AuthResponseDto> {
    const refreshTokenUseCase = new RefreshTokenUseCase(this.sessionRepository, this.userRepository);

    const result = await refreshTokenUseCase.execute({ sessionToken: refreshToken });

    if (result.isFailure) {
      throw result.error;
    }

    const { userId, email, name, role } = result.value;
    const tokens = await this.generateTokens({ sub: userId, email, role });

    return {
      ...tokens,
      user: { id: userId, email, name, role },
    };
  }

  async logout(refreshToken: string): Promise<void> {
    const logoutUseCase = new LogoutUseCase(this.sessionRepository);
    const result = await logoutUseCase.execute({ sessionToken: refreshToken });

    if (result.isFailure) {
      throw result.error;
    }
  }

  async logoutAll(userId: string): Promise<void> {
    const logoutAllUseCase = new LogoutAllUseCase(this.sessionRepository);
    await logoutAllUseCase.execute({ userId });
  }

  async validateUser(payload: TokenPayload) {
    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      return null;
    }
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  private async generateTokens(payload: TokenPayload) {
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: `${AUTH_POLICY.TOKEN.ACCESS_TOKEN_EXPIRES_MINUTES}m`,
    });

    const refreshToken = uuidv4();
    const expiresIn = AUTH_POLICY.TOKEN.ACCESS_TOKEN_EXPIRES_MINUTES * 60;

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }
}
