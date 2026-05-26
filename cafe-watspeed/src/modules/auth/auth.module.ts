import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserDao } from '../../daos/user.dao';
import { UserEntity } from '../../entities/user.entity';

/**
 * Authentication module responsible for handling authentication-related operations such as user login.
 */
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [AuthController],
  providers: [AuthService, UserDao],
})
export class AuthModule {}
