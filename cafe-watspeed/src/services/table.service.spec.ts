import { TableService } from './table.service';
import { TableDao } from '../daos/table.dao';
import { ShopDao } from '../daos/shop.dao';
import { ReservationDao } from '../daos/reservation.dao';
import { ReservationStatus } from '../domain/enum/reservation-status.enum';

// Note: branch coverage for table.service.ts does not currently reach 100% — TypeScript compiles
// @Injectable() into __decorate() helpers that Istanbul counts as uncovered branches.
describe('TableService', () => {
  let service: TableService;
  let tableDao: jest.Mocked<TableDao>;
  let shopDao: jest.Mocked<ShopDao>;
  let reservationDao: jest.Mocked<ReservationDao>;

  beforeEach(() => {
    tableDao = { findAll: jest.fn() } as any;
    shopDao = { find: jest.fn() } as any;
    reservationDao = { findAll: jest.fn() } as any;

    service = new TableService(tableDao, shopDao, reservationDao);
  });

  it('should return all tables', async () => {
    tableDao.findAll.mockResolvedValue([{}] as any);

    const result = await service.findAllTables(1);

    expect(result.length).toBe(1);
  });

  it('should return true if table exists', async () => {
    shopDao.find.mockResolvedValue({
      tables: [{ id: 1 }],
    } as any);

    expect(await service.tableExists(1, 1)).toBe(true);
  });

  it('should return false if shop not found', async () => {
    shopDao.find.mockResolvedValue(undefined);

    expect(await service.tableExists(1, 1)).toBe(false);
  });

  it('should return false if table not found', async () => {
    shopDao.find.mockResolvedValue({ tables: [] } as any);

    expect(await service.tableExists(1, 1)).toBe(false);
  });

  it('should return false if table is reserved', async () => {
    reservationDao.findAll.mockResolvedValue([
      {
        shopId: 1,
        tableId: 1,
        reservationTime: '10:00',
        status: ReservationStatus.CONFIRMED,
      },
    ] as any);

    const result = await service.isTableAvailable(1, 1, '10:00');

    expect(result).toBe(false);
  });

  it('should return true if table is available', async () => {
    reservationDao.findAll.mockResolvedValue([]);

    const result = await service.isTableAvailable(1, 1, '10:00');

    expect(result).toBe(true);
  });
});
