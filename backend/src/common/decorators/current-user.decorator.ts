import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Custom decorator to get current authenticated user
 * Usage: @CurrentUser() user: { userId: string; email: string }
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);


