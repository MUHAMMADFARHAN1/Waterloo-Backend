import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import type { ApiResponse } from '../../common/types/api-response';
import { UserDto } from 'src/common/dto/user.dto';

/**
 * Authentication controller responsible for handling authentication rountes.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Handles user registration requests.
   *
   * Route: POST /users/register
   *
   * @param UserDto - The registration data
   * @returns An object containing status and message
   */
  @Post('register')
  register(@Body() userDto: UserDto): Promise<ApiResponse> {
    return this.authService.register(userDto);
  }

  /**
   * Handles user login requests.
   *
   * Route: POST /auth/sign-in
   *
   * @param loginDto - The login credentials
   * @returns An object containing the status and message of the login attempt
   */
  @Post('sign-in')
  login(@Body() loginDto: LoginDto): Promise<ApiResponse> {
    return this.authService.login(loginDto);
  }

  /**
   * Handles user logout requests.
   *
   * Route: POST /auth/sign-out
   *
   * @param logoutDto - Read logged in user info from token
   * @returns An object containing the status and message of the logout action
   */

  @Post('sign-out')
  @HttpCode(HttpStatus.OK)
  logout(@Body() logoutDto: LogoutDto): Promise<ApiResponse> {
    return this.authService.logout(logoutDto.email);
  }
}
