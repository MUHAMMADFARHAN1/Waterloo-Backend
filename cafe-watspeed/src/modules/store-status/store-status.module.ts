import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StoreStatusController } from './store-status.controller';
import { StoreStatusGateway } from './store-status.gateway';
import { StoreStatusService } from '../../services/store-status.service';
import { ShopDao } from '../../daos/shop.dao';
import { ShopEntity } from '../../entities/shop.entity';

@Module({
  imports: [HttpModule, TypeOrmModule.forFeature([ShopEntity])],
  controllers: [StoreStatusController],
  providers: [StoreStatusGateway, StoreStatusService, ShopDao],
})
export class StoreStatusModule {}
