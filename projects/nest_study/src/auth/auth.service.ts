import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  // PrismaService 负责持久化用户和刷新令牌，JwtService 负责签发 access token。
  // 两者都由 Nest 容器注入，因此服务不需要自己 new 依赖。
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /** 创建用户并生成登录所需的令牌。 */
  async register(dto: RegisterDto) {
    // 统一清洗邮箱，避免 User@Example.com 和 user@example.com 被当成两个账号。
    const email = dto.email.trim().toLowerCase();
    // bcrypt 的 cost=12 会增加破解成本；这是故意的 CPU 开销，换取更安全的密码存储。
    const passwordHash = await hash(dto.password, 12);

    try {
      // select 明确只返回公开字段，避免把 passwordHash 传到后续响应。
      const user = await this.prisma.user.create({
        data: { email, name: dto.name.trim(), passwordHash },
        select: { id: true, email: true, name: true, createdAt: true },
      });
      // 注册成功后直接登录，客户端无需再额外调用一次 login。
      return this.issueTokenPair(user);
    } catch (error) {
      // Prisma 的 P2002 表示违反唯一约束，这里转换为友好的 409 Conflict。
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  /** 校验登录凭据，正确后签发令牌。 */
  async login(dto: LoginDto) {
    // 查询时同样规范化邮箱，必须和注册时使用完全相同的规则。
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
      select: {
        id: true,
        email: true,
        name: true,
        passwordHash: true,
      },
    });
    // user 不存在时 passwordHash 为 undefined，下面统一走相同错误分支，
    // 不向外暴露“邮箱是否存在”，可减少账号枚举风险。
    const passwordHash = user?.passwordHash;

    if (
      !user ||
      !passwordHash ||
      !(await compare(dto.password, passwordHash))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }
    // compare 会使用 bcrypt 校验明文密码与数据库中的哈希是否匹配。
    return this.issueTokenPair(user);
  }

  /** 校验旧刷新令牌并轮换为新的令牌。 */
  async refresh(rawToken: string) {
    // 数据库只保存令牌哈希，因此先对客户端提交的原文做同样的 SHA-256。
    const tokenHash = this.hashToken(rawToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    // 三种情况都代表不能继续使用：查不到、已经撤销、已超过过期时间。
    if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    // 轮换刷新令牌，旧令牌只能使用一次。
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
    // 旧令牌被撤销后再签发新的一对令牌，形成“一次性使用”的令牌轮换。
    return this.issueTokenPair(stored.user);
  }

  /** 将指定刷新令牌标记为已撤销。 */
  async logout(rawToken: string) {
    // updateMany 即使找不到令牌也不会抛错，使 logout 对客户端表现为幂等操作。
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: this.hashToken(rawToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  /** 生成短期访问令牌和长期刷新令牌，并保存刷新令牌哈希。 */
  private async issueTokenPair(user: {
    id: number;
    email: string;
    name: string | null;
  }) {
    // sub 是 JWT 约定的 subject 字段，这里存用户 ID，策略验证后可还原当前用户。
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
    });
    // refresh token 使用密码学安全随机数生成，base64url 适合放在 JSON 或 URL 中。
    const refreshToken = randomBytes(48).toString('base64url');
    // 刷新令牌有效期 30 天；实际数据库保存 expiresAt，校验时会再次检查。
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        // 只保存哈希，即使数据库泄露也不能直接拿到可用的刷新令牌。
        tokenHash: this.hashToken(refreshToken),
        userId: user.id,
        expiresAt,
      },
    });

    return {
      user: { id: user.id, email: user.email, name: user.name },
      accessToken,
      refreshToken,
      expiresIn: 900,
    };
  }

  /** 对刷新令牌做 SHA-256 哈希，避免明文落库。 */
  private hashToken(token: string) {
    // 同一个原文每次得到相同摘要，便于查询；SHA-256 输出固定长度十六进制字符串。
    return createHash('sha256').update(token).digest('hex');
  }
}
