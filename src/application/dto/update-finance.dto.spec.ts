import { validate } from 'class-validator';
import { UpdateFinanceDto } from './update-finance.dto';

describe('UpdateFinanceDto', () => {
  it('should pass validation with valid data', async () => {
    const dto = new UpdateFinanceDto();
    dto.user_id = 2;
    dto.valor = 500.75;
    dto.descricao = 'Updated finance';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with empty dto (all fields optional)', async () => {
    const dto = new UpdateFinanceDto();

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with only user_id', async () => {
    const dto = new UpdateFinanceDto();
    dto.user_id = 5;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with only valor', async () => {
    const dto = new UpdateFinanceDto();
    dto.valor = 999.99;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with only descricao', async () => {
    const dto = new UpdateFinanceDto();
    dto.descricao = 'Just description';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when user_id is not an integer', async () => {
    const dto = new UpdateFinanceDto();
    dto.user_id = 1.5 as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'user_id')).toBe(true);
  });

  it('should fail validation when user_id is negative', async () => {
    const dto = new UpdateFinanceDto();
    dto.user_id = -5;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'user_id')).toBe(true);
  });

  it('should fail validation when user_id is zero', async () => {
    const dto = new UpdateFinanceDto();
    dto.user_id = 0;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'user_id')).toBe(true);
  });

  it('should fail validation when valor is not a number', async () => {
    const dto = new UpdateFinanceDto();
    (dto as any).valor = 'not a number';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'valor')).toBe(true);
  });

  it('should fail validation when valor is negative', async () => {
    const dto = new UpdateFinanceDto();
    dto.valor = -50;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'valor')).toBe(true);
  });

  it('should fail validation when valor is zero', async () => {
    const dto = new UpdateFinanceDto();
    dto.valor = 0;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'valor')).toBe(true);
  });

  it('should fail validation when descricao is too short', async () => {
    const dto = new UpdateFinanceDto();
    dto.descricao = 'AB';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'descricao')).toBe(true);
  });

  it('should fail validation when descricao is not a string', async () => {
    const dto = new UpdateFinanceDto();
    (dto as any).descricao = 123;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'descricao')).toBe(true);
  });

  it('should pass validation with minimum valid descricao length', async () => {
    const dto = new UpdateFinanceDto();
    dto.descricao = 'ABC';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });
});
