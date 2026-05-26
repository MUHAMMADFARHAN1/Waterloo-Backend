import { plainToInstance } from 'class-transformer';
import { OrderController } from './order.controller';
import { OrderService } from '../../services/order.service';
import { ExportOrdersQueryDto } from '../../messages/requests/export-orders-query.dto';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';

// Note: branch coverage for order.controller.ts does not currently reach 100% — TypeScript compiles
// NestJS decorators (@Controller, @Post, etc.) into __decorate() helpers that Istanbul counts as uncovered branches.
describe('OrderController', () => {
  let controller: OrderController;
  let service: jest.Mocked<OrderService>;

  beforeEach(() => {
    service = {
      createOrder: jest.fn(),
      modifyOrder: jest.fn(),
      modifyOrderItem: jest.fn(),
      cancelOrder: jest.fn(),
      postponeOrder: jest.fn(),
      generateOrdersExcel: jest.fn(),
    } as any;

    controller = new OrderController(service);
  });

  it('should create order', () => {
    const dto: any = {};
    const response = { id: 1 };

    service.createOrder.mockReturnValue(response as any);

    const result = controller.createOrder(dto);

    expect(service.createOrder).toHaveBeenCalledWith(dto);
    expect(result).toBe(response);
  });

  it('should modify order', () => {
    const response = { id: 1 };

    service.modifyOrder.mockReturnValue(response as any);

    const result = controller.modifyOrder(1, {} as any);

    expect(service.modifyOrder).toHaveBeenCalledWith(1, {});
    expect(result).toBe(response);
  });

  it('should modify a specific order item', () => {
    const response = { id: 1 };

    service.modifyOrderItem.mockReturnValue(response as any);

    const dto = { type: 'Regular', size: 'Medium' } as any;
    const result = controller.modifyOrderItem(1, 0, dto);

    expect(service.modifyOrderItem).toHaveBeenCalledWith(1, 0, dto);
    expect(result).toBe(response);
  });

  it('should cancel order', () => {
    const response = { id: 1 };

    service.cancelOrder.mockReturnValue(response as any);

    const result = controller.cancelOrder(1);

    expect(service.cancelOrder).toHaveBeenCalledWith(1);
    expect(result).toBe(response);
  });

  it('should postpone order', () => {
    const response = { id: 1 };

    service.postponeOrder.mockReturnValue(response as any);

    const result = controller.postponeOrder(1, {} as any);

    expect(service.postponeOrder).toHaveBeenCalledWith(1, {});
    expect(result).toBe(response);
  });

  describe('exportOrders', () => {
    const makeQuery = (startDate: string, endDate: string): ExportOrdersQueryDto =>
      plainToInstance(ExportOrdersQueryDto, { startDate, endDate });

    it('should call generateOrdersExcel with Date objects parsed from the query', () => {
      const mockFile = { getStream: jest.fn() } as any;
      service.generateOrdersExcel.mockReturnValue(mockFile);

      const result = controller.exportOrders(makeQuery('2025-01-01', '2025-12-31'));

      const expectedEndDate = new Date('2025-12-31');
      expectedEndDate.setUTCHours(23, 59, 59, 999);
      expect(service.generateOrdersExcel).toHaveBeenCalledWith(
        new Date('2025-01-01'),
        expectedEndDate,
        undefined,
        undefined,
        undefined,
      );
      expect(result).toBe(mockFile);
    });

    it('should keep startDate at midnight and set endDate to end of day for same-day export', () => {
      service.generateOrdersExcel.mockReturnValue({} as any);
      controller.exportOrders(makeQuery('2025-06-15', '2025-06-15'));

      const [startArg, endArg] = (service.generateOrdersExcel as jest.Mock).mock.calls[0];
      expect(startArg.toISOString()).toBe('2025-06-15T00:00:00.000Z');
      expect(endArg.toISOString()).toBe('2025-06-15T23:59:59.999Z');
    });

    it('should forward shopId filter to the service', () => {
      service.generateOrdersExcel.mockReturnValue({} as any);
      const query = plainToInstance(ExportOrdersQueryDto, {
        startDate: '2025-01-01',
        endDate: '2025-01-31',
        shopId: 3,
      });
      controller.exportOrders(query);

      expect(service.generateOrdersExcel).toHaveBeenCalledWith(
        expect.any(Date),
        expect.any(Date),
        3,
        undefined,
        undefined,
      );
    });

    it('should forward productType and productSize filters to the service', () => {
      service.generateOrdersExcel.mockReturnValue({} as any);
      const query = plainToInstance(ExportOrdersQueryDto, {
        startDate: '2025-01-01',
        endDate: '2025-01-31',
        productType: 'Regular',
        productSize: 'Small',
      });
      controller.exportOrders(query);

      expect(service.generateOrdersExcel).toHaveBeenCalledWith(
        expect.any(Date),
        expect.any(Date),
        undefined,
        CoffeeType.REGULAR,
        CoffeeSize.SMALL,
      );
    });
  });
});
