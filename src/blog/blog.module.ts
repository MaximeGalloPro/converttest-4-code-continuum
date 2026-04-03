import { Module } from '@nestjs/common'
import { BlogController } from './blog.controller.js'
import { BlogService } from './blog.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [BlogController],
  providers: [BlogService, AuthGuard],
})
export class BlogModule {}
