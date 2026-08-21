import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class ListPostsQueryDto {
  // @Type(() => Number) 把 URL 查询字符串转换成数字，随后 @IsInt/@Min 校验范围。
  // page 从 1 开始，服务层用 (page - 1) * pageSize 计算数据库 skip。
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  // 每页最多 50 条，避免客户端传入极大的 pageSize 拖慢数据库查询。
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize = 10;

  // search 是可选关键字，服务层会同时匹配标题和摘要。
  @IsOptional()
  @IsString()
  search?: string;
}
