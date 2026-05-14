import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CrudRepository } from '../../baseModule/base.repository';
import { Book } from '../entities/book.entity';
import { RecommendedBook } from '../entities/recommended-book.object';
import { buildEngagementScoreSql } from '../../../common/recommendation/recommendation-scoring.helper';

const TOP_ENGAGED_LIMIT = 100;

@Injectable()
export class BookRepository extends CrudRepository<Book> {
  constructor(
    @InjectRepository(Book)
    repository: Repository<Book>,
  ) {
    super(repository);
  }

  private async findTopEngagedBookIds(readerId: string): Promise<string[]> {
    const scoreSql = buildEngagementScoreSql('rp');
    const rows = await this.repository.query(
      `
      SELECT rp."bookId"
      FROM reading_progress rp
      WHERE rp."readerId" = $1
        AND rp."deletedAt" IS NULL
      ORDER BY (${scoreSql}) DESC
      LIMIT ${TOP_ENGAGED_LIMIT}
      `,
      [readerId],
    );

    return rows.map((row) => row.bookId);
  }

  private async getPreferenceVectors(
    engagedBookIds: string[],
  ): Promise<{ genres: string[]; authors: string[]; tags: string[] }> {
    if (!engagedBookIds.length) {
      return { genres: [], authors: [], tags: [] };
    }

    const [row] = await this.repository.query(
      `
      SELECT
        COALESCE(ARRAY_AGG(DISTINCT b."genre"), '{}'::text[]) AS "genres",
        COALESCE(ARRAY_AGG(DISTINCT b."author"), '{}'::text[]) AS "authors",
        COALESCE(ARRAY_AGG(DISTINCT tag), '{}'::text[]) AS "tags"
      FROM book b
      LEFT JOIN LATERAL UNNEST(b."tags") AS tag ON true
      WHERE b."id" = ANY($1::uuid[])
        AND b."deletedAt" IS NULL
      `,
      [engagedBookIds],
    );

    return {
      genres: row?.genres ?? [],
      authors: row?.authors ?? [],
      tags: row?.tags ?? [],
    };
  }

  private async findByPreferenceVectors(
    readerId: string,
    limit: number,
    preferences: { genres: string[]; authors: string[]; tags: string[] },
  ): Promise<RecommendedBook[]> {
    const rows = await this.repository.query(
      `
      WITH scored AS (
        SELECT
          b."id",
          b."title",
          b."author",
          b."genre",
          b."tags",
          (
            CASE WHEN b."genre" = ANY($2::text[]) THEN 3 ELSE 0 END
            + CASE WHEN b."author" = ANY($3::text[]) THEN 2 ELSE 0 END
            + (
              SELECT COUNT(*)::float
              FROM UNNEST(b."tags") bt
              WHERE bt = ANY($4::text[])
            ) * 1.5
          ) AS "score"
        FROM book b
        WHERE b."deletedAt" IS NULL
          AND NOT EXISTS (
            SELECT 1
            FROM reading_progress my_rp
            WHERE my_rp."readerId" = $1
              AND my_rp."bookId" = b."id"
              AND my_rp."deletedAt" IS NULL
          )
      )
      SELECT *
      FROM scored
      WHERE "score" > 0
      ORDER BY "score" DESC
      LIMIT $5
      `,
      [
        readerId,
        preferences.genres,
        preferences.authors,
        preferences.tags,
        limit,
      ],
    );

    return rows.map((row) => ({
      ...row,
      score: Number(row.score),
    }));
  }

  async findRecommendedByReaderPreferences(
    readerId: string,
    limit: number,
  ): Promise<RecommendedBook[]> {
    const engagedBookIds = await this.findTopEngagedBookIds(readerId);
    const preferences = await this.getPreferenceVectors(engagedBookIds);
    return this.findByPreferenceVectors(readerId, limit, preferences);
  }
}
