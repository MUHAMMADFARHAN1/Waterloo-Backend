import { StoreStatusGateway } from './store-status.gateway';

describe('StoreStatusGateway', () => {
  let gateway: StoreStatusGateway;

  beforeEach(() => {
    gateway = new StoreStatusGateway();
  });

  it('should emit a default update when a client subscribes', () => {
    const client = {
      id: 'client-1',
      join: jest.fn(),
      emit: jest.fn(),
    } as any;

    gateway.handleSubscribeToStoreStatus(client, { storeId: 'store_A' });

    expect(client.join).toHaveBeenCalledWith('store-store_A');
    expect(client.emit).toHaveBeenCalledWith('storeStatusUpdate', {
      storeId: 'store_A',
      status: 'quiet',
      transactionCount: 0,
    });
  });

  it('should broadcast status updates to the correct room', () => {
    const emit = jest.fn();
    const to = jest.fn().mockReturnValue({ emit });
    gateway.server = { to } as any;

    gateway.broadcastStoreStatus('store_A', 'busy', 7);

    expect(to).toHaveBeenCalledWith('store-store_A');
    expect(emit).toHaveBeenCalledWith('storeStatusUpdate', {
      storeId: 'store_A',
      status: 'busy',
      transactionCount: 7,
    });
  });

  it('should broadcast API errors to the correct room', () => {
    const emit = jest.fn();
    const to = jest.fn().mockReturnValue({ emit });
    gateway.server = { to } as any;

    gateway.broadcastApiError('store_B', 'Oops');

    expect(to).toHaveBeenCalledWith('store-store_B');
    expect(emit).toHaveBeenCalledWith('storeStatusError', {
      storeId: 'store_B',
      error: 'Oops',
    });
  });

  it('should log gateway lifecycle events', () => {
    const server = {} as any;
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

    gateway.afterInit(server);
    expect(logSpy).toHaveBeenCalledWith('StoreStatus gateway initialized');

    gateway.handleConnection({ id: 'client-2' } as any);
    expect(logSpy).toHaveBeenCalledWith('Client connected: client-2');

    gateway.handleDisconnect({ id: 'client-2' } as any);
    expect(logSpy).toHaveBeenCalledWith('Client disconnected: client-2');

    logSpy.mockRestore();
  });
});
