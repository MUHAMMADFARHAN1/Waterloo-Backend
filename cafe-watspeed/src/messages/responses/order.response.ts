import { ApiProperty } from '@nestjs/swagger';

/**
 * API response structure for an order.
 */
export class OrderResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the order',
    example: 1,
  })
  id!: number;

  @ApiProperty({
    description: 'List of items in the order',
    example: [{ type: 'Regular', size: 'Medium', price: 3 }],
  })
  items!: {
    type: string;
    size: string;
    price: number;
  }[];

  @ApiProperty({
    description: 'Scheduled pickup time (HH:mm)',
    example: '10:30',
  })
  pickupTime!: string;

  @ApiProperty({
    description: 'Current status of the order',
    example: 'ORDERED',
  })
  status!: string;
}
