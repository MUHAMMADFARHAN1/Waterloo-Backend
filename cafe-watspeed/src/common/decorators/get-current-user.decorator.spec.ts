import { ExecutionContext } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { GetCurrentUser } from './get-current-user.decorator';

function getParamDecoratorFactory(decorator: Function) {
  class TestClass {
    test(@decorator() _value: string) {}
  }
  const args = Reflect.getMetadata(ROUTE_ARGS_METADATA, TestClass, 'test');
  return args[Object.keys(args)[0]].factory;
}

describe('GetCurrentUser', () => {
  it('should extract email from request.user', () => {
    const factory = getParamDecoratorFactory(GetCurrentUser);

    const mockContext = {
      switchToHttp: () => ({
        getRequest: () => ({
          user: { email: 'test@example.com' },
        }),
      }),
    } as ExecutionContext;

    const result = factory(undefined, mockContext);
    expect(result).toBe('test@example.com');
  });
});
