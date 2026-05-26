import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ReservationDao } from '../daos/reservation.dao';
import { ReservationMapper } from '../mappers/reservation.mapper';
import { CreateReservationRequestDto } from '../messages/requests/create-reservation.request.dto';
import { CancelReservationRequestDto } from '../messages/requests/cancel-reservation.request.dto';
import { ReservationResponseDto } from '../messages/responses/reservation.response';
import { TableService } from './table.service';
import { ReservationStatus } from '../domain/enum/reservation-status.enum';

/**
 * Service responsible for reservation-related business logic.
 */
@Injectable()
export class ReservationService {
  constructor(
    private readonly reservationDao: ReservationDao,
    private readonly tableService: TableService,
  ) {}

  /**
   * Creates a new table reservation after validating:
   * 1. The reservation date is valid
   * 2. The reservation is at most 7 days in advance
   * 3. The table exists at the specified shop
   * 4. The table is not already reserved at the requested time
   * @throws BadRequestException if any validation fails
   */
  async reserveTable(dto: CreateReservationRequestDto): Promise<ReservationResponseDto> {
    const reservationDate = new Date(dto.reservationTime);
    const now = new Date();
    const maxAdvanceDate = new Date();
    maxAdvanceDate.setDate(now.getDate() + 7);

    if (Number.isNaN(reservationDate.getTime())) {
      throw new BadRequestException('Invalid reservation date');
    }

    if (reservationDate > maxAdvanceDate) {
      throw new BadRequestException('Reservations can only be made up to one week in advance');
    }

    if (!(await this.tableService.tableExists(dto.shopId, dto.tableId))) {
      throw new BadRequestException('Table does not exist');
    }

    if (!(await this.tableService.isTableAvailable(dto.shopId, dto.tableId, dto.reservationTime))) {
      throw new BadRequestException('Table is already reserved at that time');
    }

    const domain = ReservationMapper.toDomain(dto);
    const entity = ReservationMapper.toEntity(domain);

    const saved = await this.reservationDao.save(0, entity);

    return ReservationMapper.toResponse(ReservationMapper.fromEntity(saved));
  }

  /**
   * Cancels an existing reservation. A cancellation reason is required.
   * @throws NotFoundException if the reservation does not exist
   * @throws BadRequestException if no reason is provided
   */
  async cancelReservation(
    reservationId: number,
    dto: CancelReservationRequestDto,
  ): Promise<ReservationResponseDto> {
    const entity = await this.reservationDao.find(reservationId);

    if (!entity) {
      throw new NotFoundException('Reservation not found');
    }

    if (!dto.reason) {
      throw new BadRequestException('Cancellation reason is required');
    }

    const domain = ReservationMapper.fromEntity(entity);
    domain.status = ReservationStatus.CANCELLED;

    const updatedEntity = ReservationMapper.toEntity(domain);
    const saved = await this.reservationDao.save(reservationId, updatedEntity);

    return ReservationMapper.toResponse(ReservationMapper.fromEntity(saved));
  }
}
