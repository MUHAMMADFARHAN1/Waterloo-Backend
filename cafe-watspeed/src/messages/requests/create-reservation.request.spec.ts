import { validate } from 'class-validator';
import { CreateReservationRequestDto } from './create-reservation.request.dto';

describe('CreateReservationRequestDto', () => {
  it('should be defined', () => {
    expect(new CreateReservationRequestDto()).toBeDefined();
  });

  it('should pass validation with valid data', async () => {
    const dto = new CreateReservationRequestDto();
    dto.shopId = 1;
    dto.tableId = 2;
    dto.customerName = 'John Doe';
    dto.reservationTime = '2026-03-28T18:00:00.000Z';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if required fields are missing', async () => {
    const dto = new CreateReservationRequestDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if customerName is empty', async () => {
    const dto = new CreateReservationRequestDto();
    dto.shopId = 1;
    dto.tableId = 2;
    dto.customerName = '';
    dto.reservationTime = '2026-03-28T18:00:00.000Z';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if reservationTime is empty', async () => {
    const dto = new CreateReservationRequestDto();
    dto.shopId = 1;
    dto.tableId = 2;
    dto.customerName = 'John Doe';
    dto.reservationTime = '';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if shopId or tableId are not numbers', async () => {
    const dto = new CreateReservationRequestDto();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    (dto as any).shopId = 'invalid';
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    (dto as any).tableId = 'invalid';
    dto.customerName = 'John Doe';
    dto.reservationTime = '2026-03-28T18:00:00.000Z';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
