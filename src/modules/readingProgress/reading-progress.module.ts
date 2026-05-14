import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReadingProgress } from './entities/reading-progress.entity';
import { ReadingProgressRepository } from './repositories/reading-progress.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ReadingProgress])],
  providers: [ReadingProgressRepository],
  exports: [ReadingProgressRepository],
})
export class ReadingProgressModule {}
