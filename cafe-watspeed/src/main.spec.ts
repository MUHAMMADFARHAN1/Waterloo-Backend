import { NestFactory } from '@nestjs/core';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { bootstrap } from './main';
import { AppModule } from './app.module';
import hbs from 'hbs';

jest.mock('hbs', () => ({
  __esModule: true,
  default: {
    registerPartials: jest.fn(),
  },
}));

describe('Main bootstrap', () => {
  const enableCors = jest.fn();
  const useGlobalFilters = jest.fn();
  const useGlobalPipes = jest.fn();
  const useGlobalInterceptors = jest.fn();
  const get = jest.fn();
  const listen = jest.fn();
  const useStaticAssets = jest.fn();
  const setBaseViewsDir = jest.fn();
  const setViewEngine = jest.fn();
  const getHttpAdapter = jest.fn(() => ({
    getType: jest.fn(() => 'express'),
  }));

  const mockApp = {
    enableCors,
    useGlobalFilters,
    useGlobalPipes,
    useGlobalInterceptors,
    get,
    listen,
    useStaticAssets,
    setBaseViewsDir,
    setViewEngine,
    getHttpAdapter,
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create app, apply validation pipe, and start server', async () => {
    const createSpy = jest
      .spyOn(NestFactory, 'create')
      .mockResolvedValue(mockApp as unknown as INestApplication);

    jest.spyOn(SwaggerModule, 'createDocument').mockReturnValue({} as unknown as OpenAPIObject);
    jest.spyOn(SwaggerModule, 'setup').mockImplementation(() => undefined);

    process.env.PORT = '4000';

    await bootstrap();

    expect(createSpy).toHaveBeenCalledWith(AppModule);
    expect(enableCors).toHaveBeenCalled();
    expect(useGlobalPipes).toHaveBeenCalledWith(expect.any(ValidationPipe));
    expect(useGlobalInterceptors).toHaveBeenCalled();
    expect(useStaticAssets).toHaveBeenCalled();
    expect(setBaseViewsDir).toHaveBeenCalled();
    expect(setViewEngine).toHaveBeenCalledWith('hbs');
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(hbs.registerPartials).toHaveBeenCalled();
    expect(listen).toHaveBeenCalledWith('4000');
  });

  it('should listen on the default port 3000 if process.env.PORT is missing', async () => {
    delete process.env.PORT;

    await bootstrap();

    expect(listen).toHaveBeenCalledWith(3000);
  });
});
