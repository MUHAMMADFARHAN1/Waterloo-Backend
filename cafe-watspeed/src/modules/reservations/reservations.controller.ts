import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ReservationService } from '../../services/reservation.service';
import { CreateReservationRequestDto } from '../../messages/requests/create-reservation.request.dto';
import { CancelReservationRequestDto } from '../../messages/requests/cancel-reservation.request.dto';
import { ReservationResponseDto } from '../../messages/responses/reservation.response';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationService: ReservationService) {}

  @Post('reserve-table')
  reserveTable(@Body() dto: CreateReservationRequestDto): Promise<ReservationResponseDto> {
    return this.reservationService.reserveTable(dto);
  }

  @Post('cancel-table/:reservationId')
  cancelReservation(
    @Param('reservationId', ParseIntPipe) reservationId: number,
    @Body() dto: CancelReservationRequestDto,
  ): Promise<ReservationResponseDto> {
    return this.reservationService.cancelReservation(reservationId, dto);
  }
}
