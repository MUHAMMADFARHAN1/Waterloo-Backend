import { MenuItem } from './menu-item';
import { Coffee } from './coffee';
import { CoffeeType } from './enum/coffee-type.enum';
import { CoffeeSize } from './enum/coffee-size.enum';

describe('MenuItem Domain', () => {
  it('should be defined', () => {
    const coffee = new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3);
    expect(new MenuItem(1, coffee, 3)).toBeDefined();
  });
});
