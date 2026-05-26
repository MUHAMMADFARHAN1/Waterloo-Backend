import { Table } from '../domain/table';
import { TableEntity } from '../entities/table.entity';

/**
 * Mapper for converting table entities into domain objects.
 */
export class TableMapper {
  /**
   * Converts an array of table entities into domain objects.
   * @param raw - The raw table entities from the DAO.
   * @returns An array of {@link Table} domain objects.
   */
  static toDomain(raw: TableEntity[]): Table[] {
    return raw.map((t) => new Table(t.id, t.capacity as 4 | 6));
  }
}
