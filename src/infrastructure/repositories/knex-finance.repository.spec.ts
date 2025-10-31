import { Test, TestingModule } from '@nestjs/testing';
import { Knex } from 'knex';
import { KnexFinanceRepository } from './knex-finance.repository';
import { KNEX_CONNECTION } from '../database/knex/knex.module';
import { Finance } from '../../domain/entities/finance.entity';

describe('KnexFinanceRepository', () => {
  let repository: KnexFinanceRepository;
  let knex: jest.Mocked<Knex>;

  const mockFinanceData = {
    id: 1,
    user_id: 1,
    valor: '1000.50',
    descricao: 'Test finance',
    is_deleted: false,
    created: new Date(),
    updated: new Date(),
    deleted: null,
  };

  beforeEach(async () => {
    const mockQueryBuilder: any = {
      insert: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      first: jest.fn(),
      returning: jest.fn(),
      update: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      offset: jest.fn().mockReturnThis(),
      count: jest.fn().mockReturnThis(),
    };

    const mockKnex: any = jest.fn(() => mockQueryBuilder);
    mockKnex.fn = {
      now: jest.fn(() => 'NOW()'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KnexFinanceRepository,
        {
          provide: KNEX_CONNECTION,
          useValue: mockKnex,
        },
      ],
    }).compile();

    repository = module.get<KnexFinanceRepository>(KnexFinanceRepository);
    knex = module.get(KNEX_CONNECTION);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('create', () => {
    it('should create a finance', async () => {
      const finance = new Finance({
        user_id: 1,
        valor: 1000.50,
        descricao: 'Test finance',
      });

      const queryBuilder: any = knex('finance');
      queryBuilder.returning.mockResolvedValue([mockFinanceData]);

      const result = await repository.create(finance);

      expect(knex).toHaveBeenCalledWith('finance');
      expect(queryBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: finance.user_id,
          valor: finance.valor,
          descricao: finance.descricao,
          is_deleted: false,
        }),
      );
      expect(queryBuilder.returning).toHaveBeenCalledWith('*');
      expect(result).toBeInstanceOf(Finance);
      expect(result.valor).toBe(1000.50);
    });
  });

  describe('findAll', () => {
    it('should return all non-deleted finances', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      const result = await repository.findAll();

      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(result).toHaveLength(1);
      expect(result[0]).toBeInstanceOf(Finance);
    });

    it('should filter by user_id', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      await repository.findAll({ user_id: 1 });

      expect(queryBuilder.where).toHaveBeenCalledWith('user_id', 1);
    });

    it('should search by description', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      await repository.findAll({ search: 'test' });

      expect(queryBuilder.where).toHaveBeenCalled();
    });

    it('should apply pagination', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      await repository.findAll({ page: 2, limit: 20 });

      expect(queryBuilder.limit).toHaveBeenCalledWith(20);
      expect(queryBuilder.offset).toHaveBeenCalledWith(20);
    });

    it('should use default pagination', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      await repository.findAll();

      expect(queryBuilder.limit).toHaveBeenCalledWith(10);
      expect(queryBuilder.offset).toHaveBeenCalledWith(0);
    });
  });

  describe('findById', () => {
    it('should return finance by id', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.first.mockResolvedValue(mockFinanceData);

      const result = await repository.findById(1);

      expect(queryBuilder.where).toHaveBeenCalledWith('id', 1);
      expect(result).toBeInstanceOf(Finance);
      expect(result?.id).toBe(1);
    });

    it('should return null if finance not found', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.first.mockResolvedValue(null);

      const result = await repository.findById(999);

      expect(result).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return finances by user_id', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      const result = await repository.findByUserId(1);

      expect(queryBuilder.where).toHaveBeenCalledWith('user_id', 1);
      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(result).toHaveLength(1);
      expect(result[0]).toBeInstanceOf(Finance);
    });

    it('should search by description', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      await repository.findByUserId(1, { search: 'test' });

      expect(queryBuilder.where).toHaveBeenCalled();
    });

    it('should apply pagination', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.offset.mockResolvedValue([mockFinanceData]);

      await repository.findByUserId(1, { page: 2, limit: 20 });

      expect(queryBuilder.limit).toHaveBeenCalledWith(20);
      expect(queryBuilder.offset).toHaveBeenCalledWith(20);
    });
  });

  describe('update', () => {
    it('should update finance', async () => {
      const updateData = { valor: 2000 };
      const updatedFinanceData = { ...mockFinanceData, valor: '2000' };
      const queryBuilder: any = knex('finance');
      queryBuilder.returning.mockResolvedValue([updatedFinanceData]);

      const result = await repository.update(1, updateData);

      expect(queryBuilder.where).toHaveBeenCalledWith('id', 1);
      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(queryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({ valor: 2000 }),
      );
      expect(result).toBeInstanceOf(Finance);
      expect(result?.valor).toBe(2000);
    });

    it('should return null if finance not found', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.returning.mockResolvedValue([]);

      const result = await repository.update(999, { valor: 2000 });

      expect(result).toBeNull();
    });

    it('should only update provided fields', async () => {
      const updateData = { user_id: 2, valor: 1500, descricao: 'Updated' };
      const queryBuilder: any = knex('finance');
      queryBuilder.returning.mockResolvedValue([mockFinanceData]);

      await repository.update(1, updateData);

      expect(queryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: 2,
          valor: 1500,
          descricao: 'Updated',
        }),
      );
    });
  });

  describe('softDelete', () => {
    it('should soft delete finance', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.update.mockResolvedValue(1);

      const result = await repository.softDelete(1);

      expect(queryBuilder.where).toHaveBeenCalledWith('id', 1);
      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(queryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          is_deleted: true,
        }),
      );
      expect(result).toBe(true);
    });

    it('should return false if finance not found', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.update.mockResolvedValue(0);

      const result = await repository.softDelete(999);

      expect(result).toBe(false);
    });
  });

  describe('count', () => {
    it('should count finances', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.first.mockResolvedValue({ count: '10' });

      const result = await repository.count();

      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(result).toBe(10);
    });

    it('should count with user_id filter', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.first.mockResolvedValue({ count: '5' });

      const result = await repository.count({ user_id: 1 });

      expect(queryBuilder.where).toHaveBeenCalledWith('user_id', 1);
      expect(result).toBe(5);
    });

    it('should count with search filter', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.first.mockResolvedValue({ count: '3' });

      await repository.count({ search: 'test' });

      expect(queryBuilder.where).toHaveBeenCalled();
    });

    it('should return 0 if no result', async () => {
      const queryBuilder: any = knex('finance');
      queryBuilder.first.mockResolvedValue(null);

      const result = await repository.count();

      expect(result).toBe(0);
    });
  });
});
