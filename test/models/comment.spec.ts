import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { Comment } from '../../src/models/comment.js'

// Source: /input/src/AppBundle/Entity/Comment.php

describe('Comment entity', () => {
  // Helper to build a valid Comment
  function buildValidComment(): Comment {
    const comment = new Comment()
    comment.content = 'This is a perfectly valid comment.'
    comment.publishedAt = new Date()
    return comment
  }

  // validation: content:NotBlank
  describe('content - NotBlank', () => {
    it('should fail validation when content is empty string', async () => {
      const comment = buildValidComment()
      comment.content = ''

      const errors = await validate(comment)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBeGreaterThan(0)
      expect(
        contentErrors.some((e) => Object.keys(e.constraints ?? {}).includes('isNotEmpty')),
      ).toBe(true)
    })

    it('should fail validation when content is only whitespace', async () => {
      const comment = buildValidComment()
      comment.content = '   '

      const errors = await validate(comment)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when content is non-empty', async () => {
      const comment = buildValidComment()
      comment.content = 'A valid comment content.'

      const errors = await validate(comment)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBe(0)
    })
  })

  // validation: content:Length(min=5, max=10000)
  describe('content - Length(min=5, max=10000)', () => {
    it('should fail validation when content is shorter than 5 characters', async () => {
      const comment = buildValidComment()
      comment.content = 'Hi'

      const errors = await validate(comment)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBeGreaterThan(0)
      expect(
        contentErrors.some((e) => Object.keys(e.constraints ?? {}).includes('minLength')),
      ).toBe(true)
    })

    it('should pass validation when content is exactly 5 characters', async () => {
      const comment = buildValidComment()
      comment.content = 'Hello'

      const errors = await validate(comment)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBe(0)
    })

    it('should fail validation when content exceeds 10000 characters', async () => {
      const comment = buildValidComment()
      comment.content = 'a'.repeat(10001)

      const errors = await validate(comment)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBeGreaterThan(0)
      expect(
        contentErrors.some((e) => Object.keys(e.constraints ?? {}).includes('maxLength')),
      ).toBe(true)
    })

    it('should pass validation when content is exactly 10000 characters', async () => {
      const comment = buildValidComment()
      comment.content = 'a'.repeat(10000)

      const errors = await validate(comment)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBe(0)
    })
  })

  // validation: publishedAt:DateTime
  describe('publishedAt - DateTime', () => {
    it('should fail validation when publishedAt is not a valid date', async () => {
      const comment = buildValidComment()
      ;(comment as unknown as Record<string, unknown>).publishedAt = 'not-a-date'

      const errors = await validate(comment)
      const dateErrors = errors.filter((e) => e.property === 'publishedAt')

      expect(dateErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when publishedAt is a valid Date object', async () => {
      const comment = buildValidComment()
      comment.publishedAt = new Date('2024-01-15T12:00:00Z')

      const errors = await validate(comment)
      const dateErrors = errors.filter((e) => e.property === 'publishedAt')

      expect(dateErrors.length).toBe(0)
    })
  })

  // validation: isLegitComment:IsTrue (no '@' character allowed — spam detection)
  describe('isLegitComment - IsTrue (spam detection, no @ allowed)', () => {
    it('should fail validation when content contains @ character (spam)', async () => {
      const comment = buildValidComment()
      comment.content = 'Buy cheap stuff at spam@example.com now!'

      const errors = await validate(comment)
      const spamErrors = errors.filter((e) => e.property === 'isLegitComment')

      expect(spamErrors.length).toBeGreaterThan(0)
      expect(
        spamErrors.some((e) => Object.keys(e.constraints ?? {}).includes('isTrue')),
      ).toBe(true)
    })

    it('should pass validation when content does not contain @ character', async () => {
      const comment = buildValidComment()
      comment.content = 'This is a clean comment without any spam.'

      const errors = await validate(comment)
      const spamErrors = errors.filter((e) => e.property === 'isLegitComment')

      expect(spamErrors.length).toBe(0)
    })

    it('isLegitComment getter should return false when content has @', () => {
      const comment = buildValidComment()
      comment.content = 'Contact me at test@example.com'

      expect(comment.isLegitComment).toBe(false)
    })

    it('isLegitComment getter should return true when content has no @', () => {
      const comment = buildValidComment()
      comment.content = 'A clean comment without any email address'

      expect(comment.isLegitComment).toBe(true)
    })
  })

  // Association: Post (ManyToOne, not nullable)
  describe('post association - ManyToOne (required)', () => {
    it('should fail validation when post is not set', async () => {
      const comment = buildValidComment()
      // post not set

      const errors = await validate(comment)
      const postErrors = errors.filter((e) => e.property === 'post')

      expect(postErrors.length).toBeGreaterThan(0)
    })
  })

  // Association: User (ManyToOne, not nullable)
  describe('author association - ManyToOne (required)', () => {
    it('should fail validation when author is not set', async () => {
      const comment = buildValidComment()
      // author not set

      const errors = await validate(comment)
      const authorErrors = errors.filter((e) => e.property === 'author')

      expect(authorErrors.length).toBeGreaterThan(0)
    })
  })
})
