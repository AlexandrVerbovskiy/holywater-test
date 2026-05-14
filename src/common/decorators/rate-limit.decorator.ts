import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_MAX_KEY = 'rate_limit_max';
export const RATE_LIMIT_WINDOW_MS_KEY = 'rate_limit_window_ms';

export const RateLimit = (max: number, windowMs: number) => {
  return (
    target: object,
    propertyKey?: string | symbol,
    descriptor?: TypedPropertyDescriptor<any>,
  ) => {
    SetMetadata(RATE_LIMIT_MAX_KEY, max)(target, propertyKey, descriptor);
    SetMetadata(RATE_LIMIT_WINDOW_MS_KEY, windowMs)(
      target,
      propertyKey,
      descriptor,
    );
  };
};
