import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('ReservationsController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should reserve table', async () => {
    const res = await request(app.getHttpServer())
      .post('/reservations/reserve-table')
      .send({
        shopId: 1,
        tableId: 1,
        customerName: 'Alice',
        reservationTime: new Date().toISOString(),
      })
      .expect(201);

    expect(res.body.id).toBeDefined();
    expect(res.body.customerName).toBe('Alice');
  });

  it('should cancel reservation', async () => {
    const create = await request(app.getHttpServer()).post('/reservations/reserve-table').send({
      shopId: 1,
      tableId: 1,
      customerName: 'Bob',
      reservationTime: new Date().toISOString(),
    });

    const id = create.body.id;

    const res = await request(app.getHttpServer())
      .post(`/reservations/cancel-table/${id}`)
      .send({ reason: 'Changed plans' })
      .expect(201);

    expect(res.body.status).toBe('CANCELLED');
  });

  // ❌ negative
  it('should reject invalid date', () => {
    return request(app.getHttpServer())
      .post('/reservations/reserve-table')
      .send({
        shopId: 1,
        tableId: 1,
        customerName: 'John',
        reservationTime: 'invalid',
      })
      .expect(400);
  });

  it('should return 404 when cancelling a non-existent reservation', () => {
    return request(app.getHttpServer())
      .post('/reservations/cancel-table/999')
      .send({ reason: 'No show' })
      .expect(404);
  });

  it('should reject reservation with missing fields', () => {
    return request(app.getHttpServer())
      .post('/reservations/reserve-table')
      .send({ shopId: 1 })
      .expect(400);
  });
});
