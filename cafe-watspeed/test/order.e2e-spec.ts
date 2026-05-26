import type { Server } from 'http';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { MenuItemEntity } from '../src/entities/menu-item.entity';
import { StoreStatusService } from '../src/services/store-status.service';
import { CoffeeType } from '../src/domain/enum/coffee-type.enum';
import { CoffeeSize } from '../src/domain/enum/coffee-size.enum';

interface OrderResponse {
  id: number;
  items: Array<{ type: string; size: string }>;
  status: string;
}

describe('OrderController (e2e - REAL DB)', () => {
  let app: INestApplication;
  let httpServer: Server;
  let menuRepo: Repository<MenuItemEntity>;
  let dataSource: DataSource;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(StoreStatusService)
      .useValue({ onModuleInit: jest.fn() })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    httpServer = app.getHttpServer() as Server;
    menuRepo = moduleFixture.get(getRepositoryToken(MenuItemEntity));
    dataSource = moduleFixture.get(DataSource);

    await dataSource.query('DELETE FROM order_items');
    await dataSource.query('DELETE FROM orders');
    await dataSource.query('DELETE FROM menu_items');

    await menuRepo.save([
      { type: CoffeeType.REGULAR, size: CoffeeSize.SMALL, price: 2.5 },
      { type: CoffeeType.REGULAR, size: CoffeeSize.MEDIUM, price: 3.0 },
      { type: CoffeeType.ESPRESSO, size: CoffeeSize.MEDIUM, price: 2.8 },
      { type: CoffeeType.AMERICANO, size: CoffeeSize.LARGE, price: 3.5 },
    ]);
  });

  afterEach(async () => {
    await app.close();
  });

  it('should create order with single item', async () => {
    const res = await request(httpServer)
      .post('/order')
      .send({
        shopId: 1,
        items: [{ type: 'Regular', size: 'Medium' }],
        pickupTime: '10:30',
      })
      .expect(201);

    const body = res.body as OrderResponse;
    expect(body.id).toBeDefined();
    expect(body.items.length).toBe(1);
  });

  it('should modify specific item by index', async () => {
    const create = await request(httpServer)
      .post('/order')
      .send({
        shopId: 1,
        items: [
          { type: 'Regular', size: 'Small' },
          { type: 'Espresso', size: 'Medium' },
        ],
        pickupTime: '10:30',
      });

    const { id } = create.body as OrderResponse;

    const res = await request(httpServer)
      .patch(`/order/modify/${id}/items/0`)
      .send({ type: 'Americano', size: 'Large' })
      .expect(200);

    expect((res.body as OrderResponse).items[0].type).toBe('Americano');
  });

  it('should cancel order', async () => {
    const create = await request(httpServer)
      .post('/order')
      .send({
        shopId: 1,
        items: [{ type: 'Regular', size: 'Small' }],
        pickupTime: '10:30',
      });

    const { id } = create.body as OrderResponse;

    const res = await request(httpServer).post(`/order/cancel/${id}`).expect(201);

    expect((res.body as OrderResponse).status).toBe('CANCELLED');
  });

  it('should export orders as Excel file', async () => {
    await request(httpServer)
      .post('/order')
      .send({
        shopId: 1,
        items: [{ type: 'Regular', size: 'Medium' }],
        pickupTime: '10:30',
      });

    const res = await request(httpServer)
      .get('/order/export')
      .query({ startDate: '2020-01-01', endDate: '2100-01-01' })
      .expect(200);

    expect(res.headers['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    expect(res.headers['content-disposition']).toContain('attachment');
    expect(Number(res.headers['content-length'])).toBeGreaterThan(0);
  });

  it('should reject invalid coffee type', () => {
    return request(httpServer)
      .post('/order')
      .send({ shopId: 1, items: [{ type: 'INVALID', size: 'Medium' }], pickupTime: '10:30' })
      .expect(400);
  });

  it('should return 404 for non-existent order', () => {
    return request(httpServer)
      .patch('/order/modify/999')
      .send({ items: [{ type: 'Espresso', size: 'Large' }] })
      .expect(404);
  });

  it('should return 400 if export query params are missing', () => {
    return request(httpServer).get('/order/export').expect(400);
  });

  describe('GET /order/export', () => {
    it('should return 400 when startDate is missing', () => {
      return request(httpServer).get('/order/export?endDate=2025-12-31').expect(400);
    });

    it('should return 400 when endDate is missing', () => {
      return request(httpServer).get('/order/export?startDate=2025-01-01').expect(400);
    });

    it('should return xlsx file with correct content type', async () => {
      const today = new Date().toISOString().slice(0, 10);
      const res = await request(httpServer)
        .get(`/order/export?startDate=${today}&endDate=${today}`)
        .expect(200);

      expect(res.headers['content-type']).toContain(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
    });

    it('should include filename with date range and 9-digit timestamp in Content-Disposition', async () => {
      const res = await request(httpServer)
        .get('/order/export?startDate=2025-01-01&endDate=2025-01-31')
        .expect(200);

      expect(res.headers['content-disposition']).toMatch(
        /filename=orders_2025-01-01_to_2025-01-31_\d{9}\.xlsx/,
      );
    });

    it('should work when startDate equals endDate (same-day export)', async () => {
      const today = new Date().toISOString().slice(0, 10);

      await request(httpServer)
        .post('/order')
        .send({ shopId: 1, items: [{ type: 'Regular', size: 'Small' }], pickupTime: '10:00' });

      const res = await request(httpServer)
        .get(`/order/export?startDate=${today}&endDate=${today}`)
        .expect(200);

      expect(res.headers['content-type']).toContain(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
    });

    it('should accept all optional filters without error', async () => {
      const today = new Date().toISOString().slice(0, 10);
      return request(httpServer)
        .get(
          `/order/export?startDate=${today}&endDate=${today}&productType=Regular&productSize=Small&shopId=1`,
        )
        .expect(200);
    });

    it('should return unique filenames on consecutive exports of the same range', async () => {
      const url = '/order/export?startDate=2025-01-01&endDate=2025-01-31';

      const res1 = await request(httpServer).get(url);
      await new Promise((r) => setTimeout(r, 5));
      const res2 = await request(httpServer).get(url);

      expect(res1.headers['content-disposition']).not.toBe(res2.headers['content-disposition']);
    });

    it('should include cancelled orders in the export', async () => {
      const today = new Date().toISOString().slice(0, 10);

      const create = await request(httpServer)
        .post('/order')
        .send({
          shopId: 1,
          items: [{ type: 'Regular', size: 'Medium' }],
          pickupTime: '11:00',
        });
      const { id } = create.body as OrderResponse;
      await request(httpServer).post(`/order/cancel/${id}`);

      const withCancelled = await request(httpServer)
        .get(`/order/export?startDate=${today}&endDate=${today}`)
        .expect(200);
      const withCancelledSize = Number(withCancelled.headers['content-length']);

      await dataSource.query('DELETE FROM order_items');
      await dataSource.query('DELETE FROM orders');

      const empty = await request(httpServer)
        .get(`/order/export?startDate=${today}&endDate=${today}`)
        .expect(200);

      expect(withCancelledSize).toBeGreaterThan(Number(empty.headers['content-length']));
    });
  });
});
