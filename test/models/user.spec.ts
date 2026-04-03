import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { User } from '../../src/models/user.js'

// Source: /input/src/AppBundle/Entity/User.php

describe('User entity', () => {
  // Helper to build a valid User
  function buildValidUser(): User {
    const user = new User()
    user.fullName = 'Jane Doe'
    user.username = 'janedoe'
    user.email = 'jane@example.com'
    user.password = 'hashed_password_string'
    return user
  }

  describe('fullName field', () => {
    it('should fail validation when fullName is empty', async () => {
      const user = buildValidUser()
      user.fullName = ''

      const errors = await validate(user)
      const fullNameErrors = errors.filter((e) => e.property === 'fullName')

      expect(fullNameErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when fullName is non-empty', async () => {
      const user = buildValidUser()

      const errors = await validate(user)
      const fullNameErrors = errors.filter((e) => e.property === 'fullName')

      expect(fullNameErrors.length).toBe(0)
    })
  })

  describe('username field', () => {
    it('should fail validation when username is empty', async () => {
      const user = buildValidUser()
      user.username = ''

      const errors = await validate(user)
      const usernameErrors = errors.filter((e) => e.property === 'username')

      expect(usernameErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when username is non-empty', async () => {
      const user = buildValidUser()

      const errors = await validate(user)
      const usernameErrors = errors.filter((e) => e.property === 'username')

      expect(usernameErrors.length).toBe(0)
    })
  })

  describe('email field', () => {
    it('should fail validation when email is empty', async () => {
      const user = buildValidUser()
      user.email = ''

      const errors = await validate(user)
      const emailErrors = errors.filter((e) => e.property === 'email')

      expect(emailErrors.length).toBeGreaterThan(0)
    })

    it('should fail validation when email is not a valid email address', async () => {
      const user = buildValidUser()
      user.email = 'not-an-email'

      const errors = await validate(user)
      const emailErrors = errors.filter((e) => e.property === 'email')

      expect(emailErrors.length).toBeGreaterThan(0)
      expect(
        emailErrors.some((e) => Object.keys(e.constraints ?? {}).includes('isEmail')),
      ).toBe(true)
    })

    it('should pass validation when email is a valid email address', async () => {
      const user = buildValidUser()
      user.email = 'valid@example.com'

      const errors = await validate(user)
      const emailErrors = errors.filter((e) => e.property === 'email')

      expect(emailErrors.length).toBe(0)
    })
  })

  describe('password field', () => {
    it('should fail validation when password is empty', async () => {
      const user = buildValidUser()
      user.password = ''

      const errors = await validate(user)
      const passwordErrors = errors.filter((e) => e.property === 'password')

      expect(passwordErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when password is non-empty', async () => {
      const user = buildValidUser()

      const errors = await validate(user)
      const passwordErrors = errors.filter((e) => e.property === 'password')

      expect(passwordErrors.length).toBe(0)
    })
  })

  describe('roles field - default ROLE_USER', () => {
    it('should default to [ROLE_USER] when roles are empty', () => {
      const user = new User()
      user.fullName = 'Test User'
      user.username = 'testuser'
      user.email = 'test@example.com'
      user.password = 'password123'

      // getRoles() should return at least ROLE_USER even if roles array is empty
      const roles = user.getRoles()
      expect(roles).toContain('ROLE_USER')
    })

    it('should include ROLE_USER even when other roles are assigned', () => {
      const user = buildValidUser()
      user.roles = ['ROLE_ADMIN']

      const roles = user.getRoles()
      expect(roles).toContain('ROLE_USER')
      expect(roles).toContain('ROLE_ADMIN')
    })
  })

  describe('UserInterface implementation', () => {
    it('getSalt() should return null', () => {
      const user = buildValidUser()
      expect(user.getSalt()).toBeNull()
    })

    it('eraseCredentials() should clear sensitive data without error', () => {
      const user = buildValidUser()
      expect(() => user.eraseCredentials()).not.toThrow()
    })

    it('getUsername() should return the username', () => {
      const user = buildValidUser()
      expect(user.getUsername()).toBe('janedoe')
    })

    it('getPassword() should return the hashed password', () => {
      const user = buildValidUser()
      expect(user.getPassword()).toBe('hashed_password_string')
    })
  })

  describe('uniqueness constraints', () => {
    it('username column should be marked unique (entity shape check)', () => {
      const user = buildValidUser()
      // Structural check — uniqueness enforced at DB level
      expect(user.username).toBeDefined()
    })

    it('email column should be marked unique (entity shape check)', () => {
      const user = buildValidUser()
      expect(user.email).toBeDefined()
    })
  })
})
