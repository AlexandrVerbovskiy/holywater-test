import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';

export class SeedReadersBooksProgress1760096000000
  implements MigrationInterface
{
  name = 'SeedReadersBooksProgress1760096000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    if(!process.env.SEED_USERS_PASS){
      throw new Error('SEED_USERS_PASS is not defined');
    }

    const defaultPasswordHash = await bcrypt.hash(process.env.SEED_USERS_PASS, 10);

    await queryRunner.query(`
      INSERT INTO "user" ("id", "firstName", "lastName", "email", "password", "status", "role")
      VALUES
        ('11111111-1111-4111-8111-111111111111', 'Alex', 'Reader', 'alex.reader@example.com', '${defaultPasswordHash}', true, 'Reader'),
        ('22222222-2222-4222-8222-222222222222', 'Maria', 'Booker', 'maria.booker@example.com', '${defaultPasswordHash}', true, 'Reader'),
        ('33333333-3333-4333-8333-333333333333', 'John', 'Page', 'john.page@example.com', '${defaultPasswordHash}', true, 'Reader')
      ON CONFLICT ("email") DO NOTHING;
    `);

    await queryRunner.query(`
      INSERT INTO "book" ("id", "title", "author", "genre", "tags")
      VALUES
        ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'Clean Architecture', 'Robert C. Martin', 'Software Engineering', ARRAY['architecture','backend','clean-code']::text[]),
        ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'Software Engineering', ARRAY['distributed-systems','databases','architecture']::text[]),
        ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'The Pragmatic Programmer', 'Andrew Hunt', 'Software Engineering', ARRAY['clean-code','career','best-practices']::text[]),
        ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 'Deep Work', 'Cal Newport', 'Productivity', ARRAY['focus','habits','career']::text[]),
        ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5', 'Refactoring', 'Martin Fowler', 'Software Engineering', ARRAY['clean-code','architecture','best-practices']::text[]),
        ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', 'Atomic Habits', 'James Clear', 'Productivity', ARRAY['habits','self-improvement','focus']::text[])
      ON CONFLICT ("id") DO NOTHING;
    `);

    await queryRunner.query(`
      INSERT INTO "reading_progress" ("id", "readerId", "bookId", "progressPercent", "sessions", "rating")
      VALUES
        ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 92, 14, 5),
        ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 81, 11, 4),
        ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 27, 3, NULL),
        ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb4', '22222222-2222-4222-8222-222222222222', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', 88, 12, 5),
        ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb5', '22222222-2222-4222-8222-222222222222', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 73, 8, 4),
        ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb6', '33333333-3333-4333-8333-333333333333', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 18, 1, NULL)
      ON CONFLICT ("id") DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "reading_progress"
      WHERE "id" IN (
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb4',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb5',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb6'
      );
    `);

    await queryRunner.query(`
      DELETE FROM "book"
      WHERE "id" IN (
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6'
      );
    `);

    await queryRunner.query(`
      DELETE FROM "user"
      WHERE "id" IN (
        '11111111-1111-4111-8111-111111111111',
        '22222222-2222-4222-8222-222222222222',
        '33333333-3333-4333-8333-333333333333'
      );
    `);
  }
}
