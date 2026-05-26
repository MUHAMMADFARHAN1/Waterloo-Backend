import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReservationEntity } from '../entities/reservation.entity';

/**
 * Data access object for reservation persistence.
 * Uses TypeORM repository for PostgreSQL access.
 */
@Injectable()
export class ReservationDao {
  constructor(
    @InjectRepository(ReservationEntity)
    private readonly repo: Repository<ReservationEntity>,
  ) {}

  /**
   * Finds a single reservation by its ID.
   * @param id - The reservation ID.
   * @returns The matching reservation, or `undefined` if not found.
   */
  async find(id: number): Promise<ReservationEntity | undefined> {
    const entity = await this.repo.findOneBy({ id });
    return entity ?? undefined;
  }

  /**
   * Returns all stored reservations.
   * @returns An array of all reservations.
   */
  async findAll(): Promise<ReservationEntity[]> {
    return this.repo.find();
  }

  /**
   * Saves a reservation. Creates a new entry when `id` is 0, otherwise updates an existing one.
   * @param id - The reservation ID. Use 0 to create a new reservation.
   * @param obj - Partial reservation data to save.
   * @returns The saved reservation entity.
   */
  async save(id: number, obj: Partial<ReservationEntity>): Promise<ReservationEntity> {
    if (id === 0) {
      const entity = this.repo.create({
        shopId: obj.shopId,
        tableId: obj.tableId,
        customerName: obj.customerName,
        reservationTime: obj.reservationTime,
        status: obj.status,
      });
      return this.repo.save(entity);
    }
    await this.repo.update(id, {
      shopId: obj.shopId,
      tableId: obj.tableId,
      customerName: obj.customerName,
      reservationTime: obj.reservationTime,
      status: obj.status,
    });
    return this.repo.findOneByOrFail({ id });
  }

  /**
   * Deletes a reservation by its ID.
   * @param id - The reservation ID to delete.
   */
  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
