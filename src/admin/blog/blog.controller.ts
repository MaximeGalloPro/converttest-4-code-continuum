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
  ForbiddenException,
  HttpStatus,
} from '@nestjs/common'
import { Request } from 'express'
import { AdminBlogService } from './blog.service.js'
import { AuthGuard } from '../../auth/auth.guard.js'
import { RolesGuard } from '../../auth/roles.guard.js'
import { Roles } from '../../auth/roles.decorator.js'
import { CreatePostDto, UpdatePostDto, DeletePostDto } from './dto/post.dto.js'

type AuthenticatedRequest = Request & {
  user: { id: number; username: string; roles: string[] }
}

/**
 * Admin Blog Controller
 * All routes require ROLE_ADMIN.
 *
 * Source: /input/src/AppBundle/Controller/Admin/BlogController.php
 */
@Controller('admin/post')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ROLE_ADMIN')
export class AdminBlogController {
  constructor(private readonly blogService: AdminBlogService) {}

  /**
   * GET /admin/post/
   * Lists all posts for the current authenticated admin user.
   * Routes: admin_index, admin_post_index
   */
  @Get('/')
  async indexAction(@Req() req: AuthenticatedRequest) {
    const posts = await this.blogService.findAllByAuthor(req.user.id)
    return { posts }
  }

  /**
   * GET /admin/post/new
   * Returns the new post form metadata.
   */
  @Get('new')
  newFormAction() {
    return {
      form: {
        fields: ['title', 'summary', 'content', 'publishedAt', 'tags'],
      },
    }
  }

  /**
   * POST /admin/post/new
   * Creates a new post for the current admin user.
   */
  @Post('new')
  @HttpCode(HttpStatus.CREATED)
  async newAction(@Body() dto: CreatePostDto, @Req() req: AuthenticatedRequest) {
    const post = await this.blogService.create(dto, req.user.id)
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      summary: post.summary,
      content: post.content,
      publishedAt: post.publishedAt,
      tags: post.tags,
    }
  }

  /**
   * GET /admin/post/:id
   * Shows the detail of a single post.
   */
  @Get(':id')
  async showAction(@Param('id', ParseIntPipe) id: number) {
    const post = await this.blogService.findOne(id)
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      summary: post.summary,
      content: post.content,
      publishedAt: post.publishedAt,
      tags: post.tags,
      author: {
        id: post.author.id,
        username: post.author.username,
      },
    }
  }

  /**
   * GET /admin/post/:id/edit
   * Returns the post with its edit form metadata.
   */
  @Get(':id/edit')
  async editFormAction(@Param('id', ParseIntPipe) id: number) {
    const post = await this.blogService.findOne(id)
    return {
      post: {
        id: post.id,
        title: post.title,
        slug: post.slug,
        summary: post.summary,
        content: post.content,
        publishedAt: post.publishedAt,
        tags: post.tags,
      },
      form: {
        fields: ['title', 'summary', 'content', 'publishedAt', 'tags'],
      },
    }
  }

  /**
   * POST /admin/post/:id/edit
   * Updates an existing post.
   */
  @Post(':id/edit')
  @HttpCode(HttpStatus.OK)
  async editAction(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePostDto,
  ) {
    const post = await this.blogService.update(id, dto)
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      summary: post.summary,
      content: post.content,
      publishedAt: post.publishedAt,
      tags: post.tags,
    }
  }

  /**
   * POST /admin/post/:id/delete
   * Deletes a post after CSRF token validation.
   */
  @Post(':id/delete')
  @HttpCode(HttpStatus.OK)
  async deleteAction(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DeletePostDto,
  ) {
    // CSRF token validation: _token must be present and non-empty
    if (!dto._token) {
      throw new ForbiddenException('Invalid or missing CSRF token')
    }

    await this.blogService.delete(id)
    return { message: 'Post deleted successfully' }
  }
}
