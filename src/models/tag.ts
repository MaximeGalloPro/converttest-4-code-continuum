import { IsNotEmpty } from 'class-validator'

export class Tag {
  id?: number

  @IsNotEmpty()
  name!: string

  /**
   * Returns the name when cast to string (__toString equivalent).
   */
  toString(): string {
    return this.name
  }

  /**
   * JSON serialization (JsonSerializable equivalent).
   * Called automatically by JSON.stringify().
   */
  toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      name: this.name,
    }
  }
}
