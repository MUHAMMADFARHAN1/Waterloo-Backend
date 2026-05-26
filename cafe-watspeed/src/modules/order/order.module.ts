import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderController } from './order.controller';
import { OrderService } from '../../services/order.service';
import { OrderDao } from '../../daos/order.dao';
import { MenuItemDao } from '../../daos/menu-item.dao';
import { OrderEntity } from '../../entities/order.entity';
import { OrderItemEntity } from '../../entities/order-item.entity';
import { MenuItemEntity } from '../../entities/menu-item.entity';
import { ShopEntity } from '../../entities/shop.entity';

/**
 * Module responsible for order functionality.
 */
@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity, OrderItemEntity, MenuItemEntity, ShopEntity])],
  controllers: [OrderController],
  providers: [OrderService, OrderDao, MenuItemDao],
  exports: [OrderService],
})
export class OrderModule {}
