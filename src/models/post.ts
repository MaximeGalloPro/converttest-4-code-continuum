import { IsNotEmpty, IsDate, MinLength, ArrayMaxSize, IsDefined, Matches } from 'class-validator'
import { User } from './user.js'
import { Tag } from './tag.js'

export class Post {
  id?: number

  slug?: string

  @IsNotEmpty()
  @Matches(/\S/, { message: 'title must not be blank or whitespace only' })
  title!: string

  @IsNotEmpty()
  summary!: string

  @IsNotEmpty()
  @MinLength(10)
  content!: string

  @IsDefined()
  @IsDate()
  publishedAt!: Date

  @IsDefined()
  author!: User

  /**
   * OneToMany → Comment (cascade orphanRemoval)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  comments: any[] = []

  /**
   * ManyToMany → Tag (cascade persist)
   */
  @ArrayMaxSize(4)
  tags: Tag[] = []
}
