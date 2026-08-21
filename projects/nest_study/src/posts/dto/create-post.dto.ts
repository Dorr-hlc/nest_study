import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreatePostDto {
  // 标题不能为空且最多 200 个字符，服务层还会 trim 两端空白。
  @IsString()
  @Length(1, 200)
  title!: string;

  // 摘要不是必填项；如果提供则必须是字符串且不超过 500 个字符。
  @IsOptional()
  // 正文必须存在，长度上限防止一次请求写入过大的内容。
  @IsString()
  @MaxLength(500)
  excerpt?: string;

  @IsString()
  @Length(1, 100_000)
  content!: string;
}
