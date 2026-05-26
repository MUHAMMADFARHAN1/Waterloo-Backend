import { validate } from 'class-validator';
import { DECORATORS } from '@nestjs/swagger/dist/constants';
import { CoffeeItemDto } from './coffee-item.dto';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';

// Note: branch coverage for coffee-item.dto.ts does not currently reach 100% — TypeScript compiles
// @ApiProperty({ enum }) into __decorate() helpers that Istanbul counts as uncovered branches.
describe('CoffeeItemDto', () => {
  it('should be defined', () => {
    expect(new CoffeeItemDto()).toBeDefined();
  });

  it('should pass validation with valid data', async () => {
    const dto = new CoffeeItemDto();
    dto.type = CoffeeType.AMERICANO;
    dto.size = CoffeeSize.LARGE;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if required fields are missing', async () => {
    const dto = new CoffeeItemDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if type is invalid', async () => {
    const dto = new CoffeeItemDto();

    dto.size = CoffeeSize.MEDIUM;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    (dto as any).type = '';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if size is invalid', async () => {
    const dto = new CoffeeItemDto();

    dto.type = CoffeeType.REGULAR;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    (dto as any).size = '';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
