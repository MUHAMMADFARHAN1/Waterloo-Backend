describe('AppDataSource', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    process.env.DB_HOST = 'db-host';
    process.env.DB_PORT = '5432';
    process.env.DB_USERNAME = 'db-user';
    process.env.DB_PASSWORD = 'secret';
    process.env.DB_NAME = 'cafe_watspeed_test';
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should create a TypeORM data source using environment variables', () => {
    const { AppDataSource } = require('./data-source');

    expect(AppDataSource.options.type).toBe('postgres');
    expect(AppDataSource.options.host).toBe('db-host');
    expect(AppDataSource.options.port).toBe(5432);
    expect(AppDataSource.options.username).toBe('db-user');
    expect(AppDataSource.options.password).toBe('secret');
    expect(AppDataSource.options.database).toBe('cafe_watspeed_test');
    expect(AppDataSource.options.entities).toEqual(['src/**/*.entity.ts']);
    expect(AppDataSource.options.migrations).toEqual(['src/migrations/*.ts']);
    expect(AppDataSource.options.synchronize).toBe(false);
  });
});
