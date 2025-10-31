import { validate } from 'class-validator';
import { CreateFinanceDto } from './create-finance.dto';

describe('CreateFinanceDto', () => {
  it('should pass validation with valid data', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.valor = 1000.50;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with decimal values', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.valor = 99.99;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when user_id is missing', async () => {
    const dto = new CreateFinanceDto();
    dto.valor = 1000;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'user_id')).toBe(true);
  });

  it('should fail validation when user_id is not an integer', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1.5 as any;
    dto.valor = 1000;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'user_id')).toBe(true);
  });

  it('should fail validation when user_id is negative', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = -1;
    dto.valor = 1000;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'user_id')).toBe(true);
  });

  it('should fail validation when user_id is zero', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 0;
    dto.valor = 1000;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'user_id')).toBe(true);
  });

  it('should fail validation when valor is missing', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'valor')).toBe(true);
  });

  it('should fail validation when valor is not a number', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    (dto as any).valor = 'not a number';
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'valor')).toBe(true);
  });

  it('should fail validation when valor is negative', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.valor = -100;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'valor')).toBe(true);
  });

  it('should fail validation when valor is zero', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.valor = 0;
    dto.descricao = 'Test finance';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'valor')).toBe(true);
  });

  it('should fail validation when descricao is missing', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.valor = 1000;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'descricao')).toBe(true);
  });

  it('should fail validation when descricao is too short', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.valor = 1000;
    dto.descricao = 'AB';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'descricao')).toBe(true);
  });

  it('should fail validation when descricao is not a string', async () => {
    const dto = new CreateFinanceDto();
    dto.user_id = 1;
    dto.valor = 1000;
    (dto as any).descricao = 123;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'descricao')).toBe(true);
  });
});
