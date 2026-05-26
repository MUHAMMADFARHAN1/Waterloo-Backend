import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TableDao } from './table.dao';
import { TableEntity } from '../entities/table.entity';

describe('TableDao', () => {
  let dao: TableDao;
  let repo: jest.Mocked<Repository<TableEntity>>;

  beforeEach(async () => {
    const mockRepo = {
      findOneBy: jest.fn(),
      findOneByOrFail: jest.fn(),
      findBy: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [TableDao, { provide: getRepositoryToken(TableEntity), useValue: mockRepo }],
    }).compile();

    dao = module.get<TableDao>(TableDao);
    repo = module.get(getRepositoryToken(TableEntity));
  });

  it('should be defined', () => {
    expect(dao).toBeDefined();
  });

  it('should return tables for a shop', async () => {
    const tables = [
      { id: 1, shopId: 1, capacity: 4 },
      { id: 2, shopId: 1, capacity: 6 },
    ];
    repo.findBy.mockResolvedValue(tables as TableEntity[]);

    const result = await dao.findAll(1);

    expect(result.length).toBe(2);
    expect(repo.findBy).toHaveBeenCalledWith({ shopId: 1 });
  });

  it('should return empty array for invalid shop', async () => {
    repo.findBy.mockResolvedValue([]);

    const tables = await dao.findAll(999);

    expect(tables).toEqual([]);
  });

  it('should find a table by shop and table id', async () => {
    repo.findOneBy.mockResolvedValue({ id: 1, shopId: 1, capacity: 4 } as TableEntity);

    const table = await dao.find(1, 1);

    expect(table).toBeDefined();
    expect(table?.id).toBe(1);
  });

  it('should return undefined for invalid table', async () => {
    repo.findOneBy.mockResolvedValue(null);

    const table = await dao.find(1, 999);

    expect(table).toBeUndefined();
  });

  it('should return undefined if table not found', async () => {
    repo.findOneBy.mockResolvedValue(undefined);
    const table = await dao.find(1, 999);
    expect(table).toBeUndefined();
  });

  it('should save a new table when id is 0', async () => {
    const entity = { id: 1, shopId: 1, capacity: 4 };
    repo.create.mockReturnValue(entity as TableEntity);
    repo.save.mockResolvedValue(entity as TableEntity);

    const result = await dao.save(0, { capacity: 4 });

    expect(result.id).toBe(1);
    expect(repo.create).toHaveBeenCalled();
  });

  it('should update a table when id is non-zero', async () => {
    repo.update.mockResolvedValue({} as any);
    repo.findOneByOrFail.mockResolvedValue({ id: 7, shopId: 1, capacity: 6 } as TableEntity);

    const result = await dao.save(7, { capacity: 6 });

    expect(result.id).toBe(7);
    expect(repo.update).toHaveBeenCalledWith(7, { capacity: 6 });
  });

  it('should handle delete without error', async () => {
    repo.delete.mockResolvedValue({} as any);

    await expect(dao.delete(1)).resolves.not.toThrow();
  });
});
