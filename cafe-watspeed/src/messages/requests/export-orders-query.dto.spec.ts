import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ExportOrdersQueryDto } from './export-orders-query.dto';
import { CoffeeType } from '../../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../../domain/enum/coffee-size.enum';

const buildDto = (startDate: unknown, endDate: unknown) =>
  plainToInstance(ExportOrdersQueryDto, { startDate, endDate });

const makeWithFilters = (overrides: object) =>
  plainToInstance(ExportOrdersQueryDto, {
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    ...overrides,
  });

describe('ExportOrdersQueryDto', () => {
  it('accepts valid ISO 8601 date strings', async () => {
    const errors = await validate(buildDto('2026-01-01', '2026-12-31'));
    expect(errors).toHaveLength(0);
  });

  it('accepts ISO 8601 datetime strings', async () => {
    const errors = await validate(buildDto('2026-01-01T00:00:00Z', '2026-12-31T23:59:59Z'));
    expect(errors).toHaveLength(0);
  });

  it('rejects calendar-invalid dates (e.g. April 31)', async () => {
    const errors = await validate(buildDto('2026-03-01', '2026-04-31'));
    expect(errors.some((e) => e.property === 'endDate')).toBe(true);
  });

  it('rejects non-date strings', async () => {
    const errors = await validate(buildDto('DFDARA', 'JLJ'));
    expect(errors).toHaveLength(2);
    expect(errors.map((e) => e.property)).toEqual(expect.arrayContaining(['startDate', 'endDate']));
  });

  it('rejects empty startDate', async () => {
    const errors = await validate(buildDto('', '2026-12-31'));
    expect(errors.some((e) => e.property === 'startDate')).toBe(true);
  });

  it('rejects empty endDate', async () => {
    const errors = await validate(buildDto('2026-01-01', ''));
    expect(errors.some((e) => e.property === 'endDate')).toBe(true);
  });

  it('rejects undefined startDate (missing query param)', async () => {
    const errors = await validate(buildDto(undefined, '2026-12-31'));
    expect(errors.some((e) => e.property === 'startDate')).toBe(true);
  });

  it('rejects undefined endDate (missing query param)', async () => {
    const errors = await validate(buildDto('2026-01-01', undefined));
    expect(errors.some((e) => e.property === 'endDate')).toBe(true);
  });

  describe('optional filter fields', () => {
    it('accepts valid dates with no optional filters', async () => {
      const errors = await validate(buildDto('2026-01-01', '2026-12-31'));
      expect(errors).toHaveLength(0);
    });

    it('accepts all five valid params together', async () => {
      const errors = await validate(
        makeWithFilters({ shopId: '1', productType: CoffeeType.ESPRESSO, productSize: CoffeeSize.LARGE }),
      );
      expect(errors).toHaveLength(0);
    });

    it('rejects non-numeric shopId', async () => {
      const errors = await validate(makeWithFilters({ shopId: 'abc' }));
      expect(errors.some((e) => e.property === 'shopId')).toBe(true);
    });

    it('rejects shopId of 0 (below minimum)', async () => {
      const errors = await validate(makeWithFilters({ shopId: '0' }));
      expect(errors.some((e) => e.property === 'shopId')).toBe(true);
    });

    it('rejects productType not in enum', async () => {
      const errors = await validate(makeWithFilters({ productType: 'Latte' }));
      expect(errors.some((e) => e.property === 'productType')).toBe(true);
    });

    it('rejects productSize not in enum', async () => {
      const errors = await validate(makeWithFilters({ productSize: 'Venti' }));
      expect(errors.some((e) => e.property === 'productSize')).toBe(true);
    });
  });
});
