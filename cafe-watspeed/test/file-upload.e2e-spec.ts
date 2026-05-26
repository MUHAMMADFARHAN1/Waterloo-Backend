import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import * as path from 'path';
import * as fs from 'fs';

describe('POST /files/upload (e2e)', () => {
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
    ['test-image.png', 'test.txt'].forEach((file) => {
      const filePath = path.join(__dirname, file);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    });

    const uploadDir = path.join(process.cwd(), 'uploads');
    if (fs.existsSync(uploadDir)) {
      fs.readdirSync(uploadDir).forEach((file) => {
        fs.unlinkSync(path.join(uploadDir, file));
      });
    }

    await app.close();
  });

  it('should upload image successfully', async () => {
    const filePath = path.join(__dirname, 'test-image.png');

    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, 'fake image');
    }

    const res = await request(app.getHttpServer())
      .post('/files/upload')
      .attach('file', filePath)
      .expect(201);

    const body = res.body as { message: string; filename: string };
    expect(body.message).toBe('File uploaded successfully');
    expect(body.filename).toBeDefined();
  });

  it('should reject non-image file', async () => {
    const filePath = path.join(__dirname, 'test.txt');
    fs.writeFileSync(filePath, 'not an image');

    await request(app.getHttpServer()).post('/files/upload').attach('file', filePath).expect(400);
  });

  it('should return 400 when no file is attached', async () => {
    await request(app.getHttpServer()).post('/files/upload').expect(400);
  });
});
