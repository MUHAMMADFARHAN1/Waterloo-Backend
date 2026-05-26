import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '../../common/types/jwt-payload';

export const GetCurrentUser = createParamDecorator(
  (_: undefined, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<{ user: JwtPayload }>();
    const { email: id } = request.user;
    return id;
  },
);
