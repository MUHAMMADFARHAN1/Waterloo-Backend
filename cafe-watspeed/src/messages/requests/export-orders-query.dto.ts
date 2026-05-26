import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';

/**
 * Query parameters for the order export endpoint.
 * Both dates are required and must be valid ISO 8601 calendar dates.
 * The shop, type, and size filters are optional and narrow the result set.
 */
export class ExportOrdersQueryDto {
  /** Start of the date range (inclusive). Format: YYYY-MM-DD. */
  @IsNotEmpty()
  @IsDateString({ strict: true })
  startDate!: string;

  /** End of the date range (inclusive). Format: YYYY-MM-DD. */
  @IsNotEmpty()
  @IsDateString({ strict: true })
  endDate!: string;

  /** When provided, restricts results to orders placed at this shop. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  shopId?: number;

  /** When provided, restricts results to orders containing this coffee type. */
  @IsOptional()
  @IsEnum(CoffeeType)
  productType?: CoffeeType;

  /** When provided, restricts results to orders containing this coffee size. */
  @IsOptional()
  @IsEnum(CoffeeSize)
  productSize?: CoffeeSize;
}
