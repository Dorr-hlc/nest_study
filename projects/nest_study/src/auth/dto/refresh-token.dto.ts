import { IsString, MinLength } from 'class-validator';

export class RefreshTokenDto {
  // 刷新令牌由服务端随机生成，通常远大于 32 个字符；最小长度检查可过滤明显无效输入。
  @IsString()
  @MinLength(32)
  refreshToken!: string;
}
