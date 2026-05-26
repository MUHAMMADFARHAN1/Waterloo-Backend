import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TableEntity } from '../entities/table.entity';

/**
 * Data access object for table persistence.
 * Uses TypeORM repository for PostgreSQL access.
 */
@Injectable()
export class TableDao {
  constructor(
    @InjectRepository(TableEntity)
    private readonly repo: Repository<TableEntity>,
  ) {}

  /**
   * Returns all tables for a given shop.
   * @param shopId - The shop ID to look up tables for.
   * @returns An array of tables belonging to the shop.
   */
  async findAll(shopId: number): Promise<TableEntity[]> {
    return this.repo.findBy({ shopId });
  }

  /**
   * Finds a single table by shop and table ID.
   * @param shopId - The shop ID.
   * @param tableId - The table ID within the shop.
   * @returns The matching table, or `undefined` if not found.
   */
  async find(shopId: number, tableId: number): Promise<TableEntity | undefined> {
    const entity = await this.repo.findOneBy({ shopId, id: tableId });
    return entity ?? undefined;
  }

  /**
   * Saves a table.
   * @param id - The table ID. Use 0 for a new table.
   * @param obj - Partial table data to save.
   * @returns The saved table entity.
   */
  async save(id: number, obj: Partial<TableEntity>): Promise<TableEntity> {
    if (id === 0) {
      const entity = this.repo.create({ capacity: obj.capacity });
      return this.repo.save(entity);
    }
    await this.repo.update(id, { capacity: obj.capacity });
    return this.repo.findOneByOrFail({ id });
  }

  /**
   * Deletes a table by its ID.
   * @param id - The table ID to delete.
   */
  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
