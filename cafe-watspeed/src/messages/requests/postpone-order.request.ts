import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Request DTO for postponing an order.
 */
export class PostponeOrderRequestDto {
  @ApiProperty({ example: '11:45' })
  @IsString()
  @IsNotEmpty()
  newPickupTime: string;
}
