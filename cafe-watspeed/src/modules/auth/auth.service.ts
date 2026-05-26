import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { ApiResponse } from '../../common/types/api-response';
import { UserDto } from 'src/common/dto/user.dto';
import { UserDao } from '../../daos/user.dao';
import { INCORRECT_EMAIL_PASSWORD, USER_NOT_FOUND } from './constants';

const SALT_ROUNDS = 10;

/**
 * Authentication service responsible for handling user login and related operations.
 * Stateless: delegates persistence to UserDao.
 */
@Injectable()
export class AuthService {
  constructor(private readonly userDao: UserDao) {}

  /**
   * Registers a new user.
   *
   * @param userDto - The user registration data
   * @returns Success message
   */
  async register(userDto: UserDto): Promise<ApiResponse> {
    const existing = await this.userDao.find(userDto.email);
    if (existing) {
      throw new ConflictException('Email already exists');
    }

    const hashed = await bcrypt.hash(userDto.password, SALT_ROUNDS);
    await this.userDao.save(0, { ...userDto, password: hashed });

    return {
      status: 0,
      data: 'data',
    };
  }

  /**
   * Handles user login by validating credentials and returning a response.
   * @param loginDto
   * @returns Authentication result
   * @throws UnauthorizedException when credentials are invalid
   */
  async login(loginDto: LoginDto): Promise<ApiResponse> {
    const { email, password } = loginDto;
    const user = await this.userDao.find(email);

    if (!user) {
      throw new UnauthorizedException(INCORRECT_EMAIL_PASSWORD);
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      throw new UnauthorizedException(INCORRECT_EMAIL_PASSWORD);
    }

    return {
      status: 0,
      data: 'data',
    };
  }

  /**
   * Handles user logout.
   *
   * In a real application this would invalidate the user's session or JWT token.
   *
   * @param email - The email of the user logging out
   * @returns ApiResponse indicating success or failure
   */
  async logout(email: string): Promise<ApiResponse> {
    const user = await this.userDao.find(email);

    if (!user) {
      throw new UnauthorizedException(USER_NOT_FOUND);
    }
    // user.id may be undefined, default to 0 for new users
    await this.userDao.save(user.id ?? 0, user);

    return {
      status: 0,
      data: 'data',
    };
  }
}
