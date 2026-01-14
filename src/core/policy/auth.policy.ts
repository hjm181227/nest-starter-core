/**
 * 인증 정책
 * Core 영역 - 비즈니스 규칙 정의
 */

export const AUTH_POLICY = {
  // 비밀번호 규칙
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 100,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBER: true,
    REQUIRE_SPECIAL_CHAR: false,
  },

  // 세션 규칙
  SESSION: {
    MAX_ACTIVE_SESSIONS: 5,
    SESSION_DURATION_DAYS: 7,
    REFRESH_THRESHOLD_HOURS: 1,
  },

  // 토큰 규칙
  TOKEN: {
    ACCESS_TOKEN_EXPIRES_MINUTES: 15,
    REFRESH_TOKEN_EXPIRES_DAYS: 7,
  },

  // 로그인 규칙
  LOGIN: {
    MAX_FAILED_ATTEMPTS: 5,
    LOCKOUT_DURATION_MINUTES: 30,
  },
} as const;

export const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const { PASSWORD } = AUTH_POLICY;

  if (password.length < PASSWORD.MIN_LENGTH) {
    errors.push(`비밀번호는 최소 ${PASSWORD.MIN_LENGTH}자 이상이어야 합니다`);
  }

  if (password.length > PASSWORD.MAX_LENGTH) {
    errors.push(`비밀번호는 최대 ${PASSWORD.MAX_LENGTH}자 이하여야 합니다`);
  }

  if (PASSWORD.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('비밀번호에 대문자가 포함되어야 합니다');
  }

  if (PASSWORD.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    errors.push('비밀번호에 소문자가 포함되어야 합니다');
  }

  if (PASSWORD.REQUIRE_NUMBER && !/\d/.test(password)) {
    errors.push('비밀번호에 숫자가 포함되어야 합니다');
  }

  if (PASSWORD.REQUIRE_SPECIAL_CHAR && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('비밀번호에 특수문자가 포함되어야 합니다');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
