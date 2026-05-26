import { Coffee } from '@domain/coffee';

/**
 * Represents a single entry on the Café WatSPEED menu.
 *
 * A menu item defines a specific coffee offering along with its price.
 * It acts as a catalog entry that customers can order from.
 */
export class MenuItem {
  id: number;
  coffee: Coffee;
  price: number;

  constructor(id: number, coffee: Coffee, price: number) {
    this.id = id;
    this.coffee = coffee;
    this.price = price;
  }
}
