import { JwtModule } from '@nestjs/jwt';
import { Module } from '@nestjs/common';
import { AuthResolver } from './auth.resolver';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { AuthUserGuard } from './guards/authUser.guard';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
    }),
    UserModule,
  ],
  providers: [AuthService, AuthResolver, AuthUserGuard],
  exports: [AuthUserGuard],
})
export class AuthModule {}
