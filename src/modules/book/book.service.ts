import { Injectable } from '@nestjs/common';
import { RecommendedBook } from './entities/recommended-book.object';
import { ReadingProgressRepository } from '../readingProgress/repositories/reading-progress.repository';
import { BookRepository } from './repositories/book.repository';
import { RedisService } from '../../common/redis/redis.service';

const MIN_HISTORY_FOR_PERSONALIZATION = 2;
const RECOMMENDATION_CACHE_TTL_SECONDS = Number(
  process.env.RECOMMENDATION_CACHE_TTL || 120,
);

@Injectable()
export class BookService {
  constructor(
    private readonly bookRepository: BookRepository,
    private readonly readingProgressRepository: ReadingProgressRepository,
    private readonly redisService: RedisService,
  ) {}

  private async getGlobalRecommendedBooks(
    limit = 5,
    readerId: string,
  ): Promise<RecommendedBook[]> {
    return this.readingProgressRepository.findGlobalRecommendedBooks(
      readerId,
      limit,
    );
  }

  async getRecommendedBooks(readerId: string, limit = 5): Promise<RecommendedBook[]> {
    const cacheKey = `books:recommendations:${readerId}:${limit}`;
    const cached = await this.redisService.get<RecommendedBook[]>(cacheKey);

    if (cached) {
      return cached;
    }

    const history = await this.readingProgressRepository.getReaderHistory(readerId);
    if (!history.historyCount) {
      return [];
    }

    if (history.historyCount < MIN_HISTORY_FOR_PERSONALIZATION) {
      const globalRecommendations = await this.getGlobalRecommendedBooks(
        limit,
        readerId,
      );
      await this.redisService.set(
        cacheKey,
        globalRecommendations,
        RECOMMENDATION_CACHE_TTL_SECONDS,
      );
      return globalRecommendations;
    }

    const recommendations = await this.bookRepository.findRecommendedByReaderPreferences(
      readerId,
      limit,
    );
    await this.redisService.set(
      cacheKey,
      recommendations,
      RECOMMENDATION_CACHE_TTL_SECONDS,
    );
    return recommendations;
  }
}
