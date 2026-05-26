import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateOrderRequestDto } from './create-order.request.dto';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';

describe('CreateOrderRequestDto', () => {
  it('should be defined', () => {
    expect(new CreateOrderRequestDto()).toBeDefined();
  });

  it('should pass validation with single item', async () => {
    const dto = plainToInstance(CreateOrderRequestDto, {
      shopId: 1,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM }],
      pickupTime: '10:30',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with multiple items', async () => {
    const dto = plainToInstance(CreateOrderRequestDto, {
      shopId: 1,
      items: [
        { type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM },
        { type: CoffeeType.ESPRESSO, size: CoffeeSize.LARGE },
        { type: CoffeeType.AMERICANO, size: CoffeeSize.SMALL },
      ],
      pickupTime: '10:30',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if shopId is missing', async () => {
    const dto = plainToInstance(CreateOrderRequestDto, {
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM }],
      pickupTime: '10:30',
    });

    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'shopId')).toBe(true);
  });

  it('should fail if shopId is less than 1', async () => {
    const dto = plainToInstance(CreateOrderRequestDto, {
      shopId: 0,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM }],
      pickupTime: '10:30',
    });

    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'shopId')).toBe(true);
  });

  it('should fail if items array is empty', async () => {
    const dto = plainToInstance(CreateOrderRequestDto, {
      shopId: 1,
      items: [],
      pickupTime: '10:30',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('items');
  });

  it('should fail if items array exceeds 10 items', async () => {
    const items = Array(11).fill({ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM });
    const dto = plainToInstance(CreateOrderRequestDto, {
      shopId: 1,
      items,
      pickupTime: '10:30',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('items');
  });

  it('should fail if pickupTime is missing', async () => {
    const dto = plainToInstance(CreateOrderRequestDto, {
      shopId: 1,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM }],
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if item has invalid coffee type', async () => {
    const dto = plainToInstance(CreateOrderRequestDto, {
      shopId: 1,
      items: [{ type: 'INVALID', size: CoffeeSize.MEDIUM }],
      pickupTime: '10:30',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
