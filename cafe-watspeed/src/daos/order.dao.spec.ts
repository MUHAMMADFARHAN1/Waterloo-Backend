import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderDao } from './order.dao';
import { OrderEntity } from '../entities/order.entity';
import { OrderItemEntity } from '../entities/order-item.entity';
import { OrderStatus } from '../domain/enum/order-status.enum';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';

describe('OrderDao', () => {
  let dao: OrderDao;
  let orderRepo: jest.Mocked<Repository<OrderEntity>>;
  let itemRepo: jest.Mocked<Repository<OrderItemEntity>>;

  beforeEach(async () => {
    const mockOrderRepo = {
      findOne: jest.fn(),
      findOneByOrFail: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const mockItemRepo = {
      create: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderDao,
        { provide: getRepositoryToken(OrderEntity), useValue: mockOrderRepo },
        { provide: getRepositoryToken(OrderItemEntity), useValue: mockItemRepo },
      ],
    }).compile();

    dao = module.get<OrderDao>(OrderDao);
    orderRepo = module.get(getRepositoryToken(OrderEntity));
    itemRepo = module.get(getRepositoryToken(OrderItemEntity));
  });

  it('should be defined', () => {
    expect(dao).toBeDefined();
  });

  it('should return empty array when no orders exist', async () => {
    orderRepo.find.mockResolvedValue([]);

    const result = await dao.findAll();

    expect(result).toEqual([]);
  });

  it('should save a new order (id = 0)', async () => {
    const orderEntity = { id: 1, pickupTime: '10:30', status: OrderStatus.ORDERED };
    const itemEntity = {
      id: 1,
      orderId: 1,
      type: CoffeeType.REGULAR,
      size: CoffeeSize.MEDIUM,
      price: 3,
    };

    orderRepo.create.mockReturnValue(orderEntity as OrderEntity);
    orderRepo.save.mockResolvedValue(orderEntity as OrderEntity);
    itemRepo.create.mockReturnValue(itemEntity as OrderItemEntity);
    itemRepo.save.mockResolvedValue([itemEntity] as any);

    const saved = await dao.save(0, {
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM, price: 3 }],
    });

    expect(saved.id).toBe(1);
    expect(orderRepo.create).toHaveBeenCalled();
  });

  it('should find order by id', async () => {
    const orderEntity = {
      id: 1,
      pickupTime: '10:30',
      status: 'ORDERED',
      items: [{ id: 1, orderId: 1, type: 'REGULAR', size: 'MEDIUM', price: 3 }],
    };

    orderRepo.findOne.mockResolvedValue(orderEntity as OrderEntity);

    const result = await dao.find(1);

    expect(result).toBeDefined();
    expect(result!.id).toBe(1);
  });

  it('should return undefined when order not found', async () => {
    orderRepo.findOne.mockResolvedValue(null);

    const result = await dao.find(999);

    expect(result).toBeUndefined();
  });

  it('should return undefined if order not found', async () => {
    orderRepo.findOne.mockResolvedValue(undefined);
    const order = await dao.find(999);
    expect(order).toBeUndefined();
  });

  it('should delete order and its items', async () => {
    itemRepo.delete.mockResolvedValue({} as any);
    orderRepo.delete.mockResolvedValue({} as any);

    await dao.delete(1);

    expect(itemRepo.delete).toHaveBeenCalledWith({ orderId: 1 });
    expect(orderRepo.delete).toHaveBeenCalledWith(1);
  });

  const buildQb = (result: any[]) => ({
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue(result),
  });

  it('should find orders within a date range', async () => {
    const orderEntity = {
      id: 1,
      pickupTime: '10:30',
      status: 'ORDERED',
      createdAt: new Date('2025-06-01'),
      items: [{ id: 1, orderId: 1, type: 'Regular', size: 'Medium', price: 3 }],
    };
    const mockQb = buildQb([orderEntity]);
    orderRepo.createQueryBuilder.mockReturnValue(mockQb);

    const result = await dao.findByDateRange(new Date('2025-01-01'), new Date('2025-12-31'));

    expect(orderRepo.createQueryBuilder).toHaveBeenCalledWith('order');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('should return empty array when no orders fall in the date range', async () => {
    const mockQb = buildQb([]);
    orderRepo.createQueryBuilder.mockReturnValue(mockQb);

    const result = await dao.findByDateRange(new Date('2025-01-01'), new Date('2025-01-31'));

    expect(result).toEqual([]);
  });

  it('should include CANCELLED orders in results', async () => {
    const cancelledOrder = {
      id: 99,
      pickupTime: '10:30',
      status: 'CANCELLED',
      createdAt: new Date('2025-06-01'),
      items: [{ id: 1, orderId: 99, type: 'Regular', size: 'Medium', price: 3 }],
    };
    const mockQb = buildQb([cancelledOrder]);
    orderRepo.createQueryBuilder.mockReturnValue(mockQb);

    const result = await dao.findByDateRange(new Date('2025-01-01'), new Date('2025-12-31'));

    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('CANCELLED');
    const statusFilterCalls = mockQb.andWhere.mock.calls.filter((args: any[]) =>
      String(args[0]).includes('status'),
    );
    expect(statusFilterCalls).toHaveLength(0);
  });

  it('should apply shopId filter when provided', async () => {
    const mockQb = buildQb([]);
    orderRepo.createQueryBuilder.mockReturnValue(mockQb);

    await dao.findByDateRange(new Date('2025-01-01'), new Date('2025-12-31'), 1);

    expect(mockQb.andWhere).toHaveBeenCalledWith('order.shopId = :shopId', { shopId: 1 });
  });

  it('should not apply shopId filter when not provided', async () => {
    const mockQb = buildQb([]);
    orderRepo.createQueryBuilder.mockReturnValue(mockQb);

    await dao.findByDateRange(new Date('2025-01-01'), new Date('2025-12-31'));

    const shopIdCalls = mockQb.andWhere.mock.calls.filter((args: any[]) =>
      String(args[0]).includes('shopId'),
    );
    expect(shopIdCalls).toHaveLength(0);
  });

  it('should apply productType filter when provided', async () => {
    const mockQb = buildQb([]);
    orderRepo.createQueryBuilder.mockReturnValue(mockQb);

    await dao.findByDateRange(new Date('2025-01-01'), new Date('2025-12-31'), undefined, 'Espresso');

    expect(mockQb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('oi.type = :productType'),
      { productType: 'Espresso' },
    );
  });

  it('should apply productSize filter when provided', async () => {
    const mockQb = buildQb([]);
    orderRepo.createQueryBuilder.mockReturnValue(mockQb);

    await dao.findByDateRange(new Date('2025-01-01'), new Date('2025-12-31'), undefined, undefined, 'Large');

    expect(mockQb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('oi.size = :productSize'),
      { productSize: 'Large' },
    );
  });

  it('should persist shopId when saving a new order', async () => {
    const orderEntity = { id: 1, pickupTime: '10:30', status: OrderStatus.ORDERED, shopId: 2 };
    const itemEntity = { id: 1, orderId: 1, type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM, price: 3 };

    orderRepo.create.mockReturnValue(orderEntity as any);
    orderRepo.save.mockResolvedValue(orderEntity as any);
    itemRepo.create.mockReturnValue(itemEntity as OrderItemEntity);
    itemRepo.save.mockResolvedValue([itemEntity] as any);

    await dao.save(0, {
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM, price: 3 }],
      shopId: 2,
    });

    expect(orderRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ shopId: 2 }),
    );
  });

  it('should update an existing order when id is non-zero', async () => {
    const updated = { id: 1, pickupTime: '11:00', status: OrderStatus.CANCELLED };
    const itemEntity = {
      id: 1,
      orderId: 1,
      type: CoffeeType.REGULAR,
      size: CoffeeSize.MEDIUM,
      price: 3,
    };

    orderRepo.update.mockResolvedValue({} as any);
    itemRepo.delete.mockResolvedValue({} as any);
    itemRepo.create.mockReturnValue(itemEntity as OrderItemEntity);
    itemRepo.save.mockResolvedValue([itemEntity] as any);
    orderRepo.findOneByOrFail.mockResolvedValue(updated as OrderEntity);

    const result = await dao.save(1, {
      pickupTime: '11:00',
      status: OrderStatus.CANCELLED,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM, price: 3 }],
    });

    expect(result.pickupTime).toBe('11:00');
    expect(orderRepo.update).toHaveBeenCalled();
  });
});
