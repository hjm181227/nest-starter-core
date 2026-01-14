# 아키텍처 문서

## 개요

nest-starter-core는 클린 아키텍처 원칙을 따르는 NestJS 기반 백엔드 템플릿입니다.
비즈니스 로직을 프레임워크로부터 분리하여 재사용성과 테스트 용이성을 극대화합니다.

## 레이어 구조

```
┌─────────────────────────────────────────────────────────────┐
│                         API Layer                            │
│  (Controllers, Filters, Interceptors, Guards)                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Modules Layer                           │
│  (Services, DTOs - NestJS 의존성 있음)                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Core Layer                            │
│  (UseCase, Domain, Policy - 프레임워크 의존성 없음)            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       Infra Layer                            │
│  (Repository 구현체, External Services, Database)             │
└─────────────────────────────────────────────────────────────┘
```

## 디렉토리 상세

### src/core/ - 핵심 비즈니스 로직

**수정 금지 영역** - 이 디렉토리의 코드는 수정하지 않습니다.

```
core/
├── common/           # 공통 타입 및 유틸리티
│   ├── result.ts     # Result 패턴 (성공/실패 명시적 반환)
│   ├── errors.ts     # 비즈니스/시스템 에러 정의
│   └── types.ts      # 공통 타입 (UUID, Email, Pagination 등)
│
├── domain/           # 도메인 엔티티 및 Repository 인터페이스
│   ├── user/
│   │   ├── user.entity.ts      # User 엔티티
│   │   └── user.repository.ts  # IUserRepository 인터페이스
│   ├── auth/
│   │   ├── token.entity.ts     # Token, Session 엔티티
│   │   └── session.repository.ts
│   └── payment/
│       ├── payment.entity.ts
│       └── payment.repository.ts
│
├── usecase/          # 비즈니스 유스케이스
│   ├── auth/
│   │   ├── login.usecase.ts
│   │   ├── register.usecase.ts
│   │   ├── refresh-token.usecase.ts
│   │   └── logout.usecase.ts
│   ├── payment/
│   │   ├── create-payment.usecase.ts
│   │   ├── process-payment.usecase.ts
│   │   ├── cancel-payment.usecase.ts
│   │   └── refund-payment.usecase.ts
│   └── admin/
│       ├── get-users.usecase.ts
│       ├── update-user-status.usecase.ts
│       └── get-payments.usecase.ts
│
├── policy/           # 비즈니스 정책 및 규칙
│   ├── auth.policy.ts
│   └── payment.policy.ts
│
└── index.ts          # 공개 API (외부에서는 이것만 import)
```

### src/modules/ - NestJS 모듈

```
modules/
├── auth/             # 인증 모듈
│   ├── controller/
│   ├── service/
│   ├── dto/
│   ├── guard/
│   ├── strategy/
│   ├── decorator/
│   └── auth.module.ts
│
├── payment/          # 결제 모듈
│   ├── controller/
│   ├── service/
│   ├── dto/
│   └── payment.module.ts
│
└── admin/            # 관리자 모듈
    ├── controller/
    ├── service/
    ├── dto/
    └── admin.module.ts
```

### src/infra/ - 인프라스트럭처

```
infra/
├── database/
│   ├── prisma.service.ts
│   ├── repositories/          # Repository 구현체
│   │   ├── user.repository.impl.ts
│   │   ├── session.repository.impl.ts
│   │   └── payment.repository.impl.ts
│   └── database.module.ts
│
├── payment-gateway/           # 결제 게이트웨이 연동
│   ├── payment-gateway.interface.ts
│   ├── mock-payment-gateway.service.ts
│   ├── toss-payments-gateway.service.ts
│   └── payment-gateway.module.ts
│
├── notification/              # 알림 서비스
│   ├── notification.interface.ts
│   ├── mock-notification.service.ts
│   └── notification.module.ts
│
├── services/
│   └── password-hasher.service.ts
│
└── common/
    └── common.module.ts
```

### src/custom/ - 프로젝트별 확장

이 디렉토리에 프로젝트별 커스텀 코드를 작성합니다.

## 핵심 원칙

### 1. 의존성 규칙

```
API → Modules → Core ← Infra
```

- Core는 어떤 레이어도 의존하지 않습니다
- Core의 인터페이스를 Infra에서 구현합니다
- Modules는 Core의 UseCase를 호출합니다

### 2. Core import 규칙

```typescript
// ✅ 올바른 방법 - index.ts를 통해 import
import { LoginUseCase, User, AUTH_POLICY } from '@/core';

// ❌ 금지 - 내부 경로 직접 import
import { LoginUseCase } from '@/core/usecase/auth/login.usecase';
```

### 3. Result 패턴

모든 UseCase는 Result 패턴을 사용하여 성공/실패를 명시적으로 반환합니다.

```typescript
// UseCase 실행
const result = await loginUseCase.execute(command);

// 결과 처리
if (result.isSuccess) {
  const user = result.value;
  // 성공 처리
} else {
  const error = result.error;
  // 실패 처리
}
```

### 4. 에러 처리

```typescript
// 비즈니스 에러 - 예상된 실패 상황
throw new BusinessError('INVALID_PASSWORD', '비밀번호가 일치하지 않습니다');

// 시스템 에러 - 예상치 못한 오류
throw new SystemError('DB_CONNECTION_FAILED', originalError);
```

### 5. 의존성 주입

Repository와 외부 서비스는 인터페이스를 통해 주입합니다.

```typescript
// Core에서 인터페이스 정의
export interface IUserRepository {
  findById(id: UUID): Promise<User | null>;
  // ...
}
export const USER_REPOSITORY = Symbol('IUserRepository');

// Infra에서 구현
@Injectable()
export class UserRepositoryImpl implements IUserRepository {
  // 구현
}

// Module에서 연결
@Module({
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: UserRepositoryImpl,
    },
  ],
})
export class DatabaseModule {}

// Service에서 사용
@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}
}
```

## 데이터 흐름

### 인증 흐름

```
Client → AuthController → AuthService → LoginUseCase → IUserRepository
                                              ↓
                                      Result<LoginResult>
                                              ↓
                               JWT Token 생성, Session 저장
                                              ↓
                                        AuthResponseDto
```

### 결제 흐름

```
1. 결제 생성: Client → PaymentController → PaymentService → CreatePaymentUseCase
2. 결제 처리: Client → PaymentController → PaymentService → ProcessPaymentUseCase
                                                                    ↓
                                                            IPaymentGateway
                                                                    ↓
                                                         외부 PG사 API 호출
```

## 테스트 전략

### 우선순위

1. **UseCase 단위 테스트** - 핵심 비즈니스 로직 검증
2. **API 통합 테스트** - 주요 흐름 검증
3. **E2E 테스트** - 크리티컬 시나리오 (결제 등)

### 테스트 디렉토리

```
test/
├── unit/              # 단위 테스트
│   └── core/          # UseCase 테스트
└── integration/       # 통합 테스트
    └── auth.e2e-spec.ts
```

## 환경 설정

### 필수 환경 변수

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/db

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m

# Payment Gateway
PAYMENT_GATEWAY_TYPE=mock  # mock, toss, stripe
TOSS_PAYMENTS_SECRET_KEY=  # toss 사용 시

# Server
PORT=3000
NODE_ENV=development
```

## 확장 가이드

프로젝트별 확장은 `HOW_TO_EXTEND.md`를 참조하세요.
