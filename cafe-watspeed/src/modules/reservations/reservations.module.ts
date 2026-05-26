import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservationsController } from './reservations.controller';
import { ReservationService } from '../../services/reservation.service';
import { ReservationDao } from '../../daos/reservation.dao';
import { TableService } from '../../services/table.service';
import { TableDao } from '../../daos/table.dao';
import { ShopDao } from '../../daos/shop.dao';
import { ReservationEntity } from '../../entities/reservation.entity';
import { TableEntity } from '../../entities/table.entity';
import { ShopEntity } from '../../entities/shop.entity';

/**
 * Module responsible for reservation functionality.
 */
@Module({
  imports: [TypeOrmModule.forFeature([ReservationEntity, TableEntity, ShopEntity])],
  controllers: [ReservationsController],
  providers: [ReservationService, ReservationDao, TableService, TableDao, ShopDao],
  exports: [ReservationService],
})
export class ReservationModule {}
