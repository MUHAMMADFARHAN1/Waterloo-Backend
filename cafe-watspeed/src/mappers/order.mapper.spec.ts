import { OrderMapper } from './order.mapper';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';
import { CreateOrderRequestDto } from '../messages/requests/create-order.request.dto';
import { OrderStatus } from '../domain/enum/order-status.enum';
import { OrderEntity } from '../entities/order.entity';
import { OrderItemEntity } from '../entities/order-item.entity';

describe('OrderMapper', () => {
  it('should map DTO with single item to domain object', () => {
    const dto: CreateOrderRequestDto = {
      shopId: 1,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM }],
      pickupTime: '10:30',
    };

    const order = OrderMapper.toDomain(dto, [3]);

    expect(order.id).toBe(0);
    expect(order.shopId).toBe(1);
    expect(order.items.length).toBe(1);
    expect(order.items[0].price).toBe(3);
    expect(order.pickupTime).toBe('10:30');
    expect(order.status).toBe(OrderStatus.ORDERED);
  });

  it('should map DTO with multiple items to domain object', () => {
    const dto: CreateOrderRequestDto = {
      shopId: 2,
      items: [
        { type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM },
        { type: CoffeeType.ESPRESSO, size: CoffeeSize.LARGE },
        { type: CoffeeType.AMERICANO, size: CoffeeSize.SMALL },
      ],
      pickupTime: '10:30',
    };

    const order = OrderMapper.toDomain(dto, [3, 5, 3]);

    expect(order.id).toBe(0);
    expect(order.shopId).toBe(2);
    expect(order.items.length).toBe(3);
    expect(order.items[0].price).toBe(3);
    expect(order.items[1].price).toBe(5);
    expect(order.items[2].price).toBe(3);
    expect(order.pickupTime).toBe('10:30');
    expect(order.status).toBe(OrderStatus.ORDERED);
  });

  it('should map domain to response DTO', () => {
    const dto: CreateOrderRequestDto = {
      shopId: 1,
      items: [{ type: CoffeeType.ESPRESSO, size: CoffeeSize.SMALL }],
      pickupTime: '11:00',
    };

    const order = OrderMapper.toDomain(dto, [3], 1);
    const response = OrderMapper.toResponse(order);

    expect(response.id).toBe(1);
    expect(response.items[0]).toEqual({
      type: CoffeeType.ESPRESSO,
      size: CoffeeSize.SMALL,
      price: 3,
    });
    expect(response.pickupTime).toBe('11:00');
    expect(response.status).toBe(OrderStatus.ORDERED);
  });

  it('should map domain to entity data and back without data loss', () => {
    const dto: CreateOrderRequestDto = {
      shopId: 3,
      items: [
        { type: CoffeeType.AMERICANO, size: CoffeeSize.LARGE },
        { type: CoffeeType.REGULAR, size: CoffeeSize.SMALL },
      ],
      pickupTime: '12:00',
    };

    const order = OrderMapper.toDomain(dto, [5, 2], 2);

    const entityData = OrderMapper.toEntity(order);
    expect(entityData.shopId).toBe(3);
    expect(entityData.items.length).toBe(2);
    expect(entityData.items[0].price).toBe(5);
    expect(entityData.items[1].price).toBe(2);

    // Simulate what the DAO returns after saving: a full OrderEntity
    const savedEntity = {
      id: 2,
      shopId: 3,
      pickupTime: entityData.pickupTime,
      status: entityData.status,
      items: entityData.items.map((item, idx) => ({
        id: idx + 1,
        orderId: 2,
        ...item,
      })),
    } as OrderEntity;

    const mappedBack = OrderMapper.fromEntity(savedEntity);

    expect(mappedBack.id).toBe(2);
    expect(mappedBack.shopId).toBe(3);
    expect(mappedBack.items.length).toBe(2);
    expect(mappedBack.items[0].price).toBe(5);
    expect(mappedBack.items[1].price).toBe(2);
    expect(mappedBack.pickupTime).toBe('12:00');
  });

  it('should carry null shopId through the full round-trip for legacy orders', () => {
    const savedEntity = {
      id: 5,
      shopId: null,
      pickupTime: '09:00',
      status: 'ORDERED',
      items: [{ id: 1, orderId: 5, type: CoffeeType.REGULAR, size: CoffeeSize.SMALL, price: 2 }],
    } as OrderEntity;

    const order = OrderMapper.fromEntity(savedEntity);

    expect(order.shopId).toBeNull();

    const entityData = OrderMapper.toEntity(order);
    expect(entityData.shopId).toBeNull();
  });
});
