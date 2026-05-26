import { validate } from 'class-validator';
import { LoginDto } from './login.dto';

describe('LoginDto', () => {
  describe('valid input', () => {
    it('should pass validation with valid email and password', async () => {
      const dto = new LoginDto();
      dto.email = 'hatran@test.com';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with different valid email domains', async () => {
      const dto = new LoginDto();
      dto.email = 'user@example.com';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with minimum length password (6 chars)', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = '123456';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with longer password', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = 'verylongpassword123456789';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('@IsEmail() validation', () => {
    it('should fail validation with invalid email format (no @)', async () => {
      const dto = new LoginDto();
      dto.email = 'invalidemail.com';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('email');
      expect(error.constraints).toHaveProperty('isEmail');
      // custom message from DTO
      expect(error.constraints.isEmail).toBe('Email must be a valid email address');
    });

    it('should fail validation with invalid email format (no domain)', async () => {
      const dto = new LoginDto();
      dto.email = 'invalid@';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('email');
    });

    it('should fail validation with empty email', async () => {
      const dto = new LoginDto();
      dto.email = '';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('email');
    });

    it('should fail validation when email is missing', async () => {
      const dto = new LoginDto();
      // email is undefined
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('email');
    });
  });

  describe('@MinLength(6) validation', () => {
    it('should fail validation when password is too short (5 chars)', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = '12345';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('password');
      expect(error.constraints).toHaveProperty('minLength');
      // custom message from DTO
      expect(error.constraints.minLength).toBe('Password must be at least 6 characters long');
    });

    it('should fail validation with empty password', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('password');
    });

    it('should fail validation when password is missing', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      // password is undefined

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('password');
    });
  });

  describe('@IsString() validation', () => {
    it('should fail validation when password is not a string (number)', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = 123456 as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const error = errors[0] as any;
      expect(error.property).toBe('password');
      expect(error.constraints).toHaveProperty('isString');
    });
  });

  describe('multiple validation errors', () => {
    it('should fail validation with both email and password invalid', async () => {
      const dto = new LoginDto();
      dto.email = 'invalidemail';
      dto.password = '123';

      const errors = await validate(dto);
      expect(errors.length).toBe(2);
      const properties = errors.map((e) => e.property);
      expect(properties).toContain('email');
      expect(properties).toContain('password');
    });
  });
});
