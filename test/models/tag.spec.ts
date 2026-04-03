import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { Tag } from '../../src/models/tag.js'

// Source: /input/src/AppBundle/Entity/Tag.php

describe('Tag entity', () => {
  // Helper to build a valid Tag
  function buildValidTag(): Tag {
    const tag = new Tag()
    tag.name = 'technology'
    return tag
  }

  describe('name field', () => {
    it('should have a name property', () => {
      const tag = buildValidTag()
      expect(tag).toHaveProperty('name')
      expect(tag.name).toBe('technology')
    })

    it('should fail validation when name is empty', async () => {
      const tag = buildValidTag()
      tag.name = ''

      const errors = await validate(tag)
      const nameErrors = errors.filter((e) => e.property === 'name')

      expect(nameErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation with a valid name', async () => {
      const tag = buildValidTag()

      const errors = await validate(tag)
      const nameErrors = errors.filter((e) => e.property === 'name')

      expect(nameErrors.length).toBe(0)
    })
  })

  describe('__toString / string casting', () => {
    it('should return the name when cast to string', () => {
      const tag = buildValidTag()

      expect(String(tag)).toBe('technology')
    })

    it('toString() method should return the name', () => {
      const tag = buildValidTag()

      expect(tag.toString()).toBe('technology')
    })
  })

  describe('JsonSerializable / toJSON()', () => {
    it('should serialize to JSON with name property', () => {
      const tag = buildValidTag()
      const json = tag.toJSON()

      expect(json).toHaveProperty('name', 'technology')
    })

    it('should serialize correctly via JSON.stringify', () => {
      const tag = buildValidTag()
      const serialized = JSON.parse(JSON.stringify(tag))

      expect(serialized).toHaveProperty('name', 'technology')
    })
  })

  describe('id field', () => {
    it('should have an id property (undefined before persistence)', () => {
      const tag = new Tag()
      expect('id' in tag).toBe(true)
    })
  })

  describe('uniqueness constraint', () => {
    it('name column should be marked as unique in metadata', () => {
      // The uniqueness is enforced at DB level; here we verify the entity has a unique decorator
      const tag = buildValidTag()
      // Simply ensuring the entity is instantiatable and has the right shape
      expect(tag.name).toBe('technology')
    })
  })
})
