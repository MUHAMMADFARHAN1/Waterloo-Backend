/**
 * Integration test: cafe-watspeed <-> cash-register
 *
 * Starts a real cash-register HTTP server, then boots the cafe-watspeed app
 * pointing at it. Verifies that the polling service fetches real transaction
 * data and pushes a valid status update through the WebSocket gateway.
 */
import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import * as http from 'node:http';
import hbs from 'hbs';
import { io, Socket } from 'socket.io-client';
import { AppModule } from './../src/app.module';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const cashRegisterApp = require('../../cash-register/index').default as import('express').Express;

describe('Store status integration (cafe-watspeed <-> cash-register)', () => {
  let app: NestExpressApplication;
  let cashRegisterServer: http.Server;

  beforeAll(() => {
    cashRegisterServer = cashRegisterApp.listen(0);
    const { port } = cashRegisterServer.address() as { port: number };
    // Speed up polling to 500 ms so tests don't wait 10 s
    process.env.CASH_REGISTER_URL = `http://localhost:${port}/transactions`;
    process.env.POLLING_INTERVAL_MS = '500';
  });

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    app.useStaticAssets(join(__dirname, '..', 'public'));
    app.setBaseViewsDir(join(__dirname, '..', 'views'));
    app.setViewEngine('hbs');
    hbs.registerPartials(join(__dirname, '..', 'views', 'partials'));

    await app.listen(0);
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => cashRegisterServer.close(() => resolve()));
    delete process.env.CASH_REGISTER_URL;
    delete process.env.POLLING_INTERVAL_MS;
  });

  it('should receive a real status update polled from the cash-register', async () => {
    const { port } = app.getHttpServer().address() as { port: number };
    const socket: Socket = io(`http://localhost:${port}`);

    // The gateway immediately emits an initial quiet/0 event on subscription.
    // The second event comes from the actual poll cycle hitting the real cash-register.
    const polledUpdate = await new Promise<{
      storeId: string;
      status: string;
      transactionCount: number;
    }>((resolve, reject) => {
      let eventCount = 0;

      const timeout = setTimeout(() => {
        socket.disconnect();
        reject(new Error('Timed out waiting for a polled status update from cash-register'));
      }, 5000);

      socket.on('connect', () => {
        socket.emit('subscribeToStoreStatus', { storeId: 'store_1' });
      });

      socket.on('storeStatusUpdate', (data) => {
        eventCount++;
        if (eventCount === 2) {
          clearTimeout(timeout);
          socket.disconnect();
          resolve(data as { storeId: string; status: string; transactionCount: number });
        }
      });

      socket.on('connect_error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });

    expect(polledUpdate.storeId).toBe('store_1');
    expect(['quiet', 'normal', 'busy']).toContain(polledUpdate.status);
    expect(polledUpdate.transactionCount).toBeGreaterThanOrEqual(0);
    expect(polledUpdate.transactionCount).toBeLessThanOrEqual(10);
  });

  it('should correctly classify the transaction count received from cash-register', async () => {
    const { port } = app.getHttpServer().address() as { port: number };
    const socket: Socket = io(`http://localhost:${port}`);

    const polledUpdate = await new Promise<{
      status: string;
      transactionCount: number;
    }>((resolve, reject) => {
      let eventCount = 0;
      const timeout = setTimeout(() => {
        socket.disconnect();
        reject(new Error('Timed out'));
      }, 5000);

      socket.on('connect', () => {
        socket.emit('subscribeToStoreStatus', { storeId: 'store_1' });
      });

      socket.on('storeStatusUpdate', (data: { status: string; transactionCount: number }) => {
        eventCount++;
        if (eventCount === 2) {
          clearTimeout(timeout);
          socket.disconnect();
          resolve(data);
        }
      });

      socket.on('connect_error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });

    const { status, transactionCount } = polledUpdate;
    if (transactionCount <= 2) expect(status).toBe('quiet');
    else if (transactionCount <= 5) expect(status).toBe('normal');
    else expect(status).toBe('busy');
  });
});
