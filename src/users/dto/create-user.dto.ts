import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'userName', description: 'Name of user' })
  @IsString()
  @MinLength(3, { message: 'Name is too short' })
  userName: string;

  @ApiProperty({ example: 'user@gmail.com', description: 'Email of user' })
  @IsEmail({}, { message: 'Invalid email' })
  email: string;

  @ApiProperty({ example: 'awda1231', description: 'Password of user' })
  @IsString()
  @MinLength(6, { message: 'Password is too short' })
  password: string;
}
