import { ReservationResponseDto } from './reservation.response';

describe('ReservationResponse', () => {
  it('should be defined', () => {
    expect(new ReservationResponseDto()).toBeDefined();
  });
});
