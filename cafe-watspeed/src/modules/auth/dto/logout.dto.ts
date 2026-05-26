import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class LogoutDto {
  @ApiProperty({
    example: 'testUser@example.com',
  })
  @IsEmail()
  email: string;
}
