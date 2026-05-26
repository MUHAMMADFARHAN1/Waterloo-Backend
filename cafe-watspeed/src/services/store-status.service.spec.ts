import { of, throwError } from 'rxjs';
import { StoreStatusService } from './store-status.service';

describe('StoreStatusService', () => {
  let service: StoreStatusService;
  let httpService: { get: jest.Mock };
  let gateway: { broadcastStoreStatus: jest.Mock; broadcastApiError: jest.Mock };
  let shopDao: { findAll: jest.Mock };

  beforeEach(() => {
    httpService = { get: jest.fn() };
    gateway = { broadcastStoreStatus: jest.fn(), broadcastApiError: jest.fn() };
    shopDao = { findAll: jest.fn().mockResolvedValue([]) };
    service = new StoreStatusService(httpService as any, gateway as any, shopDao as any);
    jest.spyOn(service as any, 'sleep').mockResolvedValue(undefined);
  });

  it('should classify low transaction counts as quiet', () => {
    expect(service.determineStatus(0)).toBe('quiet');
    expect(service.determineStatus(2)).toBe('quiet');
  });

  it('should classify moderate transaction counts as normal', () => {
    expect(service.determineStatus(3)).toBe('normal');
    expect(service.determineStatus(5)).toBe('normal');
  });

  it('should classify high transaction counts as busy', () => {
    expect(service.determineStatus(6)).toBe('busy');
  });

  it('should request cash register data and return a status', async () => {
    const fakeResponse = { data: { transactions: [{ time: 1, amount: 10 }] } };
    httpService.get.mockReturnValue(of(fakeResponse));

    const result = await service.getStatusForStore('store_A');

    expect(httpService.get).toHaveBeenCalledWith('http://localhost:3001/transactions', {
      params: expect.objectContaining({ storeId: 'store_A' }),
    });
    expect(result).toEqual({ status: 'quiet', transactionCount: 1 });
  });

  it('should broadcast status updates for default stores when database is empty', async () => {
    httpService.get.mockReturnValue(
      of({
        data: {
          transactions: [
            { time: 1, amount: 8 },
            { time: 2, amount: 12 },
            { time: 3, amount: 5 },
          ],
        },
      }),
    );

    await service.pollStores();

    expect(gateway.broadcastStoreStatus).toHaveBeenCalledTimes(2);
    expect(gateway.broadcastStoreStatus).toHaveBeenCalledWith('store_1', 'normal', 3);
    expect(gateway.broadcastStoreStatus).toHaveBeenCalledWith('store_2', 'normal', 3);
  });

  it('should generate store IDs from shop IDs when shops exist in the database', async () => {
    shopDao.findAll.mockResolvedValue([
      { id: 1, name: 'Main Shop' },
      { id: 2, name: 'Second Shop' },
    ]);
    httpService.get.mockReturnValue(of({ data: { transactions: [] } }));

    await service.pollStores();

    expect(gateway.broadcastStoreStatus).toHaveBeenCalledWith('store_1', 'quiet', 0);
    expect(gateway.broadcastStoreStatus).toHaveBeenCalledWith('store_2', 'quiet', 0);
  });

  it('should retry up to maxRetries times then broadcast an API error', async () => {
    httpService.get.mockReturnValue(throwError(() => new Error('cash register down')));

    await service.pollStores();

    // 3 attempts per store × 2 default stores = 6 total HTTP calls
    expect(httpService.get).toHaveBeenCalledTimes(6);
    expect(gateway.broadcastApiError).toHaveBeenCalledTimes(2);
    expect(gateway.broadcastApiError).toHaveBeenCalledWith(
      'store_1',
      'Cash register service is unavailable. Retrying in 10 seconds...',
    );
  });

  it('should broadcast an API error when a non-Error value is thrown', async () => {
    httpService.get.mockReturnValue(throwError(() => 'string error'));

    await service.pollStores();

    expect(gateway.broadcastApiError).toHaveBeenCalledWith(
      'store_1',
      'Cash register service is unavailable. Retrying in 10 seconds...',
    );
  });

  it('should apply exponential backoff between retries', async () => {
    const sleepSpy = jest.spyOn(service as any, 'sleep');
    httpService.get.mockReturnValue(throwError(() => new Error('down')));

    await service.pollStores();

    // (maxRetries - 1) sleeps per store × 2 stores = 4 total
    expect(sleepSpy).toHaveBeenCalledTimes(4);
    const delays = sleepSpy.mock.calls.map((call) => call[0] as number);
    // attempt 0 → base 1000ms; attempt 1 → base 2000ms
    expect(delays[0]).toBeGreaterThanOrEqual(1000);
    expect(delays[1]).toBeGreaterThanOrEqual(2000);
  });

  it('should succeed on a retry after a transient failure', async () => {
    const fakeResponse = { data: { transactions: [{ time: 1, amount: 10 }] } };
    httpService.get
      .mockReturnValueOnce(throwError(() => new Error('transient error')))
      .mockReturnValue(of(fakeResponse));

    await service.pollStores();

    expect(gateway.broadcastStoreStatus).toHaveBeenCalledTimes(2);
    expect(gateway.broadcastApiError).not.toHaveBeenCalled();
  });

  it('should log an error and stop when the database is unavailable', async () => {
    shopDao.findAll.mockRejectedValue(new Error('DB connection failed'));
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    await service.pollStores();

    expect(errorSpy).toHaveBeenCalledWith(
      'Failed to fetch shops from database:',
      'DB connection failed',
    );
    expect(gateway.broadcastStoreStatus).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('should log a non-Error database failure as a string', async () => {
    shopDao.findAll.mockRejectedValue('db string error');
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    await service.pollStores();

    expect(errorSpy).toHaveBeenCalledWith(
      'Failed to fetch shops from database:',
      'db string error',
    );
    errorSpy.mockRestore();
  });

  it('should resolve sleep after the given delay', async () => {
    jest.useFakeTimers();
    jest.spyOn(service as any, 'sleep').mockRestore();

    const promise = (service as any).sleep(1000) as Promise<void>;
    jest.advanceTimersByTime(1000);
    await promise;

    jest.useRealTimers();
  });

  it('should schedule polling on module init and clear timers on destroy', async () => {
    jest.useFakeTimers();
    const pollSpy = jest.spyOn(service, 'pollStores').mockResolvedValue(undefined);

    service.onModuleInit();
    jest.advanceTimersByTime(500);
    expect(pollSpy).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(10000);
    expect(pollSpy).toHaveBeenCalledTimes(2);

    service.onModuleDestroy();
    jest.advanceTimersByTime(10000);
    expect(pollSpy).toHaveBeenCalledTimes(2);

    jest.useRealTimers();
  });

  it('should not throw when onModuleDestroy is called before timers are set', () => {
    expect(() => service.onModuleDestroy()).not.toThrow();
  });

  it('should use CASH_REGISTER_URL env var when set', async () => {
    process.env.CASH_REGISTER_URL = 'http://custom-host:9000/transactions';
    const customService = new StoreStatusService(httpService as any, gateway as any, shopDao as any);
    jest.spyOn(customService as any, 'sleep').mockResolvedValue(undefined);
    const fakeResponse = { data: { transactions: [] } };
    httpService.get.mockReturnValue(of(fakeResponse));

    await customService.getStatusForStore('store_1');

    expect(httpService.get).toHaveBeenCalledWith(
      'http://custom-host:9000/transactions',
      expect.any(Object),
    );
    delete process.env.CASH_REGISTER_URL;
  });

  it('should use POLLING_INTERVAL_MS env var when set', () => {
    process.env.POLLING_INTERVAL_MS = '5000';
    const customService = new StoreStatusService(httpService as any, gateway as any, shopDao as any);

    expect((customService as any).pollingIntervalMs).toBe(5000);
    delete process.env.POLLING_INTERVAL_MS;
  });
});
