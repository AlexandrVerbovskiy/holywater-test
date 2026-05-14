import {
  CanActivate,
  ExecutionContext,
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import {
  RATE_LIMIT_MAX_KEY,
  RATE_LIMIT_WINDOW_MS_KEY,
} from '../decorators/rate-limit.decorator';

@Injectable()
export class GraphqlRateLimitGuard implements CanActivate {
  private static readonly hits = new Map<string, number[]>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const gqlCtx = GqlExecutionContext.create(context);
    const req = gqlCtx.getContext().req;
    const info = gqlCtx.getInfo();

    const max =
      this.reflector.getAllAndOverride<number>(RATE_LIMIT_MAX_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 60;

    const windowMs =
      this.reflector.getAllAndOverride<number>(RATE_LIMIT_WINDOW_MS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 60_000;

    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';
    const field = info?.fieldName ?? context.getHandler().name;
    const key = `${ip}:${field}`;
    const now = Date.now();

    const prev = GraphqlRateLimitGuard.hits.get(key) ?? [];
    const active = prev.filter((ts) => now - ts < windowMs);

    if (active.length >= max) {
      throw new HttpException(
        'Too many requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    active.push(now);
    GraphqlRateLimitGuard.hits.set(key, active);
    return true;
  }
}
