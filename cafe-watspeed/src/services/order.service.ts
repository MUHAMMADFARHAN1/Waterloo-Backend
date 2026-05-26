import { Injectable, NotFoundException, BadRequestException, StreamableFile } from '@nestjs/common';
import ExcelJS from 'exceljs';
import { OrderDao } from '../daos/order.dao';
import { MenuItemDao } from '../daos/menu-item.dao';
import { OrderMapper } from '../mappers/order.mapper';
import { CreateOrderRequestDto } from '../messages/requests/create-order.request.dto';
import { ModifyOrderRequestDto } from '../messages/requests/modify-order.request';
import { PostponeOrderRequestDto } from '../messages/requests/postpone-order.request';
import { CoffeeItemDto } from '../messages/requests/coffee-item.dto';
import { OrderResponseDto } from '../messages/responses/order.response';
import { OrderStatus } from '../domain/enum/order-status.enum';
import { Coffee } from '../domain/coffee';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';

/**
 * Service responsible for order-related business logic.
 */
@Injectable()
export class OrderService {
  constructor(
    private readonly orderDao: OrderDao,
    private readonly menuDao: MenuItemDao,
  ) {}

  /**
   * Resolves the price for a coffee item from the menu.
   * @throws BadRequestException if no menu item matches the given type and size
   */
  private async lookupPrice(type: CoffeeType, size: CoffeeSize): Promise<number> {
    const menuItems = await this.menuDao.findAll();
    const menuItem = menuItems.find((m) => m.type === type && m.size === size);
    if (!menuItem) {
      throw new BadRequestException(`Menu item not found for type '${type}' and size '${size}'`);
    }
    return menuItem.price;
  }

  /**
   * Creates a new order. Prices are resolved server-side from the menu (client-supplied prices are ignored).
   * @throws BadRequestException if any item has an invalid type/size combination
   */
  async createOrder(dto: CreateOrderRequestDto): Promise<OrderResponseDto> {
    const prices = await Promise.all(
      dto.items.map((item) => this.lookupPrice(item.type, item.size)),
    );
    const order = OrderMapper.toDomain(dto, prices);
    const entity = OrderMapper.toEntity(order);

    const savedEntity = await this.orderDao.save(0, entity);

    return OrderMapper.toResponse(OrderMapper.fromEntity(savedEntity));
  }

  /**
   * Modifies an existing order. If items are provided, the entire items array is replaced (not merged).
   * @throws NotFoundException if the order does not exist
   * @throws BadRequestException if any item has an invalid type/size combination
   */
  async modifyOrder(orderId: number, dto: ModifyOrderRequestDto): Promise<OrderResponseDto> {
    const entity = await this.orderDao.find(orderId);

    if (!entity) {
      throw new NotFoundException('Order not found');
    }

    const order = OrderMapper.fromEntity(entity);

    // Replace entire items array
    if (dto.items) {
      const items: Coffee[] = [];
      for (const item of dto.items) {
        const price = await this.lookupPrice(item.type, item.size);
        items.push(new Coffee(item.type, item.size, price));
      }
      order.items = items;
    }

    if (dto.pickupTime) {
      order.pickupTime = dto.pickupTime;
    }

    const updatedEntity = OrderMapper.toEntity(order);
    const saved = await this.orderDao.save(orderId, updatedEntity);

    return OrderMapper.toResponse(OrderMapper.fromEntity(saved));
  }

  /**
   * Modifies a single item in an order by its 0-based index.
   * @throws NotFoundException if the order does not exist
   * @throws BadRequestException if the index is out of bounds or the type/size is invalid
   */
  async modifyOrderItem(
    orderId: number,
    itemIndex: number,
    dto: CoffeeItemDto,
  ): Promise<OrderResponseDto> {
    const entity = await this.orderDao.find(orderId);

    if (!entity) {
      throw new NotFoundException('Order not found');
    }

    const order = OrderMapper.fromEntity(entity);

    if (itemIndex >= order.items.length || itemIndex < 0) {
      throw new BadRequestException(`Invalid item index: ${itemIndex}`);
    }

    const item = order.items[itemIndex];
    item.type = dto.type;
    item.size = dto.size;
    item.price = await this.lookupPrice(dto.type, dto.size);

    const updatedEntity = OrderMapper.toEntity(order);
    const saved = await this.orderDao.save(orderId, updatedEntity);

    return OrderMapper.toResponse(OrderMapper.fromEntity(saved));
  }

  /**
   * Marks an order as CANCELLED. The order is not deleted.
   * @throws NotFoundException if the order does not exist
   */
  async cancelOrder(orderId: number): Promise<OrderResponseDto> {
    const entity = await this.orderDao.find(orderId);

    if (!entity) {
      throw new NotFoundException('Order not found');
    }

    const order = OrderMapper.fromEntity(entity);
    order.status = OrderStatus.CANCELLED;

    const updatedEntity = OrderMapper.toEntity(order);
    const saved = await this.orderDao.save(orderId, updatedEntity);

    return OrderMapper.toResponse(OrderMapper.fromEntity(saved));
  }

  /**
   * Builds an Excel workbook of all orders (including cancelled) within [startDate, endDate]
   * and returns it as a StreamableFile. The sheet contains one row per order item with columns:
   * Order Date, Order Time, Order ID, Shop, Status, Pickup Time, Coffee Type, Size, Item Price ($).
   * When productType or productSize filters are active, only matching items are written — orders
   * that contain at least one match are fetched but unmatched items within those orders are skipped.
   * The filename embeds the date range and a local-time timestamp (HHmmssSSS) for uniqueness.
   * @param startDate - Start of the date range (inclusive, time component used as-is)
   * @param endDate - End of the date range (inclusive, caller must set to end-of-day if needed)
   * @param shopId - Restrict to orders placed at this shop
   * @param productType - Restrict rows to items of this coffee type
   * @param productSize - Restrict rows to items of this coffee size
   */
  async generateOrdersExcel(
    startDate: Date,
    endDate: Date,
    shopId?: number,
    productType?: CoffeeType,
    productSize?: CoffeeSize,
  ): Promise<StreamableFile> {
    const orders = await this.orderDao.findByDateRange(
      startDate,
      endDate,
      shopId,
      productType,
      productSize,
    );
    const workbook: ExcelJS.Workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Orders');

    sheet.columns = [
      { header: 'Order Date', key: 'orderDate', width: 14 },
      { header: 'Order Time', key: 'orderTime', width: 12 },
      { header: 'Order ID', key: 'orderId', width: 10 },
      { header: 'Shop', key: 'shop', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Pickup Time', key: 'pickupTime', width: 14 },
      { header: 'Coffee Type', key: 'coffeeType', width: 15 },
      { header: 'Size', key: 'size', width: 10 },
      { header: 'Item Price ($)', key: 'itemPrice', width: 14 },
    ];

    for (const order of orders) {
      const orderDate = order.createdAt.toISOString().slice(0, 10);
      const orderTime = order.createdAt.toISOString().slice(11, 16);
      const shopName = order.shop?.name ?? 'Unknown';

      for (const item of order.items) {
        if (productType !== undefined && item.type !== productType) continue;
        if (productSize !== undefined && item.size !== productSize) continue;
        sheet.addRow({
          orderDate,
          orderTime,
          orderId: order.id,
          shop: shopName,
          status: order.status,
          pickupTime: order.pickupTime,
          coffeeType: item.type,
          size: item.size,
          itemPrice: parseFloat(Number(item.price).toFixed(2)),
        });
      }
    }

    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const now = new Date();
    const ts = [
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0'),
      String(now.getSeconds()).padStart(2, '0'),
      String(now.getMilliseconds()).padStart(3, '0'),
    ].join('');
    const filename = `orders_${fmt(startDate)}_to_${fmt(endDate)}_${ts}.xlsx`;
    const arrayBuffer: ArrayBuffer = await workbook.xlsx.writeBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new StreamableFile(buffer, {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      disposition: `attachment; filename=${filename}`,
    });
  }

  /**
   * Updates the pickup time for an existing order.
   * @throws NotFoundException if the order does not exist
   */
  async postponeOrder(orderId: number, dto: PostponeOrderRequestDto): Promise<OrderResponseDto> {
    const entity = await this.orderDao.find(orderId);

    if (!entity) {
      throw new NotFoundException('Order not found');
    }

    const order = OrderMapper.fromEntity(entity);
    order.pickupTime = dto.newPickupTime;

    const updatedEntity = OrderMapper.toEntity(order);
    const saved = await this.orderDao.save(orderId, updatedEntity);

    return OrderMapper.toResponse(OrderMapper.fromEntity(saved));
  }
}
