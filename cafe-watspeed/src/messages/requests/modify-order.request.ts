import {
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CoffeeItemDto } from './coffee-item.dto';

/**
 * Request DTO for modifying an order.
 * Can update items array and/or pickup time.
 */
export class ModifyOrderRequestDto {
  @ApiPropertyOptional({
    description: 'Replace entire items array',
    type: [CoffeeItemDto],
    example: [
      { type: 'Espresso', size: 'Large' },
      { type: 'Americano', size: 'Medium' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => CoffeeItemDto)
  items?: CoffeeItemDto[];

  @ApiPropertyOptional({
    description: 'Update pickup time',
    example: '11:15',
  })
  @IsOptional()
  @IsString()
  pickupTime?: string;
}
