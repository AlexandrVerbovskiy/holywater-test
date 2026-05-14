import { Args, Context, Int, Query, Resolver } from '@nestjs/graphql';
import { BookService } from './book.service';
import { RecommendedBook } from './entities/recommended-book.object';
import { UseGuards } from '@nestjs/common';
import { AuthUserGuard } from '../auth/guards/authUser.guard';
import { GraphqlRateLimitGuard } from '../../common/guards/graphql-rate-limit.guard';
import { RateLimit } from '../../common/decorators/rate-limit.decorator';

@Resolver(() => RecommendedBook)
export class BookResolver {
  constructor(private readonly bookService: BookService) {}

  @UseGuards(GraphqlRateLimitGuard, AuthUserGuard)
  @RateLimit(20, 60_000)
  @Query(() => [RecommendedBook], { name: 'getRecommendedBooks' })
  getRecommendedBooks(
    @Context() context: any,
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ): Promise<RecommendedBook[]> {
    return this.bookService.getRecommendedBooks(context.req.user.id, limit);
  }
}
