import { IsEmail, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  // @IsEmail 检查格式；@MaxLength 191 与数据库常见的 varchar 长度保持一致。
  @IsEmail()
  @MaxLength(191)
  email!: string;

  // 这里只验证字符串类型，真正的密码正确性由 bcrypt compare 完成。
  @IsString()
  password!: string;
}
