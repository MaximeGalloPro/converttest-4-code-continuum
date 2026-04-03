import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service.js'
import { slugify } from '../../common/slugify.js'
import { CreatePostDto, UpdatePostDto } from './dto/post.dto.js'

@Injectable()
export class AdminBlogService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns all posts for a given author, ordered by publishedAt DESC.
   */
  async findAllByAuthor(authorId: number) {
    return this.prisma.post.findMany({
      where: { authorId },
      orderBy: { publishedAt: 'desc' },
      include: { author: true },
    })
  }

  /**
   * Finds a single post by ID. Throws 404 if not found.
   */
  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: { author: true },
    })

    if (!post) {
      throw new NotFoundException(`Post #${id} not found`)
    }

    return post
  }

  /**
   * Creates a new post for the given author.
   */
  async create(dto: CreatePostDto, authorId: number) {
    const slug = slugify(dto.title)

    return this.prisma.post.create({
      data: {
        title: dto.title,
        slug,
        summary: dto.summary,
        content: dto.content,
        publishedAt: new Date(dto.publishedAt),
        tags: dto.tags ?? [],
        authorId,
      },
      include: { author: true },
    })
  }

  /**
   * Updates an existing post. Throws 404 if not found.
   */
  async update(id: number, dto: UpdatePostDto) {
    await this.findOne(id)

    const slug = slugify(dto.title)

    return this.prisma.post.update({
      where: { id },
      data: {
        title: dto.title,
        slug,
        summary: dto.summary,
        content: dto.content,
        publishedAt: new Date(dto.publishedAt),
        tags: dto.tags ?? [],
      },
      include: { author: true },
    })
  }

  /**
   * Deletes a post by ID (and its comments). Throws 404 if not found.
   */
  async delete(id: number) {
    await this.findOne(id)

    // Delete related comments first to satisfy FK constraints
    await this.prisma.comment.deleteMany({ where: { postId: id } })

    return this.prisma.post.delete({
      where: { id },
    })
  }
}
