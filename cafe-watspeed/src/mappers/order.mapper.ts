import { Coffee } from '../domain/coffee';
import { Order } from '../domain/order';
import { OrderStatus } from '../domain/enum/order-status.enum';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';
import { CreateOrderRequestDto } from '../messages/requests/create-order.request.dto';
import { OrderResponseDto } from '../messages/responses/order.response';
import { OrderEntity } from '../entities/order.entity';
import { OrderItemEntity } from '../entities/order-item.entity';

/**
 * Mapper for converting between order request, domain, entity, and response representations.
 */
export class OrderMapper {
  /**
   * Converts a create-order request DTO into an {@link Order} domain object.
   * @param dto - The incoming create-order request.
   * @param prices - The server-resolved prices for each coffee item (looked up from the menu).
   * @param id - The order ID (defaults to 0 for new orders).
   * @returns A new {@link Order} domain object with ORDERED status.
   */
  static toDomain(dto: CreateOrderRequestDto, prices: number[], id = 0): Order {
    const coffees = dto.items.map((item, idx) => new Coffee(item.type, item.size, prices[idx]));

    return new Order(id, coffees, dto.pickupTime, OrderStatus.ORDERED, dto.shopId);
  }

  /**
   * Converts an {@link Order} domain object into a response DTO.
   * @param order - The order domain object.
   * @returns An {@link OrderResponseDto} for the client.
   */
  static toResponse(order: Order): OrderResponseDto {
    return {
      id: order.id,
      items: order.items.map((item) => ({
        type: item.type,
        size: item.size,
        price: item.price,
      })),
      pickupTime: order.pickupTime,
      status: order.status,
    };
  }

  /**
   * Converts an {@link Order} domain object into data for DAO persistence.
   * @param order - The order domain object.
   * @returns Data suitable for the DAO save method.
   */
  static toEntity(order: Order): {
    pickupTime: string;
    status: string;
    items: Partial<OrderItemEntity>[];
    shopId: number | null;
  } {
    return {
      pickupTime: order.pickupTime,
      status: order.status,
      items: order.items.map((coffee) => ({
        type: coffee.type,
        size: coffee.size,
        price: coffee.price,
      })),
      shopId: order.shopId,
    };
  }

  /**
   * Reconstructs an {@link Order} domain object from a persistence entity.
   * @param entity - The order entity from the DAO (with items relation loaded).
   * @returns A hydrated {@link Order} domain object.
   */
  static fromEntity(entity: OrderEntity): Order {
    const coffees = entity.items.map(
      (item) => new Coffee(item.type as CoffeeType, item.size as CoffeeSize, item.price),
    );

    return new Order(
      entity.id,
      coffees,
      entity.pickupTime,
      entity.status as OrderStatus,
      entity.shopId,
    );
  }
}
