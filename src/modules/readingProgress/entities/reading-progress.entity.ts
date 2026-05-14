import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseSchema } from '../../baseModule/baseSchema.entity';
import { User } from '../../user/entities/user.entity';
import { Book } from '../../book/entities/book.entity';

@ObjectType()
@Entity('reading_progress')
export class ReadingProgress extends BaseSchema {
  @Column({ type: 'uuid' })
  @Field(() => String)
  readerId: string;

  @Column({ type: 'uuid' })
  @Field(() => String)
  bookId: string;

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  progressPercent: number;

  @Column({ type: 'int', default: 0 })
  @Field(() => Int)
  sessions: number;

  @Column({ type: 'float', nullable: true })
  @Field(() => Float, { nullable: true })
  rating?: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'readerId' })
  reader: User;

  @ManyToOne(() => Book, (book) => book.readingProgresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bookId' })
  book: Book;
}
