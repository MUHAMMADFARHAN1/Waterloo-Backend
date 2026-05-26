import { validate } from 'class-validator';
import { CoffeeItemDto } from './coffee-item.dto';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';

describe('CoffeeItemDto validation', () => {
  it('should pass with valid type and size', async () => {
    const dto = new CoffeeItemDto();
    dto.type = CoffeeType.REGULAR;
    dto.size = CoffeeSize.SMALL;
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail with invalid type', async () => {
    const dto = new CoffeeItemDto();
    // @ts-expect-error
    dto.type = 'INVALID';
    dto.size = CoffeeSize.SMALL;
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('type');
  });

  it('should fail with invalid size', async () => {
    const dto = new CoffeeItemDto();
    dto.type = CoffeeType.REGULAR;
    // @ts-expect-error
    dto.size = 'INVALID';
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property === 'type' || errors[0].property === 'size').toBe(true);
  });
});
