import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DeleteFinanceUseCase } from './delete-finance.use-case';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';
import { Finance } from '../../domain/entities/finance.entity';

describe('DeleteFinanceUseCase', () => {
  let useCase: DeleteFinanceUseCase;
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
        DeleteFinanceUseCase,
        {
          provide: IFinanceRepository,
          useValue: mockFinanceRepository,
        },
      ],
    }).compile();

    useCase = module.get<DeleteFinanceUseCase>(DeleteFinanceUseCase);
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

    it('should soft delete finance successfully', async () => {
      financeRepository.findById.mockResolvedValue(mockFinance);
      financeRepository.softDelete.mockResolvedValue(true);

      await useCase.execute(financeId);

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
      expect(financeRepository.softDelete).toHaveBeenCalledWith(financeId);
    });

    it('should throw NotFoundException when finance not found', async () => {
      financeRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(financeId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(financeId)).rejects.toThrow(
        `Finança com ID ${financeId} não encontrada`,
      );

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
      expect(financeRepository.softDelete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when finance is already deleted', async () => {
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

      expect(financeRepository.softDelete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when soft delete fails', async () => {
      financeRepository.findById.mockResolvedValue(mockFinance);
      financeRepository.softDelete.mockResolvedValue(false);

      await expect(useCase.execute(financeId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(financeId)).rejects.toThrow(
        `Erro ao deletar finança com ID ${financeId}`,
      );

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
      expect(financeRepository.softDelete).toHaveBeenCalledWith(financeId);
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
      financeRepository.softDelete.mockResolvedValue(true);

      await useCase.execute(differentFinanceId);

      expect(financeRepository.findById).toHaveBeenCalledWith(differentFinanceId);
      expect(financeRepository.softDelete).toHaveBeenCalledWith(differentFinanceId);
    });
  });
});
