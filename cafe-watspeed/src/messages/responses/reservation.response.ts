import { ApiProperty } from '@nestjs/swagger';

/**
 * API response structure for a reservation.
 */
export class ReservationResponseDto {
  @ApiProperty({
    description: 'Reservation ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Shop ID',
    example: 1,
  })
  shopId: number;

  @ApiProperty({
    description: 'Table ID',
    example: 2,
  })
  tableId: number;

  @ApiProperty({
    description: 'Customer name',
    example: 'John Doe',
  })
  customerName: string;

  @ApiProperty({
    description: 'Reservation time',
    example: '2026-03-28T18:00:00.000Z',
  })
  reservationTime: string;

  @ApiProperty({
    description: 'Reservation status',
    example: 'CONFIRMED',
  })
  status: string;
}
