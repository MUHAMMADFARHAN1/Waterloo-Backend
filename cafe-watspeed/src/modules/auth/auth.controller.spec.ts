import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException } from '@nestjs/common';
import { UserDto } from 'src/common/dto/user.dto';
import { LogoutDto } from './dto/logout.dto';
import type { ApiResponse } from 'src/common/types/api-response';

// Note: branch coverage for auth.controller.ts does not currently reach 100% — TypeScript compiles
// NestJS decorators (@Controller, @Post, etc.) into __decorate() helpers that Istanbul counts as uncovered branches.
describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    login: jest.fn(),
    register: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should call authService.login and return success', () => {
      const loginDto = {
        email: 'hatran@test.com',
        password: 'password123',
      };

      mockAuthService.login.mockReturnValue({
        status: 'success',
        message: 'Login successful',
      });

      const result = controller.login(loginDto);

      expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toEqual({
        status: 'success',
        message: 'Login successful',
      });
    });

    it('should throw UnauthorizedException when credentials are invalid', () => {
      const loginDto = {
        email: 'invalid@test.com',
        password: 'wrongpassword',
      };

      mockAuthService.login.mockImplementation(() => {
        throw new UnauthorizedException('Invalid credentials');
      });

      expect(() => controller.login(loginDto)).toThrow(UnauthorizedException);
      expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
    });

    it('should handle different email formats', () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      mockAuthService.login.mockReturnValue({
        status: 'success',
        message: 'Login successful',
      });

      controller.login(loginDto);

      expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
    });

    it('should handle different password lengths', () => {
      const loginDto = {
        email: 'hatran@test.com',
        password: 'longpasswordstring12345',
      };

      mockAuthService.login.mockReturnValue({
        status: 'success',
        message: 'Login successful',
      });

      controller.login(loginDto);

      expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
    });

    it('should propagate service errors to the caller', () => {
      mockAuthService.login.mockImplementation(() => {
        throw new Error('service fail');
      });
      expect(() => controller.login({} as any)).toThrow('service fail');
      expect(mockAuthService.login).toHaveBeenCalled();
    });
  });

  describe('register', () => {
    it('should call service.register and return a response', () => {
      const userDto: UserDto = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      };
      const expectedResponse: ApiResponse = {
        status: 0,
        data: 'data',
      };

      mockAuthService.register.mockReturnValue(expectedResponse);

      const result = controller.register(userDto);

      expect(mockAuthService.register).toHaveBeenCalledTimes(1);
      expect(mockAuthService.register).toHaveBeenCalledWith(userDto);
      expect(result).toBe(expectedResponse);
    });

    it('should throw error if registration fails', async () => {
      const userDto = { email: 'exists@test.com', password: 'pass', name: 'Exists' };
      mockAuthService.register.mockRejectedValue(new Error('Duplicate'));
      await expect(controller.register(userDto)).rejects.toThrow('Duplicate');
    });
  });
});

describe('AuthController logout', () => {
  let controller: AuthController;
  let authService: AuthService;
  const mockAuthService = {
    logout: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();
    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('should call authService.logout with email and return result', () => {
    const email = 'test@example.com';
    const result: ApiResponse = { status: 0, data: 'data' };

    const dto = new LogoutDto();
    dto.email = email;

    mockAuthService.logout.mockReturnValue(result);

    expect(controller.logout(dto)).toEqual(result);
    expect(authService.logout).toHaveBeenCalledWith(email);
  });

  it('should propagate service errors to the caller', () => {
    const email = 'test@example.com';

    const dto = new LogoutDto();
    dto.email = email;

    mockAuthService.logout.mockImplementation(() => {
      throw new Error('logout fail');
    });

    expect(() => controller.logout(dto)).toThrow('logout fail');
    expect(authService.logout).toHaveBeenCalledWith(email);
  });

  it('should throw error if logout fails', async () => {
    const logoutDto = { email: 'fail@test.com' };
    mockAuthService.logout = jest.fn().mockRejectedValue(new Error('Logout failed'));
    await expect(controller.logout(logoutDto)).rejects.toThrow('Logout failed');
  });
});
