/**
 * 결제 정책
 * Core 영역 - 비즈니스 규칙 정의
 */

export const PAYMENT_POLICY = {
  // 결제 금액 규칙
  AMOUNT: {
    MIN_AMOUNT: 100,
    MAX_AMOUNT: 100_000_000,
    DEFAULT_CURRENCY: 'KRW',
    SUPPORTED_CURRENCIES: ['KRW', 'USD'],
  },

  // 환불 규칙
  REFUND: {
    MAX_REFUND_DAYS: 7,
    PARTIAL_REFUND_ALLOWED: true,
    MIN_REFUND_AMOUNT: 100,
  },

  // 결제 타임아웃
  TIMEOUT: {
    PAYMENT_TIMEOUT_MINUTES: 30,
    PENDING_EXPIRY_HOURS: 24,
  },
} as const;

export const validatePaymentAmount = (
  amount: number,
  currency: string = 'KRW',
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const { AMOUNT } = PAYMENT_POLICY;

  if (!AMOUNT.SUPPORTED_CURRENCIES.includes(currency)) {
    errors.push(`지원하지 않는 통화입니다: ${currency}`);
  }

  if (amount < AMOUNT.MIN_AMOUNT) {
    errors.push(`최소 결제 금액은 ${AMOUNT.MIN_AMOUNT}${currency}입니다`);
  }

  if (amount > AMOUNT.MAX_AMOUNT) {
    errors.push(`최대 결제 금액은 ${AMOUNT.MAX_AMOUNT}${currency}입니다`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const canRefund = (paidAt: Date, maxDays: number = PAYMENT_POLICY.REFUND.MAX_REFUND_DAYS): boolean => {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - paidAt.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= maxDays;
};
