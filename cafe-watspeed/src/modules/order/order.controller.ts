import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { OrderService } from '../../services/order.service';
import { CreateOrderRequestDto } from '../../messages/requests/create-order.request.dto';
import { ExportOrdersQueryDto } from '../../messages/requests/export-orders-query.dto';
import { ModifyOrderRequestDto } from '../../messages/requests/modify-order.request';
import { PostponeOrderRequestDto } from '../../messages/requests/postpone-order.request';
import { CoffeeItemDto } from '../../messages/requests/coffee-item.dto';
import { OrderResponseDto } from '../../messages/responses/order.response';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';

const currentMonthStart = (() => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() - 1, 1).toISOString().slice(0, 10);
})();

const currentMonthEnd = (() => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10);
})();

/**
 * Controller responsible for handling coffee order routes.
 */
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  /**
   * Exports all orders (including cancelled) within the given date range as an Excel (.xlsx) file.
   * Returns one row per order item with columns: Order Date, Order Time, Order ID, Shop, Status,
   * Pickup Time, Coffee Type, Size, Item Price ($). When productType or productSize filters are
   * active, only matching items are written — the order is still fetched but non-matching items
   * within it are skipped. endDate is adjusted to end-of-day so same-day exports work correctly.
   * The filename embeds the date range and a local-time timestamp (HHmmssSSS) for uniqueness.
   */
  @Get('export')
  @ApiOperation({
    summary: 'Export orders as Excel',
    description:
      'Exports all orders (including cancelled) placed within the date range as an .xlsx file. ' +
      'Returns one row per order item with columns: Order Date, Order Time, Order ID, Shop, ' +
      'Status, Pickup Time, Coffee Type, Size, Item Price ($). ' +
      'Use ISO 8601 date format: YYYY-MM-DD (e.g. 2026-01-15). Both dates are inclusive; ' +
      'same-day export is supported by setting startDate = endDate. ' +
      'When productType or productSize filters are active, only matching items appear as rows. ' +
      'The filename includes the date range and a local-time timestamp for uniqueness.',
  })
  @ApiQuery({
    name: 'startDate',
    required: true,
    type: String,
    description: 'Start of date range (inclusive). Format: YYYY-MM-DD',
    example: currentMonthStart,
  })
  @ApiQuery({
    name: 'endDate',
    required: true,
    type: String,
    description: 'End of date range (inclusive). Format: YYYY-MM-DD',
    example: currentMonthEnd,
  })
  @ApiQuery({
    name: 'shopId',
    required: false,
    type: Number,
    description: 'Filter to orders placed at this shop. Omit to include all shops.',
  })
  @ApiQuery({
    name: 'productType',
    required: false,
    enum: CoffeeType,
    description:
      'Filter rows to items of this coffee type. Orders containing other types are still fetched but those items are excluded from the sheet.',
  })
  @ApiQuery({
    name: 'productSize',
    required: false,
    enum: CoffeeSize,
    description:
      'Filter rows to items of this coffee size. Orders containing other sizes are still fetched but those items are excluded from the sheet.',
  })
  @ApiResponse({
    status: 200,
    description: 'Excel file (.xlsx) with one row per order item for the matching orders',
    content: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Missing or invalid query params' })
  exportOrders(@Query() query: ExportOrdersQueryDto): Promise<StreamableFile> {
    const startDate = new Date(query.startDate);
    const endDate = new Date(query.endDate);
    endDate.setUTCHours(23, 59, 59, 999);
    return this.orderService.generateOrdersExcel(
      startDate,
      endDate,
      query.shopId,
      query.productType,
      query.productSize,
    );
  }

  /**
   * Creates a new coffee order with server-resolved prices.
   * @param dto - The order details including items and pickup time.
   */
  @Post()
  createOrder(@Body() dto: CreateOrderRequestDto): Promise<OrderResponseDto> {
    return this.orderService.createOrder(dto);
  }

  /**
   * Replaces the items array and/or pickup time of an existing order.
   * @param orderId - The ID of the order to modify.
   * @param dto - The fields to update (items and/or pickupTime).
   */
  @Patch('modify/:orderId')
  modifyOrder(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() dto: ModifyOrderRequestDto,
  ): Promise<OrderResponseDto> {
    return this.orderService.modifyOrder(orderId, dto);
  }

  /**
   * Replaces a single item in an order by its 0-based index.
   * @param orderId - The ID of the order.
   * @param itemIndex - The 0-based index of the item to replace.
   * @param dto - The new coffee type and size.
   */
  @Patch('modify/:orderId/items/:itemIndex')
  modifyOrderItem(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Param('itemIndex', ParseIntPipe) itemIndex: number,
    @Body() dto: CoffeeItemDto,
  ): Promise<OrderResponseDto> {
    return this.orderService.modifyOrderItem(orderId, itemIndex, dto);
  }

  /**
   * Marks an order as CANCELLED. The order is not deleted.
   * @param orderId - The ID of the order to cancel.
   */
  @Post('cancel/:orderId')
  cancelOrder(@Param('orderId', ParseIntPipe) orderId: number): Promise<OrderResponseDto> {
    return this.orderService.cancelOrder(orderId);
  }

  /**
   * Updates the pickup time for an existing order.
   * @param orderId - The ID of the order to postpone.
   * @param dto - The new pickup time.
   */
  @Patch('postpone/:orderId')
  postponeOrder(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() dto: PostponeOrderRequestDto,
  ): Promise<OrderResponseDto> {
    return this.orderService.postponeOrder(orderId, dto);
  }
}
