import { plainToInstance } from 'class-transformer';
import { ModifyOrderRequestDto } from './modify-order.request';
import { CoffeeItemDto } from './coffee-item.dto';

describe('ModifyOrderRequest', () => {
  it('should be defined', () => {
    expect(new ModifyOrderRequestDto()).toBeDefined();
  });

  it('should transform plain items into CoffeeItemDto instances', () => {
    const plain = {
      items: [{ type: 'Regular', size: 'Medium' }],
      pickupTime: '10:30',
    };

    const dto = plainToInstance(ModifyOrderRequestDto, plain);

    expect(dto.items[0]).toBeInstanceOf(CoffeeItemDto);
    expect(dto.pickupTime).toBe('10:30');
  });
});
