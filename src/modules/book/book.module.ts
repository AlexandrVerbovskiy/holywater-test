import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookService } from './book.service';
import { BookResolver } from './book.resolver';
import { Book } from './entities/book.entity';
import { BookRepository } from './repositories/book.repository';
import { ReadingProgressModule } from '../readingProgress/reading-progress.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { RedisService } from '../../common/redis/redis.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Book]),
    ReadingProgressModule,
    AuthModule,
    UserModule,
  ],
  providers: [BookService, BookResolver, BookRepository, RedisService],
  exports: [BookService],
})
export class BookModule {}
