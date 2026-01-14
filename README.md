# nest-starter-core

인증/결제/관리자 모듈이 포함된 NestJS 기반 재사용 가능한 백엔드 템플릿

## 프로젝트 개요

웹 외주 개발 시 재사용 가능한 NestJS 기반 백엔드 템플릿입니다.
인증/결제/관리자 모듈을 포함하며, 프로젝트마다 UI는 새로 만들고 Core는 재사용합니다.

### 목표

- 외주 개발 속도 3~5배 향상
- 품질 편차 최소화
- Core 자산 축적
- 향후 SaaS/패키지화 전환 가능한 구조

## 기술 스택

| 영역 | 선택 |
|------|------|
| 언어 | TypeScript |
| 런타임 | Node.js |
| 프레임워크 | NestJS |
| DB | PostgreSQL |
| ORM | Prisma |
| 인증 | JWT + Session |
| 배포 | Docker |

## 빠른 시작

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

```bash
cp .env.example .env
# .env 파일을 열어 필요한 값 설정
```

### 3. 데이터베이스 설정

```bash
# Prisma 클라이언트 생성
npm run prisma:generate

# 마이그레이션 실행
npm run prisma:migrate:dev

# 시드 데이터 생성 (관리자 계정)
npm run prisma:seed
```

### 4. 서버 실행

```bash
# 개발 모드
npm run start:dev

# 프로덕션 빌드
npm run build
npm run start:prod
```

### Docker로 실행

```bash
docker-compose up -d
```

## 프로젝트 구조

```
src/
├── core/                 # 🔒 수정 금지 영역
│   ├── domain/           # 엔티티, 값 객체
│   ├── usecase/          # 비즈니스 로직
│   ├── policy/           # 정책, 규칙
│   └── index.ts          # 공개 API (이것만 import 허용)
│
├── modules/              # ⚙️ 기본 제공 모듈 (설정만 변경)
│   ├── auth/
│   ├── payment/
│   └── admin/
│
├── custom/               # 🧩 고객 전용 확장 영역 (자유)
│
├── infra/                # 외부 연동 (DB, API)
│   ├── database/
│   ├── payment-gateway/
│   └── notification/
│
└── api/                  # NestJS 진입점
    ├── app.module.ts
    └── main.ts
```

## API 엔드포인트

### 인증 (Auth)

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/auth/register` | 회원가입 |
| POST | `/api/auth/login` | 로그인 |
| POST | `/api/auth/refresh` | 토큰 갱신 |
| POST | `/api/auth/logout` | 로그아웃 |
| GET | `/api/auth/me` | 내 정보 조회 |

### 결제 (Payment)

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/payments` | 결제 생성 |
| POST | `/api/payments/process` | 결제 처리 |
| POST | `/api/payments/:id/cancel` | 결제 취소 |
| POST | `/api/payments/:id/refund` | 환불 요청 |
| GET | `/api/payments/me` | 내 결제 목록 |
| GET | `/api/payments/:id` | 결제 상세 |

### 관리자 (Admin)

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/admin/dashboard` | 대시보드 통계 |
| GET | `/api/admin/users` | 사용자 목록 |
| PUT | `/api/admin/users/:id/status` | 사용자 상태 변경 |
| GET | `/api/admin/payments` | 결제 목록 |

### 헬스체크

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/health` | 전체 상태 |
| GET | `/api/health/live` | 라이브니스 체크 |
| GET | `/api/health/ready` | 레디니스 체크 |

## 디렉토리별 수정 규칙

| 디렉토리 | 수정 | 설명 |
|----------|------|------|
| `core/` | ❌ 금지 | 수정 시 지원 종료 |
| `modules/` | ⚙️ 설정만 | 로직 변경 금지 |
| `custom/` | ✅ 자유 | 고객 확장 영역 |
| `infra/` | ⚙️ 설정만 | 키/연동 설정 |

## 테스트

```bash
# 단위 테스트
npm run test

# 테스트 커버리지
npm run test:cov

# E2E 테스트
npm run test:e2e
```

## 문서

- [아키텍처 문서](./docs/ARCHITECTURE.md)
- [확장 가이드](./docs/HOW_TO_EXTEND.md)

## 응답 형식

### 성공

```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 실패

```json
{
  "success": false,
  "error": {
    "code": "INVALID_PASSWORD",
    "message": "비밀번호가 일치하지 않습니다"
  },
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/auth/login"
}
```

## 환경 변수

| 변수 | 설명 | 기본값 |
|------|------|--------|
| `DATABASE_URL` | PostgreSQL 연결 문자열 | - |
| `JWT_SECRET` | JWT 서명 키 | - |
| `JWT_EXPIRES_IN` | JWT 만료 시간 | `15m` |
| `PORT` | 서버 포트 | `3000` |
| `NODE_ENV` | 환경 | `development` |
| `PAYMENT_GATEWAY_TYPE` | 결제 게이트웨이 | `mock` |

## 라이선스

MIT
