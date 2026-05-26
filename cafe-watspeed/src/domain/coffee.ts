import { CoffeeType } from '@domain/enum/coffee-type.enum';
import { CoffeeSize } from '@domain/enum/coffee-size.enum';

/**
 * Represents a coffee item in the Café WatSPEED system.
 *
 * A coffee is defined by its type (e.g., espresso, latte),
 * size (e.g., small, medium, large), and calculated price.
 */
export class Coffee {
  type: CoffeeType;
  size: CoffeeSize;
  price: number;

  constructor(type: CoffeeType, size: CoffeeSize, price: number) {
    this.type = type;
    this.size = size;
    this.price = price;
  }
}
