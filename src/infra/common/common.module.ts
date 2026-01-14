import { Global, Module } from '@nestjs/common';
import { PasswordHasherService } from '../services/password-hasher.service';
import { PASSWORD_HASHER } from '@/core';

@Global()
@Module({
  providers: [
    {
      provide: PASSWORD_HASHER,
      useClass: PasswordHasherService,
    },
  ],
  exports: [PASSWORD_HASHER],
})
export class CommonModule {}
