import { Module } from '@nestjs/common'
import { APP_PIPE } from '@nestjs/core'
import { ValidationPipe, BadRequestException } from '@nestjs/common'
import { HealthModule } from './health/health.module.js'
import { SecurityModule } from './security/security.module.js'
import { PrismaModule } from './prisma/prisma.module.js'
import { AdminBlogModule } from './admin/blog/blog.module.js'
import { BlogModule } from './blog/blog.module.js'

@Module({
  imports: [HealthModule, SecurityModule, PrismaModule, AdminBlogModule, BlogModule],
  providers: [
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          whitelist: true,
          transform: true,
          exceptionFactory: (errors) => {
            const messages = errors.flatMap((err) =>
              Object.values(err.constraints ?? {})
            )
            return new BadRequestException({ errors: messages })
          },
        }),
    },
  ],
})
export class AppModule {}
