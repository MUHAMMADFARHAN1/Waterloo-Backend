import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuItemEntity } from '../entities/menu-item.entity';

/**
 * Data access object for menu item persistence.
 * Uses TypeORM repository for PostgreSQL access.
 */
@Injectable()
export class MenuItemDao {
  constructor(
    @InjectRepository(MenuItemEntity)
    private readonly repo: Repository<MenuItemEntity>,
  ) {}

  /**
   * Finds a single menu item by its ID.
   * @param id - The menu item ID.
   * @returns The matching menu item, or `undefined` if not found.
   */
  async find(id: number): Promise<MenuItemEntity | undefined> {
    const entity = await this.repo.findOneBy({ id });
    if (!entity) return undefined;
    entity.price = Number(entity.price);
    return entity;
  }

  /**
   * Returns all available menu items.
   * @returns An array of all menu items.
   */
  async findAll(): Promise<MenuItemEntity[]> {
    const entities = await this.repo.find();
    entities.forEach((e) => (e.price = Number(e.price)));
    return entities;
  }

  /**
   * Saves a menu item.
   * @param id - The ID to assign. Use 0 for a new item.
   * @param obj - Partial menu item data to save.
   * @returns The saved menu item.
   */
  async save(id: number, obj: Partial<MenuItemEntity>): Promise<MenuItemEntity> {
    if (id === 0) {
      const entity = this.repo.create({ type: obj.type, size: obj.size, price: obj.price });
      const saved = await this.repo.save(entity);
      saved.price = Number(saved.price);
      return saved;
    }
    await this.repo.update(id, { type: obj.type, size: obj.size, price: obj.price });
    const updated = await this.repo.findOneByOrFail({ id });
    updated.price = Number(updated.price);
    return updated;
  }

  /**
   * Deletes a menu item by ID.
   * @param id - The menu item ID to delete.
   */
  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
