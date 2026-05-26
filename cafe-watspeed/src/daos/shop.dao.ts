import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShopEntity } from '../entities/shop.entity';

/**
 * Data access object for shop persistence.
 * Uses TypeORM repository for PostgreSQL access.
 */
@Injectable()
export class ShopDao {
  constructor(
    @InjectRepository(ShopEntity)
    private readonly shopRepo: Repository<ShopEntity>,
  ) {}

  /**
   * Returns all available shops with their tables.
   * @returns An array of all shops with their tables.
   */
  async findAll(): Promise<ShopEntity[]> {
    return this.shopRepo.find({ relations: ['tables'] });
  }

  /**
   * Finds a single shop by its ID with tables loaded.
   * @param id - The shop ID.
   * @returns The matching shop, or `undefined` if not found.
   */
  async find(id: number): Promise<ShopEntity | undefined> {
    const shop = await this.shopRepo.findOne({ where: { id }, relations: ['tables'] });
    return shop ?? undefined;
  }

  /**
   * Saves a shop.
   * @param id - The shop ID. Use 0 to create a new shop.
   * @param obj - Partial shop data to save.
   * @returns The saved shop entity.
   */
  async save(id: number, obj: Partial<ShopEntity>): Promise<ShopEntity> {
    if (id === 0) {
      const entity = this.shopRepo.create({ name: obj.name });
      const saved = await this.shopRepo.save(entity);
      saved.tables = [];
      return saved;
    }
    await this.shopRepo.update(id, { name: obj.name });
    return this.shopRepo.findOneOrFail({ where: { id }, relations: ['tables'] });
  }

  /**
   * Deletes a shop by its ID.
   * @param id - The shop ID to delete.
   */
  async delete(id: number): Promise<void> {
    await this.shopRepo.delete(id);
  }
}
