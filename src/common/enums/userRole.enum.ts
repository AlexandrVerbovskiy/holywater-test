import { registerEnumType } from '@nestjs/graphql';

export enum Role {
  WRITER = 'Writer',
  MODERATOR = 'Moderator',
  READER = 'Reader',
}

registerEnumType(Role, {
  name: 'Role',
  description: 'Users roles',
});
