import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module.js'

// Source: /input/src/AppBundle/Controller/BlogController.php

describe('BlogController (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  // GET /blog/ — paginated post listing (HTML)
  describe('GET /blog/', () => {
    it('should return 200 with list of posts', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/')
        .expect(200)

      expect(response.body).toHaveProperty('posts')
      expect(Array.isArray(response.body.posts)).toBe(true)
    })

    it('should return paginated results with pagination metadata', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/')
        .expect(200)

      expect(response.body).toHaveProperty('pagination')
      expect(response.body.pagination).toHaveProperty('currentPage', 1)
      expect(response.body.pagination).toHaveProperty('totalPages')
    })
  })

  // GET /blog/rss.xml — RSS feed
  describe('GET /blog/rss.xml', () => {
    it('should return 200 with RSS XML content type', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/rss.xml')
        .expect(200)

      expect(response.headers['content-type']).toMatch(/application\/rss\+xml|text\/xml/)
    })

    it('should return valid RSS feed with post entries', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/rss.xml')
        .expect(200)

      expect(response.text).toContain('<rss')
      expect(response.text).toContain('<channel>')
      expect(response.text).toContain('<item>')
    })
  })

  // GET /blog/page/{page} — paginated blog listing
  describe('GET /blog/page/:page', () => {
    it('should return 200 with posts for page 2', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/page/2')
        .expect(200)

      expect(response.body).toHaveProperty('posts')
      expect(response.body).toHaveProperty('pagination')
      expect(response.body.pagination).toHaveProperty('currentPage', 2)
    })

    it('should return 404 for page 0 or negative page', async () => {
      await request(app.getHttpServer())
        .get('/blog/page/0')
        .expect(404)
    })

    it('should return 404 for out-of-range page', async () => {
      await request(app.getHttpServer())
        .get('/blog/page/99999')
        .expect(404)
    })
  })

  // GET /blog/posts/{slug} — single post display
  describe('GET /blog/posts/:slug', () => {
    it('should return 200 with post data for valid slug', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/posts/my-first-post')
        .expect(200)

      expect(response.body).toHaveProperty('post')
      expect(response.body.post).toHaveProperty('slug', 'my-first-post')
      expect(response.body.post).toHaveProperty('title')
      expect(response.body.post).toHaveProperty('content')
      expect(response.body.post).toHaveProperty('comments')
    })

    it('should return 404 for non-existent slug', async () => {
      await request(app.getHttpServer())
        .get('/blog/posts/this-post-does-not-exist-xyz')
        .expect(404)
    })
  })

  // POST /blog/comment/{postSlug}/new — submit a comment (authenticated)
  describe('POST /blog/comment/:postSlug/new', () => {
    it('should create comment and return 201 for authenticated user', async () => {
      const newComment = {
        content: 'This is a valid comment with enough characters.',
      }

      const response = await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send(newComment)
        .expect(201)

      expect(response.body).toHaveProperty('id')
      expect(response.body).toHaveProperty('content', newComment.content)
    })

    it('should return 400 when comment content is too short (< 5 chars)', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'Hi' })
        .expect(400)
    })

    it('should return 400 when comment content is too long (> 10000 chars)', async () => {
      const tooLong = 'a'.repeat(10001)

      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: tooLong })
        .expect(400)
    })

    it('should return 400 when comment is detected as spam (contains @)', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'Buy cheap products at spam@example.com now!' })
        .expect(400)
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .send({ content: 'This is a valid comment.' })
        .expect(401)
    })

    it('should return 404 when post slug does not exist', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/non-existent-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'This is a valid comment.' })
        .expect(404)
    })
  })
})
