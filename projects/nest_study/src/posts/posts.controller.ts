import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthUser } from '../auth/interfaces/auth-user.interface';
import { CreatePostDto } from './dto/create-post.dto';
import { ListPostsQueryDto } from './dto/list-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

// 所有方法的公共路径前缀是 /posts，因此配合 main.ts 的全局前缀后，
// 例如 @Get() 的完整地址就是 GET /api/posts。
@Controller('posts')
export class PostsController {
  // 控制器通过依赖注入取得服务实例，不直接操作 Prisma，保持“路由层”和“业务层”分工。
  constructor(private readonly postsService: PostsService) {}

  /** 分页查询所有已发布文章。 */
  @Get()
  findPublished(@Query() query: ListPostsQueryDto) {
    // @Query() 读取 ?page=1&pageSize=10&search=nest 这样的查询字符串。
    // ValidationPipe 的 transform: true 会把 page/pageSize 从字符串转换为数字。
    return this.postsService.findPublished(query);
  }

  // @UseGuards(JwtAuthGuard) 会在方法真正执行前验证 Authorization: Bearer <JWT>。
  // 验证失败时直接返回 401，findMine 不会被调用。
  /** 查询当前登录用户创建的文章。 */
  @UseGuards(JwtAuthGuard)
  @Get('mine')
  findMine(@CurrentUser() user: AuthUser) {
    // @CurrentUser() 是自定义参数装饰器，从 JWT 策略写入的 request.user 取出用户。
    return this.postsService.findMine(user.id);
  }

  // :slug 是动态路径参数，例如 GET /api/posts/hello-nest-abc123。
  /** 根据文章 slug 查询一篇已发布文章。 */
  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    // @Param('slug') 只取路径中的 slug 部分，而不是整个 params 对象。
    return this.postsService.findPublishedBySlug(slug);
  }

  // 创建文章必须登录，作者 ID 从令牌中取得，不能信任客户端传来的 authorId。
  /** 创建文章，作者 ID 来自当前登录用户。 */
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePostDto) {
    // @Body() 负责接收标题、摘要和正文；DTO 装饰器会检查长度和类型。
    return this.postsService.create(user.id, dto);
  }

  // @Patch 表示只修改资源的一部分；id 使用 ParseIntPipe，
  // 因为 URL 参数原本都是字符串，管道会先转换成 number，失败则返回 400。
  /** 修改自己的文章。 */
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdatePostDto,
  ) {
    // UpdatePostDto 的字段都是可选的，因此客户端可以只提交需要修改的字段。
    return this.postsService.update(id, user.id, dto);
  }

  // 使用独立的子路径表示状态变更，比让客户端直接提交 status 更容易限制权限。
  /** 发布自己的文章。 */
  @UseGuards(JwtAuthGuard)
  @Post(':id/publish')
  publish(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    // 服务层会再次检查文章所有权，防止用户发布他人的文章。
    return this.postsService.publish(id, user.id);
  }

  // 取消发布与发布使用对称的接口，服务层会把状态改回 DRAFT。
  /** 将自己的文章改回草稿状态。 */
  @UseGuards(JwtAuthGuard)
  @Post(':id/unpublish')
  unpublish(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.postsService.unpublish(id, user.id);
  }

  // @HttpCode(HttpStatus.NO_CONTENT) 把 DELETE 成功响应从默认的 200 改为 204。
  // 204 的含义是“操作成功但没有响应正文”，因此方法只 await 删除操作，不返回数据。
  /** 删除自己的文章，并返回无内容响应。 */
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    // 删除前服务层会验证文章存在且属于当前用户。
    await this.postsService.remove(id, user.id);
  }
}
