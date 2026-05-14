import { Field, Float, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class RecommendedBook {
  @Field(() => String)
  id: string;

  @Field(() => String)
  title: string;

  @Field(() => String)
  author: string;

  @Field(() => String)
  genre: string;

  @Field(() => [String])
  tags: string[];

  @Field(() => Float)
  score: number;
}
