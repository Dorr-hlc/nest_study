import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';

export class RegisterDto {
  // DTO（Data Transfer Object）描述注册接口允许接收的字段和校验规则。
  // ValidationPipe 会在进入 AuthService 前执行这些装饰器。
  // 邮箱长度限制也避免超出数据库字段长度。
  @IsEmail()
  @MaxLength(191)
  email!: string;

  // 用户名必须是字符串，长度限制避免空名称或过大的输入。
  @IsString()
  @Length(2, 100)
  name!: string;

  // 密码至少 8 位、最多 72 位；Matches 要求同时包含字母和数字。
  @IsString()
  @Length(8, 72)
  @Matches(/^(?=.*[a-zA-Z])(?=.*\d).+$/, {
    message: 'password must contain at least one letter and one number',
  })
  password!: string;
}
