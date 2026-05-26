import { NotFoundException, BadRequestException, StreamableFile } from '@nestjs/common';
import ExcelJS from 'exceljs';
import { OrderDao } from '../daos/order.dao';
import { Order } from '../domain/order';
import { Coffee } from '../domain/coffee';
import { OrderStatus } from '../domain/enum/order-status.enum';
import { OrderEntity } from '../entities/order.entity';
import { OrderResponseDto } from '../messages/responses/order.response';
import { MenuItemDao } from '../daos/menu-item.dao';
import { OrderMapper } from '../mappers/order.mapper';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';
import { CreateOrderRequestDto } from '../messages/requests/create-order.request.dto';
import { OrderService } from './order.service';

jest.mock('exceljs');

// Note: branch coverage for order.service.ts does not currently reach 100% — TypeScript compiles
// @Injectable() into __decorate() helpers that Istanbul counts as uncovered branches.
describe('OrderService', () => {
  let service: OrderService;
  let orderDao: jest.Mocked<OrderDao>;
  let menuDao: jest.Mocked<MenuItemDao>;

  const NOW = new Date();

  const menuItems = [
    { id: 1, type: 'Regular', size: 'Small', price: 2 },
    { id: 2, type: 'Regular', size: 'Medium', price: 3 },
    { id: 3, type: 'Regular', size: 'Large', price: 4 },
    { id: 4, type: 'Espresso', size: 'Small', price: 3 },
    { id: 5, type: 'Espresso', size: 'Medium', price: 4 },
    { id: 6, type: 'Espresso', size: 'Large', price: 5 },
    { id: 7, type: 'Americano', size: 'Small', price: 3 },
    { id: 8, type: 'Americano', size: 'Medium', price: 4 },
    { id: 9, type: 'Americano', size: 'Large', price: 5 },
  ];

  beforeEach(() => {
    orderDao = {
      find: jest.fn(),
      save: jest.fn(),
      findByDateRange: jest.fn(),
    } as unknown as jest.Mocked<OrderDao>;

    menuDao = {
      findAll: jest.fn().mockResolvedValue(menuItems),
    } as unknown as jest.Mocked<MenuItemDao>;

    service = new OrderService(orderDao, menuDao);
  });

  it('should create order using mapping pipeline', async () => {
    const dto: CreateOrderRequestDto = {
      shopId: 1,
      items: [{ type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM }],
      pickupTime: '10:30',
    };

    const domain = { id: 1, pickupTime: '10:30' } as unknown as Order;
    const entity = {
      id: 1,
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      createdAt: NOW,
      shopId: null,
      items: [],
    } as unknown as OrderEntity;
    const response: OrderResponseDto = {
      id: 1,
      items: [],
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
    };

    const toDomainSpy = jest.spyOn(OrderMapper, 'toDomain').mockReturnValue(domain);
    const toEntitySpy = jest
      .spyOn(OrderMapper, 'toEntity')
      .mockReturnValue({ pickupTime: '10:30', status: OrderStatus.ORDERED, items: [], shopId: 1 });
    const fromEntitySpy = jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);
    const toResponseSpy = jest.spyOn(OrderMapper, 'toResponse').mockReturnValue(response);

    const saveSpy = orderDao.save.mockResolvedValue(entity);

    const result = await service.createOrder(dto);

    expect(toDomainSpy).toHaveBeenCalled();
    expect(toEntitySpy).toHaveBeenCalled();
    expect(saveSpy).toHaveBeenCalledWith(0, expect.objectContaining({ shopId: 1 }));
    expect(fromEntitySpy).toHaveBeenCalled();
    expect(toResponseSpy).toHaveBeenCalled();
    expect(result).toBe(response);
  });

  it('should throw if order not found on modify', async () => {
    orderDao.find.mockResolvedValue(undefined);

    await expect(service.modifyOrder(1, {})).rejects.toThrow(NotFoundException);
  });

  it('should throw BadRequestException when menu item not found for given type/size', async () => {
    const dto = {
      items: [{ type: 'Invalid', size: 'Tiny' }],
      pickupTime: '10:30',
    } as unknown as CreateOrderRequestDto;

    await expect(service.createOrder(dto)).rejects.toThrow(BadRequestException);
  });

  it('should throw if order not found on modifyOrderItem', async () => {
    orderDao.find.mockResolvedValue(undefined);

    await expect(
      service.modifyOrderItem(1, 0, { type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should replace entire items array', async () => {
    const entity: OrderEntity = {
      id: 1,
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      createdAt: NOW,
      shopId: null,
      items: [],
    };
    orderDao.find.mockResolvedValue(entity);

    const domain = new Order(
      1,
      [new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3)],
      '10:30',
      OrderStatus.ORDERED,
    );
    const updatedEntity = { ...entity };
    const response: OrderResponseDto = {
      id: 1,
      items: [],
      pickupTime: '11:00',
      status: OrderStatus.ORDERED,
    };

    jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);
    jest.spyOn(OrderMapper, 'toEntity').mockReturnValue(updatedEntity);
    jest.spyOn(OrderMapper, 'toResponse').mockReturnValue(response);
    orderDao.save.mockResolvedValue(updatedEntity as OrderEntity);

    const result = await service.modifyOrder(1, {
      items: [{ type: CoffeeType.ESPRESSO, size: CoffeeSize.LARGE }],
      pickupTime: '11:00',
    });

    expect(result).toBe(response);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(orderDao.save).toHaveBeenCalledWith(1, updatedEntity);
  });

  it('should modify specific item by index', async () => {
    const entity: OrderEntity = {
      id: 1,
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      createdAt: NOW,
      shopId: null,
      items: [],
    };
    orderDao.find.mockResolvedValue(entity);

    const domain = new Order(
      1,
      [
        new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3),
        new Coffee(CoffeeType.ESPRESSO, CoffeeSize.SMALL, 3),
      ],
      '10:30',
      OrderStatus.ORDERED,
    );
    const updatedEntity = { ...entity };
    const response: OrderResponseDto = {
      id: 1,
      items: [],
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
    };

    jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);
    jest.spyOn(OrderMapper, 'toEntity').mockReturnValue(updatedEntity);
    jest.spyOn(OrderMapper, 'toResponse').mockReturnValue(response);
    orderDao.save.mockResolvedValue(updatedEntity as OrderEntity);

    const result = await service.modifyOrderItem(1, 0, {
      type: CoffeeType.AMERICANO,
      size: CoffeeSize.LARGE,
    });

    expect(result).toBe(response);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(orderDao.save).toHaveBeenCalledWith(1, updatedEntity);
  });

  it('should throw BadRequestException for invalid item index', async () => {
    const entity: OrderEntity = {
      id: 1,
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      createdAt: NOW,
      shopId: null,
      items: [],
    };
    orderDao.find.mockResolvedValue(entity);

    const domain = new Order(
      1,
      [new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3)],
      '10:30',
      OrderStatus.ORDERED,
    );

    jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);

    await expect(
      service.modifyOrderItem(1, 5, { type: CoffeeType.ESPRESSO, size: CoffeeSize.LARGE }),
    ).rejects.toThrow(BadRequestException);
  });

  describe('modifyOrder', () => {
    it('should allow modifying pickupTime only', async () => {
      const entity: OrderEntity = {
        id: 1,
        pickupTime: '10:30',
        status: OrderStatus.ORDERED,
        createdAt: NOW,
        items: [],
      };
      const domain = new Order(
        1,
        [new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3)],
        '10:30',
        OrderStatus.ORDERED,
      );
      const response: OrderResponseDto = {
        id: 1,
        items: [],
        pickupTime: '12:00',
        status: OrderStatus.ORDERED,
      };

      orderDao.find.mockResolvedValue(entity);
      jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);
      jest.spyOn(OrderMapper, 'toEntity').mockReturnValue(entity);
      jest.spyOn(OrderMapper, 'toResponse').mockReturnValue(response);
      orderDao.save.mockResolvedValue(entity);

      const result = await service.modifyOrder(1, { pickupTime: '12:00' });

      expect(result).toBe(response);
      expect(domain.pickupTime).toBe('12:00');
    });

    it('should modify order without changing pickupTime', async () => {
      const entity: OrderEntity = {
        id: 1,
        pickupTime: '10:30',
        status: OrderStatus.ORDERED,
        createdAt: NOW,
        items: [],
      };
      const domain = new Order(
        1,
        [new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3)],
        '10:30',
        OrderStatus.ORDERED,
      );
      const response: OrderResponseDto = {
        id: 1,
        items: [],
        pickupTime: '10:30',
        status: OrderStatus.ORDERED,
      };

      orderDao.find.mockResolvedValue(entity);
      jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);
      jest.spyOn(OrderMapper, 'toEntity').mockReturnValue(entity);
      jest.spyOn(OrderMapper, 'toResponse').mockReturnValue(response);
      orderDao.save.mockResolvedValue(entity);

      const result = await service.modifyOrder(1, {
        items: [{ type: CoffeeType.ESPRESSO, size: CoffeeSize.LARGE }],
      });

      expect(result).toBe(response);
      expect(domain.pickupTime).toBe('10:30');
    });
  });

  it('should cancel an order', async () => {
    const entity: OrderEntity = {
      id: 1,
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      createdAt: NOW,
      shopId: null,
      items: [],
    };
    const domain = new Order(
      1,
      [new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3)],
      '10:30',
      OrderStatus.ORDERED,
    );
    const response: OrderResponseDto = {
      id: 1,
      items: [],
      pickupTime: '10:30',
      status: 'CANCELLED',
    };

    orderDao.find.mockResolvedValue(entity);
    jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);
    jest.spyOn(OrderMapper, 'toEntity').mockReturnValue(entity);
    jest.spyOn(OrderMapper, 'toResponse').mockReturnValue(response);
    orderDao.save.mockResolvedValue(entity);

    const result = await service.cancelOrder(1);

    expect(result).toBe(response);
    expect(domain.status).toBe('CANCELLED');
  });

  it('should throw if order not found on cancel', async () => {
    orderDao.find.mockResolvedValue(undefined);

    await expect(service.cancelOrder(1)).rejects.toThrow(NotFoundException);
  });

  it('should postpone an order', async () => {
    const entity: OrderEntity = {
      id: 1,
      pickupTime: '10:30',
      status: OrderStatus.ORDERED,
      createdAt: NOW,
      shopId: null,
      items: [],
    };
    const domain = new Order(
      1,
      [new Coffee(CoffeeType.REGULAR, CoffeeSize.MEDIUM, 3)],
      '10:30',
      OrderStatus.ORDERED,
    );
    const response: OrderResponseDto = {
      id: 1,
      items: [],
      pickupTime: '14:00',
      status: OrderStatus.ORDERED,
    };

    orderDao.find.mockResolvedValue(entity);
    jest.spyOn(OrderMapper, 'fromEntity').mockReturnValue(domain);
    jest.spyOn(OrderMapper, 'toEntity').mockReturnValue(entity);
    jest.spyOn(OrderMapper, 'toResponse').mockReturnValue(response);
    orderDao.save.mockResolvedValue(entity);

    const result = await service.postponeOrder(1, { newPickupTime: '14:00' });

    expect(result).toBe(response);
    expect(domain.pickupTime).toBe('14:00');
  });

  it('should throw if order not found on postpone', async () => {
    orderDao.find.mockResolvedValue(undefined);

    await expect(service.postponeOrder(1, { newPickupTime: '14:00' })).rejects.toThrow(
      NotFoundException,
    );
  });

  describe('generateOrdersExcel', () => {
    const fakeBuffer = Buffer.from('fake-excel');

    const buildMockWorkbook = () => {
      const mockAddRow = jest.fn();
      const mockWriteBuffer = jest.fn().mockResolvedValue(fakeBuffer);
      const mockSheet = { columns: [] as any, addRow: mockAddRow };
      const mockWorkbookInstance = {
        addWorksheet: jest.fn().mockReturnValue(mockSheet),
        xlsx: { writeBuffer: mockWriteBuffer },
      };
      (ExcelJS.Workbook as jest.Mock).mockImplementation(() => mockWorkbookInstance);
      return { mockAddRow, mockWriteBuffer };
    };

    it('should return a StreamableFile with correct content type and disposition', async () => {
      const orders = [
        {
          id: 1,
          pickupTime: '10:30',
          status: OrderStatus.ORDERED,
          createdAt: NOW,
          items: [{ id: 1, orderId: 1, type: 'Regular', size: 'Medium', price: 3 }],
        },
      ];
      orderDao.findByDateRange.mockResolvedValue(orders as any);
      const { mockAddRow } = buildMockWorkbook();

      const result = await service.generateOrdersExcel(
        new Date('2025-01-01'),
        new Date('2025-12-31'),
      );

      expect(result).toBeInstanceOf(StreamableFile);

      const expectedOrderDate = NOW.toISOString().slice(0, 10);
      const expectedOrderTime = NOW.toISOString().slice(11, 16);
      expect(mockAddRow).toHaveBeenCalledWith(
        expect.objectContaining({
          orderDate: expectedOrderDate,
          orderTime: expectedOrderTime,
          orderId: 1,
          shop: 'Unknown',
          pickupTime: '10:30',
          status: OrderStatus.ORDERED,
          coffeeType: 'Regular',
          size: 'Medium',
          itemPrice: 3,
        }),
      );
    });

    it('should pass startDate and endDate to the DAO', async () => {
      orderDao.findByDateRange.mockResolvedValue([]);
      buildMockWorkbook();

      const start = new Date('2025-03-01');
      const end = new Date('2025-03-31');
      await service.generateOrdersExcel(start, end);

      expect(orderDao.findByDateRange).toHaveBeenCalledWith(
        start,
        end,
        undefined,
        undefined,
        undefined,
      );
    });

    it('should produce an empty sheet when no orders exist in the range', async () => {
      orderDao.findByDateRange.mockResolvedValue([]);
      const { mockAddRow, mockWriteBuffer } = buildMockWorkbook();

      await service.generateOrdersExcel(new Date('2025-01-01'), new Date('2025-01-31'));

      expect(mockAddRow).not.toHaveBeenCalled();
      expect(mockWriteBuffer).toHaveBeenCalled();
    });

    it('should forward shopId filter to the DAO', async () => {
      orderDao.findByDateRange.mockResolvedValue([]);
      buildMockWorkbook();

      const start = new Date('2025-03-01');
      const end = new Date('2025-03-31');
      await service.generateOrdersExcel(start, end, 2);

      expect(orderDao.findByDateRange).toHaveBeenCalledWith(start, end, 2, undefined, undefined);
    });

    it('should forward productType and productSize filters to the DAO', async () => {
      orderDao.findByDateRange.mockResolvedValue([]);
      buildMockWorkbook();

      const start = new Date('2025-03-01');
      const end = new Date('2025-03-31');
      await service.generateOrdersExcel(start, end, undefined, 'Espresso', 'Large');

      expect(orderDao.findByDateRange).toHaveBeenCalledWith(
        start,
        end,
        undefined,
        CoffeeType.ESPRESSO,
        CoffeeSize.LARGE,
      );
    });

    it('should use shop name in the Store column when shop is loaded', async () => {
      const orders = [
        {
          id: 2,
          pickupTime: '11:00',
          status: OrderStatus.ORDERED,
          createdAt: NOW,
          shopId: 1,
          shop: { id: 1, name: 'Main Shop' },
          items: [{ id: 1, orderId: 2, type: 'Espresso', size: 'Large', price: 5 }],
        },
      ];
      orderDao.findByDateRange.mockResolvedValue(orders as any);
      const { mockAddRow } = buildMockWorkbook();

      await service.generateOrdersExcel(new Date('2025-01-01'), new Date('2025-12-31'));

      expect(mockAddRow).toHaveBeenCalledWith(expect.objectContaining({ shop: 'Main Shop' }));
    });

    it('should only write items matching productType and productSize filters', async () => {
      const orders = [
        {
          id: 5,
          pickupTime: '11:00',
          status: OrderStatus.ORDERED,
          createdAt: NOW,
          items: [
            { id: 1, orderId: 5, type: 'Regular', size: 'Small', price: 2 },
            { id: 2, orderId: 5, type: 'Espresso', size: 'Large', price: 5 },
            { id: 3, orderId: 5, type: 'Regular', size: 'Medium', price: 3 },
          ],
        },
      ];
      orderDao.findByDateRange.mockResolvedValue(orders as any);
      const { mockAddRow } = buildMockWorkbook();

      await service.generateOrdersExcel(
        new Date('2025-01-01'),
        new Date('2025-12-31'),
        undefined,
        CoffeeType.REGULAR,
        CoffeeSize.SMALL,
      );

      expect(mockAddRow).toHaveBeenCalledTimes(1);
      expect(mockAddRow).toHaveBeenCalledWith(
        expect.objectContaining({ coffeeType: 'Regular', size: 'Small', itemPrice: 2 }),
      );
    });

    it('should write one row per item for a multi-item order', async () => {
      const orders = [
        {
          id: 7,
          pickupTime: '10:00',
          status: OrderStatus.ORDERED,
          createdAt: NOW,
          items: [
            { id: 1, orderId: 7, type: 'Regular', size: 'Small', price: 2 },
            { id: 2, orderId: 7, type: 'Espresso', size: 'Large', price: 5 },
            { id: 3, orderId: 7, type: 'Americano', size: 'Medium', price: 3.5 },
          ],
        },
      ];
      orderDao.findByDateRange.mockResolvedValue(orders as any);
      const { mockAddRow } = buildMockWorkbook();

      await service.generateOrdersExcel(new Date('2025-01-01'), new Date('2025-12-31'));

      expect(mockAddRow).toHaveBeenCalledTimes(3);
      expect(mockAddRow).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ orderId: 7, coffeeType: 'Regular', size: 'Small', itemPrice: 2 }),
      );
      expect(mockAddRow).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ orderId: 7, coffeeType: 'Espresso', size: 'Large', itemPrice: 5 }),
      );
      expect(mockAddRow).toHaveBeenNthCalledWith(
        3,
        expect.objectContaining({ orderId: 7, coffeeType: 'Americano', size: 'Medium', itemPrice: 3.5 }),
      );
    });

    it('should filter by productType only, keeping all matching sizes', async () => {
      const orders = [
        {
          id: 8,
          pickupTime: '10:00',
          status: OrderStatus.ORDERED,
          createdAt: NOW,
          items: [
            { id: 1, orderId: 8, type: 'Regular', size: 'Small', price: 2 },
            { id: 2, orderId: 8, type: 'Regular', size: 'Large', price: 4 },
            { id: 3, orderId: 8, type: 'Espresso', size: 'Small', price: 3 },
          ],
        },
      ];
      orderDao.findByDateRange.mockResolvedValue(orders as any);
      const { mockAddRow } = buildMockWorkbook();

      await service.generateOrdersExcel(
        new Date('2025-01-01'),
        new Date('2025-12-31'),
        undefined,
        CoffeeType.REGULAR,
      );

      expect(mockAddRow).toHaveBeenCalledTimes(2);
      expect(mockAddRow).not.toHaveBeenCalledWith(
        expect.objectContaining({ coffeeType: 'Espresso' }),
      );
    });

    it('should filter by productSize only, keeping all matching types', async () => {
      const orders = [
        {
          id: 9,
          pickupTime: '10:00',
          status: OrderStatus.ORDERED,
          createdAt: NOW,
          items: [
            { id: 1, orderId: 9, type: 'Regular', size: 'Small', price: 2 },
            { id: 2, orderId: 9, type: 'Espresso', size: 'Large', price: 5 },
            { id: 3, orderId: 9, type: 'Americano', size: 'Small', price: 2 },
          ],
        },
      ];
      orderDao.findByDateRange.mockResolvedValue(orders as any);
      const { mockAddRow } = buildMockWorkbook();

      await service.generateOrdersExcel(
        new Date('2025-01-01'),
        new Date('2025-12-31'),
        undefined,
        undefined,
        CoffeeSize.SMALL,
      );

      expect(mockAddRow).toHaveBeenCalledTimes(2);
      expect(mockAddRow).not.toHaveBeenCalledWith(expect.objectContaining({ size: 'Large' }));
    });

    it('should use Unknown for shop when shop relation is null', async () => {
      const orders = [
        {
          id: 10,
          pickupTime: '10:00',
          status: OrderStatus.ORDERED,
          createdAt: NOW,
          shop: null,
          items: [{ id: 1, orderId: 10, type: 'Regular', size: 'Small', price: 2 }],
        },
      ];
      orderDao.findByDateRange.mockResolvedValue(orders as any);
      const { mockAddRow } = buildMockWorkbook();

      await service.generateOrdersExcel(new Date('2025-01-01'), new Date('2025-12-31'));

      expect(mockAddRow).toHaveBeenCalledWith(expect.objectContaining({ shop: 'Unknown' }));
    });

    it('should set Content-Disposition filename with date range and 9-digit timestamp', async () => {
      orderDao.findByDateRange.mockResolvedValue([]);
      buildMockWorkbook();

      const result = await service.generateOrdersExcel(
        new Date('2025-03-01'),
        new Date('2025-03-31'),
      );

      const options = (result as any).options;
      expect(options.type).toBe(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      expect(options.disposition).toMatch(
        /^attachment; filename=orders_2025-03-01_to_2025-03-31_\d{9}\.xlsx$/,
      );
    });
  });
});
