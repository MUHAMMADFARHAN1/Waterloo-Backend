import { StoreStatusController } from './store-status.controller';

describe('StoreStatusController', () => {
  it('should render shop names from the database when shops exist', async () => {
    const shopDao = {
      findAll: jest
        .fn()
        .mockResolvedValue([{ id: 1, name: 'Main Street Café' }, { id: 2, name: 'Riverside Café' }]),
    };

    const controller = new StoreStatusController(shopDao as any);
    const result = await controller.statusPage();

    expect(shopDao.findAll).toHaveBeenCalled();
    expect(result.shops).toEqual([
      { storeId: 'store_1', name: 'Main Street Café' },
      { storeId: 'store_2', name: 'Riverside Café' },
    ]);
  });

  it('should use default store names when no shops are returned', async () => {
    const shopDao = {
      findAll: jest.fn().mockResolvedValue([]),
    };

    const controller = new StoreStatusController(shopDao as any);
    const result = await controller.statusPage();

    expect(result.shops).toEqual([
      { storeId: 'store_1', name: 'Café A' },
      { storeId: 'store_2', name: 'Café B' },
    ]);
  });
});
