import {
  IsNotEmpty,
  IsString,
  MinLength,
  IsDateString,
  IsArray,
  ArrayMaxSize,
  IsOptional,
} from 'class-validator'
import { Transform } from 'class-transformer'

export class CreatePostDto {
  @IsNotEmpty()
  @IsString()
  title!: string

  @IsNotEmpty()
  @IsString()
  summary!: string

  @IsNotEmpty()
  @IsString()
  @MinLength(10)
  content!: string

  @IsNotEmpty()
  @IsDateString()
  publishedAt!: string

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4)
  @IsString({ each: true })
  tags?: string[]
}

export class UpdatePostDto {
  @IsNotEmpty()
  @IsString()
  title!: string

  @IsNotEmpty()
  @IsString()
  summary!: string

  @IsNotEmpty()
  @IsString()
  @MinLength(10)
  content!: string

  @IsNotEmpty()
  @IsDateString()
  publishedAt!: string

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4)
  @IsString({ each: true })
  tags?: string[]
}

export class DeletePostDto {
  @IsOptional()
  @IsString()
  _token?: string
}
