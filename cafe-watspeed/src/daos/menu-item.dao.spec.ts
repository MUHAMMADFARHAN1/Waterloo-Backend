import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuItemDao } from './menu-item.dao';
import { MenuItemEntity } from '../entities/menu-item.entity';

describe('MenuItemDao', () => {
  let dao: MenuItemDao;
  let repo: jest.Mocked<Repository<MenuItemEntity>>;

  beforeEach(async () => {
    const mockRepo = {
      findOneBy: jest.fn(),
      findOneByOrFail: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [MenuItemDao, { provide: getRepositoryToken(MenuItemEntity), useValue: mockRepo }],
    }).compile();

    dao = module.get<MenuItemDao>(MenuItemDao);
    repo = module.get(getRepositoryToken(MenuItemEntity));
  });

  it('should be defined', () => {
    expect(dao).toBeDefined();
  });

  it('should find a menu item by id', async () => {
    const entity = { id: 1, type: 'Regular', size: 'Small', price: 2 };
    repo.findOneBy.mockResolvedValue(entity as MenuItemEntity);

    const menu = await dao.find(1);

    expect(menu).toBeDefined();
    expect(menu!.id).toBe(1);
  });

  it('should return undefined if menu item not found', async () => {
    repo.findOneBy.mockResolvedValue(undefined);
    const menu = await dao.find(999);
    expect(menu).toBeUndefined();
  });

  it('should return all menu items', async () => {
    const entities = [
      { id: 1, type: 'Regular', size: 'Small', price: 2 },
      { id: 2, type: 'Regular', size: 'Medium', price: 3 },
    ];
    repo.find.mockResolvedValue(entities as MenuItemEntity[]);

    const menus = await dao.findAll();

    expect(menus.length).toBe(2);
  });

  it('should save a menu item with new id if id = 0', async () => {
    const entity = { id: 10, type: 'Regular', size: 'Small', price: 2 };
    repo.create.mockReturnValue(entity as MenuItemEntity);
    repo.save.mockResolvedValue(entity as MenuItemEntity);

    const saved = await dao.save(0, { id: 0, type: 'Regular', size: 'Small', price: 2 });

    expect(saved.id).toBe(10);
    expect(repo.create).toHaveBeenCalled();
  });

  it('should update a menu item when id is non-zero', async () => {
    const updatedEntity = { id: 5, type: 'Regular', size: 'Small', price: 2 };
    repo.update.mockResolvedValue({} as any);
    repo.findOneByOrFail.mockResolvedValue(updatedEntity as MenuItemEntity);

    const saved = await dao.save(5, { type: 'Regular', size: 'Small', price: 2 });

    expect(saved.id).toBe(5);
    expect(repo.update).toHaveBeenCalledWith(5, { type: 'Regular', size: 'Small', price: 2 });
  });

  it('should not throw on delete', async () => {
    repo.delete.mockResolvedValue({} as any);

    await expect(dao.delete(1)).resolves.not.toThrow();
  });
});
