import { Module } from '@nestjs/common'
import { AdminBlogController } from './blog.controller.js'
import { AdminBlogService } from './blog.service.js'
import { AuthGuard } from '../../auth/auth.guard.js'
import { RolesGuard } from '../../auth/roles.guard.js'

@Module({
  controllers: [AdminBlogController],
  providers: [AdminBlogService, AuthGuard, RolesGuard],
})
export class AdminBlogModule {}
