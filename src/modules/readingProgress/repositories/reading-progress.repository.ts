import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CrudRepository } from '../../baseModule/base.repository';
import { ReadingProgress } from '../entities/reading-progress.entity';
import { RecommendedBook } from '../../book/entities/recommended-book.object';
import { buildEngagementScoreSql } from '../../../common/recommendation/recommendation-scoring.helper';

@Injectable()
export class ReadingProgressRepository extends CrudRepository<ReadingProgress> {
  constructor(
    @InjectRepository(ReadingProgress)
    repository: Repository<ReadingProgress>,
  ) {
    super(repository);
  }

  async getReaderHistory(
    readerId: string,
  ): Promise<{ historyCount: number }> {
    const [row] = await this.repository.query(
      `
      SELECT
        COUNT(*) AS "historyCount"
      FROM reading_progress rp
      WHERE rp."readerId" = $1
        AND rp."deletedAt" IS NULL
      `,
      [readerId],
    );

    return {
      historyCount: row?.historyCount ?? 0,
    };
  }

  async findGlobalRecommendedBooks(
    readerId: string,
    limit: number,
  ): Promise<RecommendedBook[]> {
    const scoreSql = buildEngagementScoreSql('rp');
    const rows = await this.repository.query(
      `
      SELECT
        b."id",
        b."title",
        b."author",
        b."genre",
        b."tags",
        SUM(${scoreSql}) AS "score"
      FROM reading_progress rp
      JOIN book b ON b."id" = rp."bookId"
      WHERE rp."deletedAt" IS NULL
        AND b."deletedAt" IS NULL
        AND NOT EXISTS (
          SELECT 1
          FROM reading_progress my_rp
          WHERE my_rp."readerId" = $1
            AND my_rp."bookId" = b."id"
            AND my_rp."deletedAt" IS NULL
        )
      GROUP BY b."id", b."title", b."author", b."genre", b."tags"
      HAVING SUM(${scoreSql}) > 0
      ORDER BY "score" DESC
      LIMIT $2
      `,
      [readerId, limit],
    );

    return rows.map((row) => ({
      ...row,
      score: Number(row.score),
    }));
  }
}
