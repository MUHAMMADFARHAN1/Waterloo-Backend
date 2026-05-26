import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { join } from 'node:path';
import hbs from 'hbs';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();

    // Configure view engine for testing
    app.useStaticAssets(join(__dirname, '..', 'public'));
    app.setBaseViewsDir(join(__dirname, '..', 'views'));
    app.setViewEngine('hbs');
    hbs.registerPartials(join(__dirname, '..', 'views', 'partials'));

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET / should render the home page', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /html/)
      .expect((res) => {
        expect(res.text).toContain('Café WatSPEED');
        expect(res.text).toContain('Welcome to Café WatSPEED');
      });
  });

  it('GET /franchise/calculator should render the franchise calculator page', () => {
    return request(app.getHttpServer())
      .get('/franchise/calculator')
      .expect(200)
      .expect('Content-Type', /html/)
      .expect((res) => {
        expect(res.text).toContain('Franchise Profit Calculator');
        expect(res.text).toContain('nCustomers');
        expect(res.text).toContain('size');
        expect(res.text).toContain('cost');
        expect(res.text).toContain('calculate');
        expect(res.text).toContain('franchise-calculator.js');
      });
  });
});
