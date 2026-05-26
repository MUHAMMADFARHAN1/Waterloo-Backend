import { validate } from 'class-validator';
import { CancelReservationRequestDto } from './cancel-reservation.request.dto';

describe('CancelReservationRequestDto', () => {
  it('should be defined', () => {
    expect(new CancelReservationRequestDto()).toBeDefined();
  });

  it('should pass validation with valid data', async () => {
    const dto = new CancelReservationRequestDto();
    dto.reason = 'Change of plans';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if reason is missing', async () => {
    const dto = new CancelReservationRequestDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if reason is empty', async () => {
    const dto = new CancelReservationRequestDto();
    dto.reason = '';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
