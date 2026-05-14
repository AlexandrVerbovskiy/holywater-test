import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, OneToMany } from 'typeorm';
import { BaseSchema } from '../../baseModule/baseSchema.entity';
import { ReadingProgress } from '../../readingProgress/entities/reading-progress.entity';

@ObjectType()
@Entity('book')
export class Book extends BaseSchema {
  @Column({ type: 'varchar', nullable: false })
  @Field(() => String)
  title: string;

  @Column({ type: 'varchar', nullable: false })
  @Field(() => String)
  author: string;

  @Column({ type: 'varchar', nullable: false })
  @Field(() => String)
  genre: string;

  @Column({ type: 'text', array: true, default: '{}' })
  @Field(() => [String])
  tags: string[];

  @OneToMany(() => ReadingProgress, (readingProgress) => readingProgress.book)
  readingProgresses: ReadingProgress[];
}
