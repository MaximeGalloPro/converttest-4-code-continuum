import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { Post } from '../../src/models/post.js'
import { Tag } from '../../src/models/tag.js'

// Source: /input/src/AppBundle/Entity/Post.php

describe('Post entity', () => {
  // Helper to build a valid Post
  function buildValidPost(): Post {
    const post = new Post()
    post.title = 'A Valid Post Title'
    post.summary = 'A short but valid summary for the post.'
    post.content = 'This is the full content of the post, long enough to be valid.'
    post.publishedAt = new Date()
    post.tags = []
    return post
  }

  // validation: title:NotBlank
  describe('title - NotBlank', () => {
    it('should fail validation when title is empty string', async () => {
      const post = buildValidPost()
      post.title = ''

      const errors = await validate(post)
      const titleErrors = errors.filter((e) => e.property === 'title')

      expect(titleErrors.length).toBeGreaterThan(0)
      expect(
        titleErrors.some((e) => Object.keys(e.constraints ?? {}).includes('isNotEmpty')),
      ).toBe(true)
    })

    it('should fail validation when title is only whitespace', async () => {
      const post = buildValidPost()
      post.title = '   '

      const errors = await validate(post)
      const titleErrors = errors.filter((e) => e.property === 'title')

      expect(titleErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when title is a non-empty string', async () => {
      const post = buildValidPost()
      post.title = 'My Awesome Post'

      const errors = await validate(post)
      const titleErrors = errors.filter((e) => e.property === 'title')

      expect(titleErrors.length).toBe(0)
    })
  })

  // validation: summary:NotBlank
  describe('summary - NotBlank', () => {
    it('should fail validation when summary is empty string', async () => {
      const post = buildValidPost()
      post.summary = ''

      const errors = await validate(post)
      const summaryErrors = errors.filter((e) => e.property === 'summary')

      expect(summaryErrors.length).toBeGreaterThan(0)
      expect(
        summaryErrors.some((e) => Object.keys(e.constraints ?? {}).includes('isNotEmpty')),
      ).toBe(true)
    })

    it('should pass validation when summary is non-empty', async () => {
      const post = buildValidPost()
      post.summary = 'A valid summary'

      const errors = await validate(post)
      const summaryErrors = errors.filter((e) => e.property === 'summary')

      expect(summaryErrors.length).toBe(0)
    })
  })

  // validation: content:NotBlank
  describe('content - NotBlank', () => {
    it('should fail validation when content is empty string', async () => {
      const post = buildValidPost()
      post.content = ''

      const errors = await validate(post)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBeGreaterThan(0)
      expect(
        contentErrors.some((e) => Object.keys(e.constraints ?? {}).includes('isNotEmpty')),
      ).toBe(true)
    })

    it('should pass validation when content is non-empty and long enough', async () => {
      const post = buildValidPost()
      post.content = 'This content is long enough to be valid.'

      const errors = await validate(post)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBe(0)
    })
  })

  // validation: content:Length(min=10)
  describe('content - Length(min=10)', () => {
    it('should fail validation when content is shorter than 10 characters', async () => {
      const post = buildValidPost()
      post.content = 'Short'

      const errors = await validate(post)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBeGreaterThan(0)
      expect(
        contentErrors.some((e) => Object.keys(e.constraints ?? {}).includes('minLength')),
      ).toBe(true)
    })

    it('should pass validation when content is exactly 10 characters', async () => {
      const post = buildValidPost()
      post.content = '1234567890'

      const errors = await validate(post)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBe(0)
    })

    it('should pass validation when content is more than 10 characters', async () => {
      const post = buildValidPost()
      post.content = 'This is a sufficiently long content for the post.'

      const errors = await validate(post)
      const contentErrors = errors.filter((e) => e.property === 'content')

      expect(contentErrors.length).toBe(0)
    })
  })

  // validation: publishedAt:DateTime
  describe('publishedAt - DateTime', () => {
    it('should fail validation when publishedAt is not a valid date', async () => {
      const post = buildValidPost()
      ;(post as unknown as Record<string, unknown>).publishedAt = 'not-a-date'

      const errors = await validate(post)
      const dateErrors = errors.filter((e) => e.property === 'publishedAt')

      expect(dateErrors.length).toBeGreaterThan(0)
    })

    it('should fail validation when publishedAt is null', async () => {
      const post = buildValidPost()
      ;(post as unknown as Record<string, unknown>).publishedAt = null

      const errors = await validate(post)
      const dateErrors = errors.filter((e) => e.property === 'publishedAt')

      expect(dateErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when publishedAt is a valid Date', async () => {
      const post = buildValidPost()
      post.publishedAt = new Date('2024-06-15T10:30:00Z')

      const errors = await validate(post)
      const dateErrors = errors.filter((e) => e.property === 'publishedAt')

      expect(dateErrors.length).toBe(0)
    })
  })

  // validation: tags:Count(max=4)
  describe('tags - Count(max=4)', () => {
    it('should pass validation when 0 tags are assigned', async () => {
      const post = buildValidPost()
      post.tags = []

      const errors = await validate(post)
      const tagsErrors = errors.filter((e) => e.property === 'tags')

      expect(tagsErrors.length).toBe(0)
    })

    it('should pass validation when exactly 4 tags are assigned', async () => {
      const post = buildValidPost()
      post.tags = [new Tag(), new Tag(), new Tag(), new Tag()]

      const errors = await validate(post)
      const tagsErrors = errors.filter((e) => e.property === 'tags')

      expect(tagsErrors.length).toBe(0)
    })

    it('should fail validation when more than 4 tags are assigned', async () => {
      const post = buildValidPost()
      post.tags = [new Tag(), new Tag(), new Tag(), new Tag(), new Tag()]

      const errors = await validate(post)
      const tagsErrors = errors.filter((e) => e.property === 'tags')

      expect(tagsErrors.length).toBeGreaterThan(0)
      expect(
        tagsErrors.some((e) => Object.keys(e.constraints ?? {}).includes('arrayMaxSize')),
      ).toBe(true)
    })
  })

  // Association: author (ManyToOne → User, not nullable)
  describe('author association - ManyToOne User (required)', () => {
    it('should fail validation when author is not set', async () => {
      const post = buildValidPost()
      // author not set

      const errors = await validate(post)
      const authorErrors = errors.filter((e) => e.property === 'author')

      expect(authorErrors.length).toBeGreaterThan(0)
    })
  })

  // slug auto-generation
  describe('slug field', () => {
    it('should have a slug property', () => {
      const post = buildValidPost()
      expect(post).toHaveProperty('slug')
    })
  })
})
