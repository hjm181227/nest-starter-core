import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Admin 계정 생성
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: 'System Admin',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
      },
    });

    console.log(`Admin user created: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // 테스트용 일반 사용자 생성 (개발 환경에서만)
  if (process.env.NODE_ENV !== 'production') {
    const testUserEmail = 'test@example.com';
    const existingTestUser = await prisma.user.findUnique({
      where: { email: testUserEmail },
    });

    if (!existingTestUser) {
      const passwordHash = await bcrypt.hash('Test123!', 12);

      await prisma.user.create({
        data: {
          email: testUserEmail,
          passwordHash,
          name: 'Test User',
          role: 'USER',
          status: 'ACTIVE',
        },
      });

      console.log(`Test user created: ${testUserEmail}`);
    }
  }

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
