import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object (DTO) for user registration and signin
 */
export class UserDto {
  /**
   * User ID (optional)
   *
   * @type {number}
   */
  id?: number;
  /**
   * User's full name
   *
   * @type {string}
   */
  @ApiProperty({
    example: 'Test User',
  })
  @IsString({ message: 'Name must be a string' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  name!: string;

  /**
   * User email address
   *
   * @type {string}
   */
  @ApiProperty({
    example: 'testUser@example.com',
  })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  email!: string;

  /**
   * User password
   *
   * @type {string}
   */
  @ApiProperty({
    example: 'password123',
  })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password!: string;
}
