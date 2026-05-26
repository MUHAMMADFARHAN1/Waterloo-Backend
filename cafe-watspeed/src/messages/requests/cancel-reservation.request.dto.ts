import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for cancelling a table reservation.
 */
export class CancelReservationRequestDto {
  @ApiProperty({
    description: 'Reason for cancelling the reservation',
    example: 'Change of plans',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
