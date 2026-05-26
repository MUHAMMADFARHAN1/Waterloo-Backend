import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Sign-out (e2e)', () => {
  let app: INestApplication;

  const randomEmail = (label: string) =>
    `${label}-${Date.now()}-${Math.round(Math.random() * 10000)}@example.com`;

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

  it('full flow: register → sign-in → sign-out', async () => {
    const user = {
      name: 'E2E User',
      email: randomEmail('signout'),
      password: 'password123',
    };

    // 1. Register
    await request(app.getHttpServer()).post('/auth/register').send(user).expect(201);

    // 2. Sign in
    await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email: user.email, password: user.password })
      .expect(201);

    // 3. Sign out
    const res = await request(app.getHttpServer())
      .post('/auth/sign-out')
      .send({ email: user.email })
      .expect(200);

    expect((res.body as { status: number }).status).toBe(0);
    expect((res.body as { data: string }).data).toBe('data');
  });

  it('sign-out without prior sign-in', async () => {
    const email = randomEmail('signout-no-signin');
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'No SignIn User', email, password: 'password123' })
      .expect(201);

    const res = await request(app.getHttpServer())
      .post('/auth/sign-out')
      .send({ email })
      .expect(200);

    expect((res.body as { status: number }).status).toBe(0);
  });

  it('should return 401 when signing out a non-existent user', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/sign-out')
      .send({ email: 'ghost@example.com' })
      .expect(401);

    expect((res.body as { statusCode: number }).statusCode).toBe(401);
  });

  it('should return 400 when email is missing from request body', async () => {
    await request(app.getHttpServer()).post('/auth/sign-out').send({}).expect(400);
  });

  it('should return 400 when email is empty string', async () => {
    await request(app.getHttpServer()).post('/auth/sign-out').send({ email: '' }).expect(400);
  });
});
