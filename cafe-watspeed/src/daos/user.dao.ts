import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { UserDto } from 'src/common/dto/user.dto';

/**
 * Data access object for user persistence.
 * Uses TypeORM repository for PostgreSQL access.
 */
@Injectable()
export class UserDao {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  /**
   * Finds a user by email address.
   * @param email - The user's email.
   * @returns The matching user entity, or `undefined` if not found.
   */
  async find(email: string): Promise<UserEntity | undefined> {
    return (await this.repo.findOneBy({ email })) ?? undefined;
  }

  /**
   * Returns all stored users.
   * @returns An array of all user entities.
   */
  async findAll(): Promise<UserEntity[]> {
    return this.repo.find();
  }

  /**
   * Saves a user. Creates a new entry when `id` is 0, otherwise updates by email.
   * @param id - Use 0 to create a new user, non-zero to update.
   * @param obj - The user DTO to save.
   * @returns The saved user entity.
   */
  async save(id: number, obj: UserDto): Promise<UserEntity> {
    if (id === 0) {
      const entity = this.repo.create({ name: obj.name, email: obj.email, password: obj.password });
      return this.repo.save(entity);
    }
    await this.repo.update({ email: obj.email }, { name: obj.name, password: obj.password });
    const updated = await this.repo.findOneBy({ email: obj.email });
    if (!updated) throw new Error('User not found after update');
    return updated;
  }

  /**
   * Deletes a user by email address.
   * @param email - The email of the user to delete.
   */
  async delete(email: string): Promise<void> {
    await this.repo.delete({ email });
  }
}
