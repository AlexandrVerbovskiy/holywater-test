import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { AuthUserGuard } from '../auth/guards/authUser.guard';
import { GraphqlRateLimitGuard } from '../../common/guards/graphql-rate-limit.guard';
import { RateLimit } from '../../common/decorators/rate-limit.decorator';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Mutation(() => User)
  @UseGuards(GraphqlRateLimitGuard)
  @RateLimit(5, 60_000)
  createUser(
    @Args('createUserInput') createUserInput: CreateUserInput,
  ): Promise<User> {
    return this.userService.createUser(createUserInput);
  }

  @Mutation(() => User)
  @UseGuards(AuthUserGuard)
  updateUser(
    @Args('updateUserInput') updateUserInput: UpdateUserInput,
  ): Promise<User> {
    return this.userService.updateUser(updateUserInput);
  }

  @Mutation(() => User)
  @UseGuards(AuthUserGuard)
  removeUser(@Args('id', { type: () => String }) id: string): Promise<User> {
    return this.userService.deleteUser(id);
  }

  @Query(() => User, { name: 'userById' })
  @UseGuards(AuthUserGuard)
  findOneUser(@Args('id', { type: () => String }) id: string): Promise<User> {
    return this.userService.getUser(id);
  }

  @Query(() => [User], { name: 'users' })
  @UseGuards(AuthUserGuard)
  findAllUsers() {
    return this.userService.getUsers();
  }
}
