import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { join } from 'node:path';
import hbs from 'hbs';
import { io, Socket } from 'socket.io-client';
import { AppModule } from './../src/app.module';

describe('StoreStatusController (e2e)', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    app.useStaticAssets(join(__dirname, '..', 'public'));
    app.setBaseViewsDir(join(__dirname, '..', 'views'));
    app.setViewEngine('hbs');
    hbs.registerPartials(join(__dirname, '..', 'views', 'partials'));

    // listen on a random port so socket.io clients can connect
    await app.listen(0);
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /store-status should render the store status page', () => {
    return request(app.getHttpServer())
      .get('/store-status')
      .expect(200)
      .expect('Content-Type', /html/)
      .expect((res) => {
        expect(res.text).toContain('Café Busyness Indicator');
        expect(res.text).toContain('data-store-id="store_1"');
        expect(res.text).toContain('data-store-id="store_2"');
        expect(res.text).toContain('store-status.js');
      });
  });

  it('WebSocket: should receive an initial status update on subscription', async () => {
    const address = app.getHttpServer().address() as { port: number };
    const socket: Socket = io(`http://localhost:${address.port}`);

    const update = await new Promise<{ storeId: string; status: string; transactionCount: number }>(
      (resolve, reject) => {
        const timeout = setTimeout(() => {
          socket.disconnect();
          reject(new Error('Timed out waiting for storeStatusUpdate'));
        }, 3000);

        socket.on('connect', () => {
          socket.emit('subscribeToStoreStatus', { storeId: 'store_1' });
        });

        socket.on('storeStatusUpdate', (data) => {
          clearTimeout(timeout);
          socket.disconnect();
          resolve(data as { storeId: string; status: string; transactionCount: number });
        });

        socket.on('connect_error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      },
    );

    expect(update.storeId).toBe('store_1');
    expect(update.status).toBe('quiet');
    expect(update.transactionCount).toBe(0);
  });
});
