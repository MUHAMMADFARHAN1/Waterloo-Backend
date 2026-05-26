import { ApiProperty } from '@nestjs/swagger';

/**
 * API response structure for menu items.
 */
export class MenuResponseDto {
  @ApiProperty({
    description: 'List of available menu items',
    example: [{ type: 'Regular', size: 'Medium', price: 3 }],
  })
  items: {
    type: string;
    size: string;
    price: number;
  }[];
}
