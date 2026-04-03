import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

/** Number of posts displayed per page */
const POSTS_PER_PAGE = 1

@Injectable()
export class BlogService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns paginated posts for the given page.
   * Throws NotFoundException if page < 1 or page > totalPages.
   */
  async findLatest(page: number) {
    if (page < 1) {
      throw new NotFoundException(`Page ${page} not found`)
    }

    const total = await this.prisma.post.count()
    // Always at least 1 page (even with 0 posts)
    const totalPages = Math.max(1, Math.ceil(total / POSTS_PER_PAGE))

    if (page > totalPages) {
      throw new NotFoundException(`Page ${page} not found`)
    }

    const posts = await this.prisma.post.findMany({
      skip: (page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
      orderBy: { publishedAt: 'desc' },
      include: { author: true },
    })

    return {
      posts,
      pagination: { currentPage: page, totalPages },
    }
  }

  /**
   * Returns all recent posts for the RSS feed (max 20).
   */
  async findAllForRss() {
    return this.prisma.post.findMany({
      orderBy: { publishedAt: 'desc' },
      take: 20,
      include: { author: true },
    })
  }

  /**
   * Finds a single post by slug, including its comments.
   * Throws NotFoundException if not found.
   */
  async findBySlug(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: {
        author: true,
        comments: {
          include: { author: true },
          orderBy: { publishedAt: 'asc' },
        },
      },
    })

    if (!post) {
      throw new NotFoundException(`Post "${slug}" not found`)
    }

    return post
  }

  /**
   * Creates a new comment on a post.
   * Throws NotFoundException if post does not exist.
   * Throws BadRequestException if content is detected as spam (contains @).
   */
  async createComment(postSlug: string, content: string, authorId: number) {
    // Spam detection first (fail-fast, avoids unnecessary DB lookup)
    if (content.includes('@')) {
      throw new BadRequestException('Comment detected as spam')
    }

    const post = await this.prisma.post.findUnique({
      where: { slug: postSlug },
    })

    if (!post) {
      throw new NotFoundException(`Post "${postSlug}" not found`)
    }

    return this.prisma.comment.create({
      data: {
        content,
        postId: post.id,
        authorId,
      },
    })
  }
}
