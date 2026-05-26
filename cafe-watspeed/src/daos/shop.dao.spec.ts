import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShopDao } from './shop.dao';
import { ShopEntity } from '../entities/shop.entity';

describe('ShopDao', () => {
  let dao: ShopDao;
  let shopRepo: jest.Mocked<Repository<ShopEntity>>;

  beforeEach(async () => {
    const mockShopRepo = {
      findOne: jest.fn(),
      find: jest.fn(),
      findOneOrFail: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [ShopDao, { provide: getRepositoryToken(ShopEntity), useValue: mockShopRepo }],
    }).compile();

    dao = module.get<ShopDao>(ShopDao);
    shopRepo = module.get(getRepositoryToken(ShopEntity));
  });

  it('should be defined', () => {
    expect(dao).toBeDefined();
  });

  it('should return all shops with tables', async () => {
    shopRepo.find.mockResolvedValue([
      { id: 1, name: 'Main Shop', tables: [{ id: 1, shopId: 1, capacity: 4 }] },
      { id: 2, name: 'Branch', tables: [{ id: 2, shopId: 2, capacity: 6 }] },
    ] as ShopEntity[]);

    const shops = await dao.findAll();

    expect(shops.length).toBe(2);
    expect(shops[0].tables.length).toBe(1);
  });

  it('should find a shop by id', async () => {
    shopRepo.findOne.mockResolvedValue({
      id: 1,
      name: 'Main Shop',
      tables: [{ id: 1, shopId: 1, capacity: 4 }],
    } as ShopEntity);

    const shop = await dao.find(1);

    expect(shop).toBeDefined();
    expect(shop?.name).toBe('Main Shop');
  });

  it('should return undefined for invalid id', async () => {
    shopRepo.findOne.mockResolvedValue(null);

    const shop = await dao.find(999);

    expect(shop).toBeUndefined();
  });

  it('should return undefined if shop not found', async () => {
    shopRepo.findOne.mockResolvedValue(undefined);
    const shop = await dao.find(999);
    expect(shop).toBeUndefined();
  });

  it('should save a new shop when id is 0', async () => {
    const entity = { id: 3, name: 'New Shop' };
    shopRepo.create.mockReturnValue(entity as ShopEntity);
    shopRepo.save.mockResolvedValue(entity as ShopEntity);

    const result = await dao.save(0, { name: 'New Shop' });

    expect(result.id).toBe(3);
    expect(shopRepo.create).toHaveBeenCalled();
  });

  it('should update a shop when id is non-zero', async () => {
    shopRepo.update.mockResolvedValue({} as any);
    shopRepo.findOneOrFail.mockResolvedValue({
      id: 5,
      name: 'Custom Shop',
      tables: [],
    } as ShopEntity);

    const result = await dao.save(5, { name: 'Custom Shop' });

    expect(result.id).toBe(5);
    expect(shopRepo.update).toHaveBeenCalledWith(5, { name: 'Custom Shop' });
  });

  it('should handle delete without error', async () => {
    shopRepo.delete.mockResolvedValue({} as any);

    await expect(dao.delete(1)).resolves.not.toThrow();
  });
});
