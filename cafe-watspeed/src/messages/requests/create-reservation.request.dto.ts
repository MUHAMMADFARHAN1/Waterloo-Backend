import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for reserving a whole table.
 */
export class CreateReservationRequestDto {
  @ApiProperty({
    description: 'Shop ID where the table is located',
    example: 1,
  })
  @IsNumber()
  shopId: number;

  @ApiProperty({
    description: 'Table ID to reserve',
    example: 2,
  })
  @IsNumber()
  tableId: number;

  @ApiProperty({
    description: 'Name of the customer making the reservation',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @ApiProperty({
    description: 'Reservation date and time',
    example: new Date().toISOString(),
  })
  @IsString()
  @IsNotEmpty()
  reservationTime: string;
}
