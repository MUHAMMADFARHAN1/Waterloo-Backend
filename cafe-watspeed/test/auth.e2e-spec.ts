import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;

  const randomEmail = (label: string) =>
    `${label}-${Date.now()}-${Math.round(Math.random() * 10000)}@example.com`;

  const testUserEmail = randomEmail('auth-signin');
  const testUserPassword = 'password123';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();

    // Create a dedicated test user for sign-in and sign-out tests so the suite
    // is self-contained and does not depend on seed data being present.
    await request(app.getHttpServer()).post('/auth/register').send({
      name: 'Auth Test User',
      email: testUserEmail,
      password: testUserPassword,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/sign-in', () => {
    it('should login successfully with valid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-in')
        .send({ email: testUserEmail, password: testUserPassword })
        .expect(201)
        .expect((res) => {
          expect(res.body.status).toBe(0);
          expect(res.body.data).toBe('data');
        });
    });

    it('should throw UnauthorizedException with invalid credentials - empty credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-in')
        .send({ email: '', password: '' })
        .expect(400)
        .expect((res) => {
          expect(res.body.statusCode).toBe(400);
          expect(Array.isArray(res.body.message)).toBeTruthy();
        });
    });

    it('should return 400 for invalid email format', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-in')
        .send({ email: 'invalid-email', password: 'password123' })
        .expect(400)
        .expect((res) => {
          expect(res.body.statusCode).toBe(400);
          expect(Array.isArray(res.body.message)).toBeTruthy();
        });
    });

    it('should return 400 for short password', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-in')
        .send({ email: 'hatran@test.com', password: '123' })
        .expect(400)
        .expect((res) => {
          expect(res.body.statusCode).toBe(400);
          expect(Array.isArray(res.body.message)).toBeTruthy();
        });
    });

    it('should return 401 when email not found', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-in')
        .send({ email: 'unknown@example.com', password: 'password123' })
        .expect(401)
        .expect((res) => {
          expect(res.body.statusCode).toBe(401);
          expect(typeof res.body.message).toBe('string');
        });
    });

    it('should return 401 when password incorrect', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-in')
        .send({ email: testUserEmail, password: 'wrongpassword' })
        .expect(401)
        .expect((res) => {
          expect(res.body.statusCode).toBe(401);
          expect(typeof res.body.message).toBe('string');
        });
    });
  });

  describe('POST /auth/register', () => {
    it('should register successfully with valid credentials', () => {
      const email = randomEmail('register');

      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ name: 'Test user', email, password: 'password123' })
        .expect(201)
        .expect((res) => {
          expect(res.body.status).toBe(0);
          expect(res.body.data).toBe('data');
        });
    });

    it('should throw exception with invalid registration data - empty credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ name: '', email: '', password: '' })
        .expect(400)
        .expect((res) => {
          expect(res.body.statusCode).toBe(400);
          expect(Array.isArray(res.body.message)).toBeTruthy();
        });
    });
  });

  describe('POST /auth/sign-out', () => {
    it('should sign out successfully with a known user email', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-out')
        .send({ email: testUserEmail })
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe(0);
          expect(res.body.data).toBe('data');
        });
    });

    it('should return 401 when user not found', () => {
      return request(app.getHttpServer())
        .post('/auth/sign-out')
        .send({ email: 'nobody@example.com' })
        .expect(401)
        .expect((res) => {
          expect(res.body.statusCode).toBe(401);
        });
    });

    it('should return 400 when email is missing', () => {
      return request(app.getHttpServer()).post('/auth/sign-out').send({}).expect(400);
    });
  });
});
