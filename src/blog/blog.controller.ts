import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  Header,
  Res,
} from '@nestjs/common'
import { Response, Request } from 'express'
import { BlogService } from './blog.service.js'
import { AuthGuard } from '../auth/auth.guard.js'
import { CreateCommentDto } from './dto/comment.dto.js'

type AuthenticatedRequest = Request & {
  user: { id: number; username: string; roles: string[] }
}

/**
 * Public Blog Controller
 *
 * Source: /input/src/AppBundle/Controller/BlogController.php
 */
@Controller('blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  /**
   * GET /blog/
   * Returns the first page of posts with pagination metadata.
   */
  @Get('/')
  async indexAction() {
    return this.blogService.findLatest(1)
  }

  /**
   * GET /blog/rss.xml
   * Returns the RSS feed of latest posts.
   */
  @Get('rss.xml')
  @Header('Content-Type', 'application/rss+xml; charset=utf-8')
  async rssAction(@Res() res: Response) {
    const posts = await this.blogService.findAllForRss()

    const items = posts
      .map(
        (post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>https://example.com/blog/posts/${post.slug}</link>
      <description>${escapeXml(post.summary)}</description>
      <pubDate>${post.publishedAt.toUTCString()}</pubDate>
      <guid>https://example.com/blog/posts/${post.slug}</guid>
    </item>`,
      )
      .join('')

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Blog RSS Feed</title>
    <link>https://example.com/blog/</link>
    <description>Latest posts from the blog</description>
    ${items}
  </channel>
</rss>`

    res.header('Content-Type', 'application/rss+xml; charset=utf-8').send(xml)
  }

  /**
   * GET /blog/page/:page
   * Returns a paginated page of posts. Returns 404 for page 0 or out-of-range.
   */
  @Get('page/:page')
  async pageAction(@Param('page', ParseIntPipe) page: number) {
    return this.blogService.findLatest(page)
  }

  /**
   * GET /blog/posts/:slug
   * Returns the detail of a single post identified by its slug.
   */
  @Get('posts/:slug')
  async postShowAction(@Param('slug') slug: string) {
    const post = await this.blogService.findBySlug(slug)
    return { post }
  }

  /**
   * POST /blog/comment/:postSlug/new
   * Submits a new comment on a post. Requires authentication.
   */
  @Post('comment/:postSlug/new')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async commentNewAction(
    @Param('postSlug') postSlug: string,
    @Body() dto: CreateCommentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const comment = await this.blogService.createComment(
      postSlug,
      dto.content,
      req.user.id,
    )

    return {
      id: comment.id,
      content: comment.content,
      publishedAt: comment.publishedAt,
    }
  }
}

/**
 * Escapes special XML characters to prevent injection.
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
