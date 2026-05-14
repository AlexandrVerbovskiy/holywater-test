import { UseGuards } from '@nestjs/common';
import { Resolver, Mutation, Args, Context } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { AuthUserGuard } from './guards/authUser.guard';
import { GraphqlRateLimitGuard } from '../../common/guards/graphql-rate-limit.guard';
import { RateLimit } from '../../common/decorators/rate-limit.decorator';

@Resolver('Auth')
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => String)
  @UseGuards(GraphqlRateLimitGuard)
  @RateLimit(5, 60_000)
  async login(
    @Args('email') email: string,
    @Args('password') password: string,
    @Context() context: any,
  ): Promise<string> {
    const tokenPair = await this.authService.login(email, password);
    const res = context.res;
    res.cookie('session', tokenPair.session, { httpOnly: true });
    return tokenPair.access;
  }

  @Mutation(() => String)
  @UseGuards(GraphqlRateLimitGuard)
  @RateLimit(20, 60_000)
  async refresh(@Context() context: any): Promise<string> {
    const cookies = context.req.cookies.session;
    const tokenPair = await this.authService.refresh(cookies);
    const res = context.res;
    res.cookie('session', tokenPair.session, { httpOnly: true });
    return tokenPair.access;
  }

  @Mutation(() => Boolean)
  @UseGuards(GraphqlRateLimitGuard, AuthUserGuard)
  @RateLimit(30, 60_000)
  logout(@Context() context: any): boolean {
    const res = context.res;
    res.clearCookie('session');
    return true;
  }
}
