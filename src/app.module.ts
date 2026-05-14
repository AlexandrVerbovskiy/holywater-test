import { Module } from '@nestjs/common';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { AppConfigModule } from './config/appConfig.module';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { BookModule } from './modules/book/book.module';
import { GraphqlRateLimitGuard } from './common/guards/graphql-rate-limit.guard';
import {
  createComplexityLimitRule,
  createDepthLimitRule,
} from './common/graphql/validation-rules';

const isProd = process.env.NODE_ENV === 'production';
const maxDepth = Number(process.env.GRAPHQL_MAX_DEPTH || 8);
const maxComplexity = Number(process.env.GRAPHQL_MAX_COMPLEXITY || 200);

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      playground: !isProd,
      introspection: !isProd,
      autoSchemaFile: 'schema.gql',
      sortSchema: true,
      context: ({ req, res }) => ({ req, res }),
      validationRules: [
        createDepthLimitRule(maxDepth),
        createComplexityLimitRule(maxComplexity),
      ],
    }),
    AuthModule,
    AppConfigModule,
    DatabaseModule,
    UserModule,
    BookModule,
  ],
  controllers: [],
  providers: [GraphqlRateLimitGuard],
})
export class AppModule {}
