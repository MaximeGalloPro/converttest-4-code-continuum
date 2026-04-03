import { IsNotEmpty, IsDate, MinLength, MaxLength, IsDefined } from 'class-validator'
import { IsTrue } from '../common/is-true.decorator.js'
import { Post } from './post.js'
import { User } from './user.js'

export class Comment {
  id?: number

  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(10000)
  content!: string

  @IsDefined()
  @IsDate()
  publishedAt!: Date

  /**
   * Anti-spam validation : le contenu ne doit pas contenir le caractère '@'
   * @Assert\IsTrue(message="comment.is_spam")
   */
  @IsTrue()
  get isLegitComment(): boolean {
    return !this.content?.includes('@')
  }

  /**
   * ManyToOne → Post (non nullable)
   */
  @IsDefined()
  post!: Post

  /**
   * ManyToOne → User (non nullable)
   */
  @IsDefined()
  author!: User
}
