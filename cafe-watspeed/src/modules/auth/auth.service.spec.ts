import { AuthService } from './auth.service';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserDto } from 'src/common/dto/user.dto';
import { UserDao } from '../../daos/user.dao';
import type { ApiResponse } from 'src/common/types/api-response';
import { INCORRECT_EMAIL_PASSWORD, USER_NOT_FOUND } from './constants';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

// Note: branch coverage for auth.service.ts does not currently reach 100% — TypeScript compiles
// @Injectable() into __decorate() helpers that Istanbul counts as uncovered branches.
describe('AuthService', () => {
  let service: AuthService;
  let userDao: jest.Mocked<UserDao>;

  const FAKE_HASH = '$2b$10$hashedpassword';

  beforeEach(() => {
    userDao = {
      find: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as any;

    (bcrypt.hash as jest.Mock).mockResolvedValue(FAKE_HASH);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    service = new AuthService(userDao);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should login successfully with a known user', async () => {
    userDao.find.mockResolvedValue({
      name: 'Test User',
      email: 'testUser@example.com',
      password: FAKE_HASH,
    });

    const result: ApiResponse = await service.login({
      email: 'testUser@example.com',
      password: 'password123',
    });

    expect(bcrypt.compare).toHaveBeenCalledWith('password123', FAKE_HASH);
    expect(result).toEqual({ status: 0, data: 'data' });
  });

  it('should throw when email not found', async () => {
    userDao.find.mockResolvedValue(undefined);

    await expect(
      service.login({
        email: 'unknown@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(UnauthorizedException);

    await expect(
      service.login({
        email: 'unknown@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(INCORRECT_EMAIL_PASSWORD);
  });

  it('should throw when password is incorrect', async () => {
    userDao.find.mockResolvedValue({
      name: 'Test User',
      email: 'testUser@example.com',
      password: FAKE_HASH,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      service.login({
        email: 'testUser@example.com',
        password: 'wrongpassword',
      }),
    ).rejects.toThrow(UnauthorizedException);

    await expect(
      service.login({
        email: 'testUser@example.com',
        password: 'wrongpassword',
      }),
    ).rejects.toThrow(INCORRECT_EMAIL_PASSWORD);
  });

  it('should logout successfully with a known user email', async () => {
    userDao.find.mockResolvedValue({
      name: 'Test User',
      email: 'testUser@example.com',
      password: FAKE_HASH,
    });

    const result = await service.logout('testUser@example.com');
    expect(result).toEqual({ status: 0, data: 'data' });
  });

  it('should throw if user not found on logout', async () => {
    userDao.find.mockResolvedValue(undefined);

    await expect(() => service.logout('unknown@example.com')).rejects.toThrow(UnauthorizedException);
    await expect(() => service.logout('unknown@example.com')).rejects.toThrow(USER_NOT_FOUND);
  });

  it('should throw ConflictException if registering with existing email', async () => {
    userDao.find.mockResolvedValue({ email: 'exists@test.com', password: FAKE_HASH, name: 'Exists' });
    await expect(
      service.register({ email: 'exists@test.com', password: 'pass', name: 'Exists' }),
    ).rejects.toThrow(ConflictException);
  });

  it('should handle logout error', async () => {
    userDao.find.mockResolvedValue({ email: 'fail@test.com', password: FAKE_HASH, name: 'Fail' });
    userDao.save.mockRejectedValue(new Error('Logout failed'));
    await expect(service.logout('fail@test.com')).rejects.toThrow('Logout failed');
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userDto: UserDto = {
        name: 'Test user',
        email: 'newuser@example.com',
        password: 'password123',
      };

      userDao.find.mockResolvedValue(undefined);
      userDao.save.mockResolvedValue(undefined as any);

      const result: ApiResponse = await service.register(userDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(userDao.save).toHaveBeenCalledWith(0, { ...userDto, password: FAKE_HASH });
      expect(result).toEqual({ status: 0, data: 'data' });
    });

    it('should not save the plaintext password', async () => {
      const userDto: UserDto = {
        name: 'Test user',
        email: 'newuser@example.com',
        password: 'plaintext',
      };

      userDao.find.mockResolvedValue(undefined);
      userDao.save.mockResolvedValue(undefined as any);

      await service.register(userDto);

      const savedDto = userDao.save.mock.calls[0][1] as UserDto;
      expect(savedDto.password).not.toBe('plaintext');
      expect(savedDto.password).toBe(FAKE_HASH);
    });

    it('should throw ConflictException when email already exists', async () => {
      const userDto: UserDto = {
        name: 'Test user',
        email: 'existing@example.com',
        password: 'password123',
      };

      userDao.find.mockResolvedValue({
        name: 'Existing User',
        email: 'existing@example.com',
        password: FAKE_HASH,
      });

      await expect(service.register(userDto)).rejects.toThrow(ConflictException);
      await expect(service.register(userDto)).rejects.toThrow('Email already exists');
    });

    it('should allow the registered user to login', async () => {
      const userDto: UserDto = {
        name: 'New user',
        email: 'brand-new@example.com',
        password: 'securepass',
      };

      userDao.find.mockResolvedValue(undefined);
      userDao.save.mockResolvedValue(undefined as any);
      await service.register(userDto);

      userDao.find.mockResolvedValue({ ...userDto, password: FAKE_HASH });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      const result = await service.login({
        email: 'brand-new@example.com',
        password: 'securepass',
      });
      expect(result).toEqual({ status: 0, data: 'data' });
    });
  });
});
