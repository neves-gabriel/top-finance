import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { FindFinanceUseCase } from './find-finance.use-case';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';
import { Finance } from '../../domain/entities/finance.entity';

describe('FindFinanceUseCase', () => {
  let useCase: FindFinanceUseCase;
  let financeRepository: jest.Mocked<IFinanceRepository>;

  beforeEach(async () => {
    const mockFinanceRepository: jest.Mocked<IFinanceRepository> = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
      count: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindFinanceUseCase,
        {
          provide: IFinanceRepository,
          useValue: mockFinanceRepository,
        },
      ],
    }).compile();

    useCase = module.get<FindFinanceUseCase>(FindFinanceUseCase);
    financeRepository = module.get(IFinanceRepository);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const financeId = 1;
    const mockFinance = new Finance({
      id: financeId,
      user_id: 1,
      valor: 1000,
      descricao: 'Test finance',
      is_deleted: false,
    });

    it('should return finance when found and not deleted', async () => {
      financeRepository.findById.mockResolvedValue(mockFinance);

      const result = await useCase.execute(financeId);

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
      expect(result).toEqual(mockFinance);
    });

    it('should throw NotFoundException when finance not found', async () => {
      financeRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(financeId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(financeId)).rejects.toThrow(
        `Finança com ID ${financeId} não encontrada`,
      );

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
    });

    it('should throw NotFoundException when finance is deleted', async () => {
      const deletedFinance = new Finance({
        id: financeId,
        user_id: 1,
        valor: 1000,
        descricao: 'Deleted finance',
        is_deleted: true,
      });

      financeRepository.findById.mockResolvedValue(deletedFinance);

      await expect(useCase.execute(financeId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(financeId)).rejects.toThrow(
        `Finança com ID ${financeId} não encontrada`,
      );

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
    });

    it('should handle different finance IDs', async () => {
      const differentFinanceId = 999;
      const differentFinance = new Finance({
        id: differentFinanceId,
        user_id: 2,
        valor: 500,
        descricao: 'Different finance',
        is_deleted: false,
      });

      financeRepository.findById.mockResolvedValue(differentFinance);

      const result = await useCase.execute(differentFinanceId);

      expect(financeRepository.findById).toHaveBeenCalledWith(differentFinanceId);
      expect(result).toEqual(differentFinance);
    });
  });
});
