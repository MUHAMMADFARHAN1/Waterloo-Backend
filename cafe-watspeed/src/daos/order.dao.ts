import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderEntity } from '../entities/order.entity';
import { OrderItemEntity } from '../entities/order-item.entity';

/**
 * Data access object for order persistence.
 * Uses TypeORM repository for PostgreSQL access.
 */
@Injectable()
export class OrderDao {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepo: Repository<OrderEntity>,
    @InjectRepository(OrderItemEntity)
    private readonly itemRepo: Repository<OrderItemEntity>,
  ) {}

  private normalizeItems(items: OrderItemEntity[]): void {
    items.forEach((i) => (i.price = Number(i.price)));
  }

  /**
   * Finds a single order by its ID, with items loaded.
   * @param id - The order ID.
   * @returns The matching order with items, or `undefined` if not found.
   */
  async find(id: number): Promise<OrderEntity | undefined> {
    const order = await this.orderRepo.findOne({ where: { id }, relations: ['items'] });
    if (!order) return undefined;
    this.normalizeItems(order.items);
    return order;
  }

  /**
   * Returns all stored orders with their items.
   * @returns An array of all orders with items.
   */
  async findAll(): Promise<OrderEntity[]> {
    const orders = await this.orderRepo.find({ relations: ['items'] });
    orders.forEach((o) => this.normalizeItems(o.items));
    return orders;
  }

  /**
   * Saves an order. Creates a new entry when `id` is 0, otherwise updates an existing one.
   * @param id - The order ID. Use 0 to create a new order.
   * @param data - The order data including items.
   * @returns The saved order entity with items.
   */
  async save(
    id: number,
    data: {
      pickupTime: string;
      status: string;
      items: Partial<OrderItemEntity>[];
      shopId?: number | null;
    },
  ): Promise<OrderEntity> {
    if (id === 0) {
      const order = this.orderRepo.create({
        pickupTime: data.pickupTime,
        status: data.status,
        shopId: data.shopId ?? null,
      });
      const savedOrder = await this.orderRepo.save(order);

      const items = data.items.map((item) =>
        this.itemRepo.create({
          orderId: savedOrder.id,
          type: item.type,
          size: item.size,
          price: item.price,
        }),
      );
      await this.itemRepo.save(items);

      savedOrder.items = items;
      this.normalizeItems(savedOrder.items);
      return savedOrder;
    }

    await this.orderRepo.update(id, { pickupTime: data.pickupTime, status: data.status });
    await this.itemRepo.delete({ orderId: id });

    const items = data.items.map((item) =>
      this.itemRepo.create({
        orderId: id,
        type: item.type,
        size: item.size,
        price: item.price,
      }),
    );
    await this.itemRepo.save(items);

    const updatedOrder = await this.orderRepo.findOneByOrFail({ id });
    updatedOrder.items = items;
    this.normalizeItems(updatedOrder.items);
    return updatedOrder;
  }

  /**
   * Returns all orders (including cancelled) whose created_at falls within [startDate, endDate],
   * inclusive. Each order is returned with all its items and shop relation eagerly loaded.
   * When productType or productSize are supplied, only orders that contain at least one item
   * matching the filter are returned — the caller is responsible for further item-level filtering.
   * @param startDate - Start of the date range (inclusive)
   * @param endDate - End of the date range (inclusive; pass end-of-day to cover the full day)
   * @param shopId - Restrict to orders placed at this shop
   * @param productType - Restrict to orders that contain at least one item of this type
   * @param productSize - Restrict to orders that contain at least one item of this size
   */
  async findByDateRange(
    startDate: Date,
    endDate: Date,
    shopId?: number,
    productType?: string,
    productSize?: string,
  ): Promise<OrderEntity[]> {
    const qb = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'item')
      .leftJoinAndSelect('order.shop', 'shop')
      .where('order.createdAt >= :startDate', { startDate })
      .andWhere('order.createdAt <= :endDate', { endDate });

    if (shopId !== undefined) {
      qb.andWhere('order.shopId = :shopId', { shopId });
    }
    if (productType !== undefined) {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = order.id AND oi.type = :productType)',
        { productType },
      );
    }
    if (productSize !== undefined) {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = order.id AND oi.size = :productSize)',
        { productSize },
      );
    }

    const orders = await qb.getMany();
    orders.forEach((o) => this.normalizeItems(o.items));
    return orders;
  }

  /**
   * Deletes an order by its ID.
   * @param id - The order ID to delete.
   */
  async delete(id: number): Promise<void> {
    await this.itemRepo.delete({ orderId: id });
    await this.orderRepo.delete(id);
  }
}
