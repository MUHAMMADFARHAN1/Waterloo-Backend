import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';

/**
 * DTO representing a single coffee item in an order.
 */
export class CoffeeItemDto {
  @ApiProperty({
    enum: CoffeeType,
    example: CoffeeType.REGULAR,
    description: 'Type of coffee',
  })
  @IsEnum(CoffeeType)
  type: CoffeeType;

  @ApiProperty({
    enum: CoffeeSize,
    example: CoffeeSize.MEDIUM,
    description: 'Size of the coffee',
  })
  @IsEnum(CoffeeSize)
  size: CoffeeSize;
}
