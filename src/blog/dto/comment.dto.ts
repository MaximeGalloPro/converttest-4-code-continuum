import { IsString, MinLength, MaxLength } from 'class-validator'

export class CreateCommentDto {
  @IsString()
  @MinLength(5, { message: 'Comment must be at least 5 characters long' })
  @MaxLength(10000, { message: 'Comment must not exceed 10000 characters' })
  content!: string
}
