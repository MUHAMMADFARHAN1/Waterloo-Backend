import { Coffee } from '@domain/coffee';
import { OrderStatus } from '@domain/enum/order-status.enum';

/**
 * Represents a customer order in the Café WatSPEED system.
 *
 * An order consists of one or more coffee items, a scheduled pickup time,
 * an id of the shop to pick up the order and a status indicating its
 * progress (e.g., ordered, preparing, ready).
 */
export class Order {
  id: number;
  items: Coffee[];
  pickupTime: string;
  status: OrderStatus;
  shopId: number | null;

  constructor(
    id: number,
    items: Coffee[],
    pickupTime: string,
    status: OrderStatus,
    shopId: number | null = null,
  ) {
    this.id = id;
    this.items = items;
    this.pickupTime = pickupTime;
    this.status = status;
    this.shopId = shopId;
  }
}
