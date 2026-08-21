import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class UpdatePostDto {
  // 更新接口使用 @IsOptional，表示客户端可以只修改 title、excerpt 或 content 中的一部分。
  @IsOptional()
  @IsString()
  @Length(1, 200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  excerpt?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100_000)
  content?: string;
}
