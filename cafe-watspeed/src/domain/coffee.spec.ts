import { CoffeeSize } from './enum/coffee-size.enum';
import { CoffeeType } from './enum/coffee-type.enum';

describe('Coffee Domain', () => {
  it('should define CoffeeType', () => {
    expect(CoffeeType).toBeDefined();
  });

  it('should define CoffeeSize', () => {
    expect(CoffeeSize).toBeDefined();
  });
});
