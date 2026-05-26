import { PickType } from '@nestjs/swagger';
import { UserDto } from 'src/common/dto/user.dto';

/**
 * Data Transfer Object (DTO) for login requests.
 */
export class LoginDto extends PickType(UserDto, ['email', 'password']) {}
