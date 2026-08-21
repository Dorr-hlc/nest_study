import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// @Global() 让 PrismaService 在整个应用中可用，其他模块无需重复 imports PrismaModule。
@Global()
@Module({
  // providers 声明可被依赖注入的类，exports 决定哪些 provider 可以被其他模块使用。
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
