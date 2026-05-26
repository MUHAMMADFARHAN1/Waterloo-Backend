import { Table } from '@domain/table';

/**
 * Represents a café shop location.
 */
export class Shop {
  id: number;
  name: string;
  tables: Table[];

  constructor(id: number, name: string, tables: Table[]) {
    this.id = id;
    this.name = name;
    this.tables = tables;
  }
}
