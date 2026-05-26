import { Injectable } from '@nestjs/common';
import { ReservationDao } from '../daos/reservation.dao';
import { ShopDao } from '../daos/shop.dao';
import { TableDao } from '../daos/table.dao';
import { Table } from '../domain/table';
import { ReservationStatus } from '../domain/enum/reservation-status.enum';
import { TableMapper } from '../mappers/table.mapper';
import { ShopMapper } from '../mappers/shop.mapper';

/**
 * Service responsible for table-related scheduling logic.
 */
@Injectable()
export class TableService {
  constructor(
    private readonly tableDao: TableDao,
    private readonly shopDao: ShopDao,
    private readonly reservationDao: ReservationDao,
  ) {}

  async findAllTables(shopId: number): Promise<Table[]> {
    const raw = await this.tableDao.findAll(shopId);
    return TableMapper.toDomain(raw);
  }

  /**
   * Checks whether a table exists at a given shop.
   * Returns false if the shop itself does not exist.
   */
  async tableExists(shopId: number, tableId: number): Promise<boolean> {
    const rawShop = await this.shopDao.find(shopId);

    if (!rawShop) {
      return false;
    }

    const shop = ShopMapper.toDomain([rawShop])[0];

    return shop.tables.some((table) => table.id === tableId);
  }

  /**
   * Checks if a table is available at the exact given time.
   * A table is unavailable if a CONFIRMED reservation exists with the same shopId, tableId, and reservationTime.
   */
  async isTableAvailable(
    shopId: number,
    tableId: number,
    reservationTime: string,
  ): Promise<boolean> {
    const reservations = await this.reservationDao.findAll();

    return !reservations.some(
      (reservation) =>
        reservation.shopId === shopId &&
        reservation.tableId === tableId &&
        reservation.reservationTime === reservationTime &&
        reservation.status === ReservationStatus.CONFIRMED,
    );
  }
}
