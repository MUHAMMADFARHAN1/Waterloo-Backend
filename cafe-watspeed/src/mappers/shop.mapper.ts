import { Shop } from '../domain/shop';
import { Table } from '../domain/table';
import { ShopEntity } from '../entities/shop.entity';

/**
 * Mapper for converting shop entities into domain objects.
 */
export class ShopMapper {
  /**
   * Converts an array of shop entities into domain objects.
   * @param raw - The raw shop entities from the DAO.
   * @returns An array of {@link Shop} domain objects with hydrated {@link Table} instances.
   */
  static toDomain(raw: ShopEntity[]): Shop[] {
    return raw.map((s) => {
      const tables = s.tables.map((t) => new Table(t.id, t.capacity as 4 | 6));

      return new Shop(s.id, s.name, tables);
    });
  }
}
