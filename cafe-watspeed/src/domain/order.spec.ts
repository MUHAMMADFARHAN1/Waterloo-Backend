import { Order } from './order';
import { Coffee } from './coffee';
import { CoffeeType } from './enum/coffee-type.enum';
import { CoffeeSize } from './enum/coffee-size.enum';
import { OrderStatus } from './enum/order-status.enum';

describe('Order Domain', () => {
  it('should be defined', () => {
    const coffee = new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3);
    expect(new Order(1, [coffee], '10:30', OrderStatus.ORDERED, 1)).toBeDefined();
  });
});
