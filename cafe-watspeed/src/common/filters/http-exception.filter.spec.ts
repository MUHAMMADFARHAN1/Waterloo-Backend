import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

const makeHost = (json: jest.Mock) => ({
  switchToHttp: () => ({
    getResponse: () => ({ status: jest.fn().mockReturnValue({ json }) }),
    getRequest: () => ({ method: 'GET', url: '/test' }),
  }),
});

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    jest.spyOn(filter['logger'], 'error').mockImplementation(() => undefined);
  });

  it('maps HttpException to its own status and message', () => {
    const json = jest.fn();
    filter.catch(new HttpException('Not found', HttpStatus.NOT_FOUND), makeHost(json) as any);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }));
  });

  it('maps unknown errors to 500', () => {
    const json = jest.fn();
    filter.catch(new Error('db column missing'), makeHost(json) as any);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 500 }));
  });

  it('includes detail in development (NODE_ENV != production)', () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    const json = jest.fn();
    filter.catch(new Error('db column missing'), makeHost(json) as any);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ detail: 'db column missing' }));
    process.env.NODE_ENV = original;
  });

  it('handles non-Error thrown values (e.g. a plain string)', () => {
    const json = jest.fn();
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    filter.catch('something went wrong', makeHost(json) as any);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 500 }));
  });

  it('omits detail in production', () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const json = jest.fn();
    filter.catch(new Error('db column missing'), makeHost(json) as any);
    const call = json.mock.calls[0][0] as Record<string, unknown>;
    expect(call).not.toHaveProperty('detail');
    process.env.NODE_ENV = original;
  });
});
