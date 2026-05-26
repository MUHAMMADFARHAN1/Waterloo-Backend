import { Shop } from './shop';
import { Table } from './table';

describe('Shop', () => {
  it('should be defined', () => {
    expect(new Shop(1, 'Main Shop', [])).toBeDefined();
  });

  it('should create a shop with correct properties', () => {
    const tables = [new Table(1, 4), new Table(2, 6)];

    const shop = new Shop(1, 'Main Shop', tables);

    expect(shop.id).toBe(1);
    expect(shop.name).toBe('Main Shop');
    expect(shop.tables).toEqual(tables);
  });

  it('should initialize with empty tables array', () => {
    const shop = new Shop(2, 'Empty Shop', []);

    expect(shop.tables).toEqual([]);
  });

  it('should contain correct number of tables', () => {
    const tables = [new Table(1, 4), new Table(2, 4), new Table(3, 6)];

    const shop = new Shop(1, 'Main Shop', tables);

    expect(shop.tables.length).toBe(3);
  });

  it('should preserve table properties', () => {
    const tables = [new Table(1, 4)];
    const shop = new Shop(1, 'Main Shop', tables);

    expect(shop.tables[0].id).toBe(1);
    expect(shop.tables[0].capacity).toBe(4);
  });
});
