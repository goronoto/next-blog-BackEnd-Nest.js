import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePostDto {
  @ApiProperty({ example: 'Title', description: 'Post Title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'blablabla', description: 'Content of Post' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ example: 'Tag', description: 'Post Tag' })
  @IsOptional()
  @IsArray()
  tags?: string[];
}
