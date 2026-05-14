import { MigrationInterface, QueryRunner } from 'typeorm';

export class BooksAndReadingProgress1760095000000
  implements MigrationInterface
{
  name = 'BooksAndReadingProgress1760095000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "book" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "title" character varying NOT NULL, "author" character varying NOT NULL, "genre" character varying NOT NULL, "tags" text array NOT NULL DEFAULT '{}', CONSTRAINT "PK_a3afef72ec8f80e6e5c310b28a4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "reading_progress" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "readerId" uuid NOT NULL, "bookId" uuid NOT NULL, "progressPercent" double precision NOT NULL DEFAULT '0', "sessions" integer NOT NULL DEFAULT '0', "rating" double precision, CONSTRAINT "PK_76d5d066de65556df78b5d79e44" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "reading_progress" ADD CONSTRAINT "FK_reading_progress_reader" FOREIGN KEY ("readerId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reading_progress" ADD CONSTRAINT "FK_reading_progress_book" FOREIGN KEY ("bookId") REFERENCES "book"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "reading_progress" DROP CONSTRAINT "FK_reading_progress_book"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reading_progress" DROP CONSTRAINT "FK_reading_progress_reader"`,
    );
    await queryRunner.query(`DROP TABLE "reading_progress"`);
    await queryRunner.query(`DROP TABLE "book"`);
  }
}
