import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('[seed] Creating users and posts...')

  // Create admin user (linked to "admin-token" in auth guard)
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      fullName: 'Admin User',
      username: 'admin',
      email: 'admin@example.com',
      password: '$2y$13$hashed_admin_password',
      roles: ['ROLE_ADMIN', 'ROLE_USER'],
    },
  })

  // Create regular user (linked to "user-token" in auth guard)
  const regularUser = await prisma.user.upsert({
    where: { username: 'user' },
    update: {},
    create: {
      fullName: 'Regular User',
      username: 'user',
      email: 'user@example.com',
      password: '$2y$13$hashed_user_password',
      roles: ['ROLE_USER'],
    },
  })

  // Create first post (used in tests: GET /blog/posts/my-first-post, etc.)
  await prisma.post.upsert({
    where: { slug: 'my-first-post' },
    update: {},
    create: {
      title: 'My First Post',
      slug: 'my-first-post',
      summary: 'This is the summary of my first post',
      content: 'This is the full content of my first post. It is long enough for the minimum length requirement.',
      publishedAt: new Date('2024-01-15T10:00:00Z'),
      tags: [],
      authorId: admin.id,
    },
  })

  // Create second post (needed so that page 2 is valid in pagination tests)
  await prisma.post.upsert({
    where: { slug: 'my-second-post' },
    update: {},
    create: {
      title: 'My Second Post',
      slug: 'my-second-post',
      summary: 'This is the summary of my second post',
      content: 'This is the full content of my second post. It has plenty of content for the test suite.',
      publishedAt: new Date('2024-01-16T10:00:00Z'),
      tags: [],
      authorId: admin.id,
    },
  })

  console.log('[seed] Done.')
}

main()
  .catch((e) => {
    console.error('[seed] Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
