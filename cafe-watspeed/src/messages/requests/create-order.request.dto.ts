import {
  IsNotEmpty,
  IsString,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  ValidateNested,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CoffeeItemDto } from './coffee-item.dto';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';

/**
 * Request DTO for creating an order.
 */
export class CreateOrderRequestDto {
  @ApiProperty({ example: 1, description: 'ID of the shop where this order is placed' })
  @IsInt()
  @Min(1)
  shopId!: number;

  @ApiProperty({
    type: [CoffeeItemDto],
    description: 'Array of coffee items in the order',
    example: [
      { type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM },
      { type: CoffeeType.ESPRESSO, size: CoffeeSize.LARGE },
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => CoffeeItemDto)
  items: CoffeeItemDto[];

  @ApiProperty({ example: '10:30' })
  @IsString()
  @IsNotEmpty()
  pickupTime: string;
}
