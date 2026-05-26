import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserDao } from './user.dao';
import { UserEntity } from '../entities/user.entity';

describe('UserDao', () => {
  let dao: UserDao;
  let repo: jest.Mocked<Repository<UserEntity>>;

  beforeEach(async () => {
    const mockRepo = {
      findOneBy: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [UserDao, { provide: getRepositoryToken(UserEntity), useValue: mockRepo }],
    }).compile();

    dao = module.get<UserDao>(UserDao);
    repo = module.get(getRepositoryToken(UserEntity));
  });

  it('should be defined', () => {
    expect(dao).toBeDefined();
  });

  describe('find', () => {
    it('should find a user by email', async () => {
      const entity = { id: 1, name: 'Test User', email: 'test@example.com', password: 'pass' };
      repo.findOneBy.mockResolvedValue(entity as UserEntity);

      const user = await dao.find('test@example.com');

      expect(user).toBeDefined();
      expect(user?.name).toBe('Test User');
      expect(repo.findOneBy).toHaveBeenCalledWith({ email: 'test@example.com' });
    });

    it('should return undefined if user not found', async () => {
      repo.findOneBy.mockResolvedValue(undefined);
      const user = await dao.find('notfound@example.com');
      expect(user).toBeUndefined();
    });

    it('should return undefined for unknown email', async () => {
      repo.findOneBy.mockResolvedValue(null);

      const user = await dao.find('unknown@example.com');

      expect(user).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const entities = [{ id: 1, name: 'User 1', email: 'u1@example.com', password: 'p1' }];
      repo.find.mockResolvedValue(entities as UserEntity[]);

      const users = await dao.findAll();

      expect(users.length).toBe(1);
      expect(users[0].email).toBe('u1@example.com');
    });
  });

  describe('save', () => {
    it('should create a new user when id is 0', async () => {
      const userDto = { name: 'New User', email: 'new@example.com', password: 'pass' };
      repo.create.mockReturnValue({ id: 0, ...userDto } as UserEntity);
      repo.save.mockResolvedValue({ id: 1, ...userDto } as UserEntity);

      const result = await dao.save(0, userDto);

      expect(result.email).toBe('new@example.com');
      expect(repo.create).toHaveBeenCalled();
      expect(repo.save).toHaveBeenCalled();
    });

    it('should update an existing user when id is non-zero', async () => {
      const userDto = { name: 'Updated', email: 'test@example.com', password: 'newpass' };
      repo.update.mockResolvedValue({} as any);
      // Mock findOneBy to return the updated user entity after update
      repo.findOneBy.mockResolvedValue({ id: 1, ...userDto } as UserEntity);

      const result = await dao.save(1, userDto);

      expect(result.name).toBe('Updated');
      expect(repo.update).toHaveBeenCalledWith(
        { email: 'test@example.com' },
        { name: 'Updated', password: 'newpass' },
      );
    });

    it('should throw if user not found after update', async () => {
      const userDto = { name: 'Updated', email: 'test@example.com', password: 'newpass' };
      repo.update.mockResolvedValue({} as any);
      repo.findOneBy.mockResolvedValue(null);

      await expect(dao.save(1, userDto)).rejects.toThrow('User not found after update');
    });
  });

  describe('delete', () => {
    it('should delete a user by email', async () => {
      repo.delete.mockResolvedValue({} as any);

      await dao.delete('test@example.com');

      expect(repo.delete).toHaveBeenCalledWith({ email: 'test@example.com' });
    });
  });
});
