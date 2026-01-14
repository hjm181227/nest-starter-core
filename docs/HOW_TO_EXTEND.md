# 확장 가이드

이 문서는 nest-starter-core를 사용하여 프로젝트별 기능을 확장하는 방법을 설명합니다.

## 확장 가능 영역

| 영역 | 수정 가능 | 설명 |
|------|----------|------|
| `src/core/` | ❌ | 수정 금지 - Core 수정 시 지원 종료 |
| `src/modules/` | ⚙️ 설정만 | 로직 변경 금지, 설정만 변경 가능 |
| `src/custom/` | ✅ | 자유롭게 확장 가능 |
| `src/infra/` | ⚙️ 설정만 | 키/연동 설정만 변경 |
| `prisma/schema.prisma` | ⚙️ 하단에 추가 | Custom 영역에 모델 추가 |

## 새로운 기능 추가하기

### 1. Custom 모듈 생성

`src/custom/` 디렉토리에 새 모듈을 생성합니다.

```bash
src/custom/
└── product/
    ├── domain/
    │   ├── product.entity.ts
    │   └── product.repository.ts
    ├── usecase/
    │   ├── create-product.usecase.ts
    │   └── get-products.usecase.ts
    ├── dto/
    │   └── product.dto.ts
    ├── service/
    │   └── product.service.ts
    ├── controller/
    │   └── product.controller.ts
    └── product.module.ts
```

### 2. 도메인 엔티티 정의

```typescript
// src/custom/product/domain/product.entity.ts
export interface Product {
  id: string;
  name: string;
  price: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductParams {
  name: string;
  price: number;
  description?: string;
}
```

### 3. Repository 인터페이스 정의

```typescript
// src/custom/product/domain/product.repository.ts
import { Product, CreateProductParams } from './product.entity';

export interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  findAll(): Promise<Product[]>;
  create(params: CreateProductParams & { id: string }): Promise<Product>;
  update(id: string, params: Partial<CreateProductParams>): Promise<Product>;
  delete(id: string): Promise<void>;
}

export const PRODUCT_REPOSITORY = Symbol('IProductRepository');
```

### 4. UseCase 작성

Core의 Result 패턴을 사용합니다.

```typescript
// src/custom/product/usecase/create-product.usecase.ts
import { Result, ok, fail, BusinessError, IIdGenerator } from '@/core';
import { IProductRepository } from '../domain/product.repository';
import { Product, CreateProductParams } from '../domain/product.entity';

export class CreateProductUseCase {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(params: CreateProductParams): Promise<Result<Product, BusinessError>> {
    if (params.price < 0) {
      return fail(new BusinessError('VALIDATION_ERROR', '가격은 0 이상이어야 합니다'));
    }

    const product = await this.productRepository.create({
      id: this.idGenerator.generate(),
      ...params,
    });

    return ok(product);
  }
}
```

### 5. DTO 정의

```typescript
// src/custom/product/dto/product.dto.ts
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateProductDto {
  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsString()
  @IsOptional()
  description?: string;
}
```

### 6. Service 작성

```typescript
// src/custom/product/service/product.service.ts
import { Injectable, Inject } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateProductUseCase } from '../usecase/create-product.usecase';
import { IProductRepository, PRODUCT_REPOSITORY } from '../domain/product.repository';
import { CreateProductDto } from '../dto/product.dto';

@Injectable()
export class ProductService {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository,
  ) {}

  async createProduct(dto: CreateProductDto) {
    const useCase = new CreateProductUseCase(
      this.productRepository,
      { generate: () => uuidv4() },
    );

    const result = await useCase.execute(dto);

    if (result.isFailure) {
      throw result.error;
    }

    return result.value;
  }

  async getProducts() {
    return this.productRepository.findAll();
  }
}
```

### 7. Controller 작성

```typescript
// src/custom/product/controller/product.controller.ts
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ProductService } from '../service/product.service';
import { CreateProductDto } from '../dto/product.dto';
import { JwtAuthGuard } from '@/modules/auth/guard/jwt-auth.guard';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateProductDto) {
    return this.productService.createProduct(dto);
  }

  @Get()
  async findAll() {
    return this.productService.getProducts();
  }
}
```

### 8. Module 등록

```typescript
// src/custom/product/product.module.ts
import { Module } from '@nestjs/common';
import { ProductController } from './controller/product.controller';
import { ProductService } from './service/product.service';
import { ProductRepositoryImpl } from './repository/product.repository.impl';
import { PRODUCT_REPOSITORY } from './domain/product.repository';

@Module({
  controllers: [ProductController],
  providers: [
    ProductService,
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepositoryImpl,
    },
  ],
  exports: [ProductService],
})
export class ProductModule {}
```

### 9. App Module에 추가

```typescript
// src/api/app.module.ts
import { ProductModule } from '../custom/product/product.module';

@Module({
  imports: [
    // ... 기존 모듈들
    ProductModule,
  ],
})
export class AppModule {}
```

### 10. Prisma 스키마에 모델 추가

`prisma/schema.prisma` 하단의 Custom 영역에 추가합니다.

```prisma
// ============================================
// Custom Module - 프로젝트별 확장 영역
// ============================================

model Product {
  id          String   @id @default(uuid())
  name        String
  price       Int
  description String?
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  @@map("products")
}
```

## 기존 모듈 확장하기

### 사용자 정보 확장

User 테이블에 컬럼을 추가하는 대신, 별도 테이블을 생성합니다.

```prisma
// prisma/schema.prisma
model UserProfile {
  id        String   @id @default(uuid())
  userId    String   @unique @map("user_id")
  phone     String?
  address   String?
  birthDate DateTime? @map("birth_date")

  user User @relation(fields: [userId], references: [id])

  @@map("user_profiles")
}
```

### 결제 후 처리 추가

결제 완료 후 커스텀 로직을 추가하려면, 이벤트 리스너를 사용합니다.

```typescript
// src/custom/order/service/order-payment.listener.ts
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class OrderPaymentListener {
  @OnEvent('payment.completed')
  async handlePaymentCompleted(event: { paymentId: string; orderId: string }) {
    // 주문 상태 업데이트, 이메일 발송 등
  }
}
```

## API 응답 형식 커스터마이징

### 기본 응답 형식 수정

`src/api/interceptors/transform.interceptor.ts`를 수정합니다.

```typescript
// 기본 형식
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}

// 커스터마이징 예시 - 메타 정보 추가
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "...",
    "version": "1.0.0"
  }
}
```

## 외부 서비스 연동

### 새로운 결제 게이트웨이 추가

```typescript
// src/infra/payment-gateway/stripe-gateway.service.ts
import { Injectable } from '@nestjs/common';
import { IPaymentGatewayExtended } from './payment-gateway.interface';

@Injectable()
export class StripeGatewayService implements IPaymentGatewayExtended {
  async confirmPayment(params) {
    // Stripe API 호출
  }

  async refundPayment(params) {
    // Stripe 환불 API 호출
  }
}
```

`payment-gateway.module.ts`에서 환경변수로 선택:

```typescript
{
  provide: PAYMENT_GATEWAY,
  useFactory: (configService: ConfigService) => {
    const type = configService.get('PAYMENT_GATEWAY_TYPE');
    switch (type) {
      case 'stripe':
        return new StripeGatewayService(configService);
      case 'toss':
        return new TossPaymentsGatewayService(configService);
      default:
        return new MockPaymentGatewayService();
    }
  },
}
```

## 테스트 작성

### Custom UseCase 테스트

```typescript
// test/unit/custom/create-product.usecase.spec.ts
import { CreateProductUseCase } from '@/custom/product/usecase/create-product.usecase';

describe('CreateProductUseCase', () => {
  it('should create product', async () => {
    const mockRepo = { create: jest.fn().mockResolvedValue({ id: '1', name: 'Test' }) };
    const mockIdGen = { generate: () => '1' };

    const useCase = new CreateProductUseCase(mockRepo, mockIdGen);
    const result = await useCase.execute({ name: 'Test', price: 1000 });

    expect(result.isSuccess).toBe(true);
  });
});
```

## 주의사항

1. **Core 영역 수정 금지**: Core의 UseCase, Entity, Policy를 수정하면 향후 업데이트가 불가능합니다.

2. **모듈 간 직접 참조 금지**: 다른 모듈의 Service를 직접 import하지 말고, 인터페이스를 통해 의존성을 주입하세요.

3. **비즈니스 로직 위치**: Controller에 비즈니스 로직을 넣지 마세요. Service 또는 UseCase에서 처리합니다.

4. **테스트 필수**: Custom UseCase를 추가할 때는 반드시 단위 테스트를 작성하세요.

5. **환경 변수 관리**: 외부 서비스 키는 반드시 환경 변수로 관리합니다.
