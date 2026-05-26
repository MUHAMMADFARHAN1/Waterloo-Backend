import { Table } from './table';

describe('Table Domain', () => {
  it('should be defined', () => {
    expect(new Table(1, 4)).toBeDefined();
  });
});
