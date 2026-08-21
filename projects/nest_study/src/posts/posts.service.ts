import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostStatus } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { ListPostsQueryDto } from './dto/list-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  // 服务层集中处理文章业务规则；PrismaService 负责把规则落到数据库。
  constructor(private readonly prisma: PrismaService) {}

  /** 创建文章并根据标题生成唯一 slug。 */
  create(authorId: number, dto: CreatePostDto) {
    // authorId 来自已验证的 JWT，而不是请求体，避免用户冒充其他作者。
    return this.prisma.post.create({
      data: {
        // 展开 DTO 后覆盖 title/slug/authorId，确保这些字段由服务端统一处理。
        ...dto,
        title: dto.title.trim(),
        slug: this.makeSlug(dto.title),
        authorId,
      },
    });
  }

  /** 按关键字和分页参数查询已发布文章。 */
  async findPublished(query: ListPostsQueryDto) {
    // 基础条件只允许 PUBLISHED，草稿永远不会从公开接口泄露。
    const where: Prisma.PostWhereInput = {
      status: PostStatus.PUBLISHED,
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search } },
              { excerpt: { contains: query.search } },
            ],
          }
        : {}),
    };
    // Prisma 的 skip/take 对应 SQL 的 OFFSET/LIMIT，实现分页。
    const skip = (query.page - 1) * query.pageSize;
    // 同时查询当前页和总数，并放进同一个事务，减少两次查询之间的数据不一致。
    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        skip,
        take: query.pageSize,
        orderBy: { publishedAt: 'desc' },
        // 公开列表只选择必要字段，不返回正文等大字段，降低响应体大小。
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
          author: { select: { id: true, name: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);
    return { items, page: query.page, pageSize: query.pageSize, total };
  }

  /** 查询指定 slug 的已发布文章，不存在时抛出 404。 */
  async findPublishedBySlug(slug: string) {
    // findFirst 同时匹配 slug 和发布状态，防止通过 slug 读取草稿。
    const post = await this.prisma.post.findFirst({
      where: { slug, status: PostStatus.PUBLISHED },
      include: { author: { select: { id: true, name: true } } },
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  /** 查询某位作者的全部文章。 */
  findMine(authorId: number) {
    // 这里不限制状态，作者需要看到自己的草稿和已发布文章。
    return this.prisma.post.findMany({
      where: { authorId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /** 验证作者身份后更新文章内容。 */
  async update(id: number, authorId: number, dto: UpdatePostDto) {
    // 先授权，再更新；即使客户端知道文章 ID，也不能修改别人的文章。
    await this.requireOwner(id, authorId);
    return this.prisma.post.update({
      where: { id },
      data: {
        ...dto,
        // 只有标题实际出现时才重新生成 slug，否则保留旧 slug，避免无意义变化。
        ...(dto.title
          ? { title: dto.title.trim(), slug: this.makeSlug(dto.title) }
          : {}),
      },
    });
  }

  /** 验证作者身份后发布文章。 */
  async publish(id: number, authorId: number) {
    await this.requireOwner(id, authorId);
    return this.prisma.post.update({
      where: { id },
      // publishedAt 记录首次/最近一次发布时间，便于公开列表按时间排序。
      data: { status: PostStatus.PUBLISHED, publishedAt: new Date() },
    });
  }

  /** 验证作者身份后取消发布文章。 */
  async unpublish(id: number, authorId: number) {
    await this.requireOwner(id, authorId);
    return this.prisma.post.update({
      where: { id },
      // 状态改回 DRAFT 的同时清空发布时间，避免草稿看起来仍是已发布内容。
      data: { status: PostStatus.DRAFT, publishedAt: null },
    });
  }

  /** 验证作者身份后删除文章。 */
  async remove(id: number, authorId: number) {
    await this.requireOwner(id, authorId);
    await this.prisma.post.delete({ where: { id } });
    return { success: true };
  }

  /** 确认文章存在且属于当前用户。 */
  private async requireOwner(id: number, authorId: number) {
    // 只 select authorId 即可完成授权检查，避免读取整篇文章。
    const post = await this.prisma.post.findUnique({
      where: { id },
      select: { authorId: true },
    });
    // 不存在返回 404；存在但作者不同返回 403，分别表达“没有这个资源”和“无权操作”。
    if (!post) throw new NotFoundException('Post not found');
    if (post.authorId !== authorId) {
      throw new ForbiddenException('You cannot manage another author’s post');
    }
  }

  /** 将标题转换为 URL 友好的 slug，并附加随机后缀避免重复。 */
  private makeSlug(title: string) {
    // 保留 Unicode 字母/数字，其他连续字符压缩为短横线，适用于中文和英文标题。
    const base = title
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '')
      // 截断基础部分，为随机后缀和数据库长度留出空间。
      .slice(0, 180);
    // 空标题使用 post 作为兜底；4 字节随机数提供足够的碰撞避免能力。
    return `${base || 'post'}-${randomBytes(4).toString('hex')}`;
  }
}
