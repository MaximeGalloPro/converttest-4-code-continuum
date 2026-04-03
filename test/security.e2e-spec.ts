import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module.js'

// Source: /input/src/AppBundle/Controller/SecurityController.php

describe('SecurityController (e2e)', () => {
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

  // GET /login — render login form
  describe('GET /login', () => {
    it('should return 200 with login form data', async () => {
      const response = await request(app.getHttpServer())
        .get('/login')
        .expect(200)

      expect(response.body).toHaveProperty('lastUsername')
      expect(response.body).toHaveProperty('error')
    })

    it('should return empty lastUsername and null error on fresh visit', async () => {
      const response = await request(app.getHttpServer())
        .get('/login')
        .expect(200)

      expect(response.body.lastUsername).toBe('')
      expect(response.body.error).toBeNull()
    })

    it('should return lastUsername from session when previously attempted login', async () => {
      // Simulate a failed login attempt by having session with last username
      const response = await request(app.getHttpServer())
        .get('/login')
        .set('Cookie', 'PHPSESSID=session-with-last-username')
        .expect(200)

      expect(response.body).toHaveProperty('lastUsername')
      // lastUsername should reflect the previously attempted username
      expect(typeof response.body.lastUsername).toBe('string')
    })

    it('should return error message when authentication failed', async () => {
      const response = await request(app.getHttpServer())
        .get('/login')
        .set('Cookie', 'PHPSESSID=session-with-auth-error')
        .expect(200)

      expect(response.body).toHaveProperty('error')
      expect(response.body.error).not.toBeNull()
      expect(response.body.error).toHaveProperty('message')
    })
  })

  // GET /logout — logout (handled by security firewall, redirects)
  describe('GET /logout', () => {
    it('should return 302 redirect when authenticated', async () => {
      await request(app.getHttpServer())
        .get('/logout')
        .set('Authorization', 'Bearer user-token')
        .expect(302)
    })

    it('should redirect to login page or homepage after logout', async () => {
      const response = await request(app.getHttpServer())
        .get('/logout')
        .set('Authorization', 'Bearer user-token')
        .expect(302)

      expect(response.headers['location']).toBeDefined()
      const location = response.headers['location'] as string
      expect(location === '/login' || location === '/' || location === '/blog/').toBe(true)
    })

    it('should return 302 even when not authenticated (security firewall handles it)', async () => {
      await request(app.getHttpServer())
        .get('/logout')
        .expect(302)
    })
  })
})
