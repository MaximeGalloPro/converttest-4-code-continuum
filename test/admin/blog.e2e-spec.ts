import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/AppBundle/Controller/Admin/BlogController.php

describe('Admin\\BlogController (e2e)', () => {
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

  // GET /admin/post/ — list posts for current admin user
  describe('GET /admin/post/', () => {
    it('should return 200 with list of posts for authenticated admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('posts')
      expect(Array.isArray(response.body.posts)).toBe(true)
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/')
        .expect(401)
    })

    it('should return 403 when authenticated but not admin', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/')
        .set('Authorization', 'Bearer user-token')
        .expect(403)
    })
  })

  // GET /admin/post/new — render new post form
  describe('GET /admin/post/new', () => {
    it('should return 200 with new post form for authenticated admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('form')
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/new')
        .expect(401)
    })
  })

  // POST /admin/post/new — create a new post
  describe('POST /admin/post/new', () => {
    it('should create a post and return 201 with created post data', async () => {
      const newPost = {
        title: 'My New Post',
        summary: 'A short summary of the post',
        content: 'This is the full content of the post.',
        publishedAt: new Date().toISOString(),
        tags: [],
      }

      const response = await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .send(newPost)
        .expect(201)

      expect(response.body).toHaveProperty('id')
      expect(response.body).toHaveProperty('title', newPost.title)
      expect(response.body).toHaveProperty('slug')
    })

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .send({})
        .expect(400)

      expect(response.body).toHaveProperty('errors')
    })

    it('should return 400 when more than 4 tags are provided', async () => {
      const newPost = {
        title: 'Post with too many tags',
        summary: 'Summary',
        content: 'Content of sufficient length.',
        publishedAt: new Date().toISOString(),
        tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5'],
      }

      await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .send(newPost)
        .expect(400)
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/new')
        .send({ title: 'Test' })
        .expect(401)
    })
  })

  // GET /admin/post/{id} — view a specific post
  describe('GET /admin/post/:id', () => {
    it('should return 200 with post details for existing post', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/1')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('id', 1)
      expect(response.body).toHaveProperty('title')
      expect(response.body).toHaveProperty('content')
    })

    it('should return 404 for non-existent post', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/99999')
        .set('Authorization', 'Bearer admin-token')
        .expect(404)
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/1')
        .expect(401)
    })
  })

  // GET /admin/post/{id}/edit — render edit form for a post
  describe('GET /admin/post/:id/edit', () => {
    it('should return 200 with post edit form for existing post', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/1/edit')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('post')
      expect(response.body).toHaveProperty('form')
    })

    it('should return 404 for non-existent post', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/99999/edit')
        .set('Authorization', 'Bearer admin-token')
        .expect(404)
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/1/edit')
        .expect(401)
    })
  })

  // POST /admin/post/{id}/edit — update an existing post
  describe('POST /admin/post/:id/edit', () => {
    it('should update post and return 200 with updated post', async () => {
      const updatedPost = {
        title: 'Updated Post Title',
        summary: 'Updated summary',
        content: 'Updated content of sufficient length.',
        publishedAt: new Date().toISOString(),
        tags: [],
      }

      const response = await request(app.getHttpServer())
        .post('/admin/post/1/edit')
        .set('Authorization', 'Bearer admin-token')
        .send(updatedPost)
        .expect(200)

      expect(response.body).toHaveProperty('id', 1)
      expect(response.body).toHaveProperty('title', updatedPost.title)
    })

    it('should return 400 when required fields are missing', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/edit')
        .set('Authorization', 'Bearer admin-token')
        .send({})
        .expect(400)
    })

    it('should return 404 for non-existent post', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/99999/edit')
        .set('Authorization', 'Bearer admin-token')
        .send({ title: 'X', summary: 'Y', content: 'Z long enough', publishedAt: new Date().toISOString() })
        .expect(404)
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/edit')
        .send({})
        .expect(401)
    })
  })

  // POST /admin/post/{id}/delete — delete a post (CSRF token required)
  describe('POST /admin/post/:id/delete', () => {
    it('should delete post and return 200 when valid CSRF token provided', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/delete')
        .set('Authorization', 'Bearer admin-token')
        .send({ _token: 'valid-csrf-token' })
        .expect(200)
    })

    it('should return 403 when CSRF token is invalid or missing', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/delete')
        .set('Authorization', 'Bearer admin-token')
        .send({})
        .expect(403)
    })

    it('should return 404 when post does not exist', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/99999/delete')
        .set('Authorization', 'Bearer admin-token')
        .send({ _token: 'valid-csrf-token' })
        .expect(404)
    })

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/delete')
        .send({ _token: 'valid-csrf-token' })
        .expect(401)
    })
  })
})
