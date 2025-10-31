import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { UpdateFinanceUseCase } from './update-finance.use-case';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';
import { UsersClientService } from '../../infrastructure/services/users-client.service';
import { Finance } from '../../domain/entities/finance.entity';
import { UpdateFinanceDto } from '../dto/update-finance.dto';

describe('UpdateFinanceUseCase', () => {
  let useCase: UpdateFinanceUseCase;
  let financeRepository: jest.Mocked<IFinanceRepository>;
  let usersClientService: jest.Mocked<UsersClientService>;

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

    const mockUsersClientService = {
      userExists: jest.fn(),
      getUser: jest.fn(),
      onModuleInit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateFinanceUseCase,
        {
          provide: IFinanceRepository,
          useValue: mockFinanceRepository,
        },
        {
          provide: UsersClientService,
          useValue: mockUsersClientService,
        },
      ],
    }).compile();

    useCase = module.get<UpdateFinanceUseCase>(UpdateFinanceUseCase);
    financeRepository = module.get(IFinanceRepository);
    usersClientService = module.get(UsersClientService);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const financeId = 1;
    const existingFinance = new Finance({
      id: financeId,
      user_id: 1,
      valor: 1000,
      descricao: 'Original finance',
      is_deleted: false,
    });

    const updateDto: UpdateFinanceDto = {
      valor: 1500,
      descricao: 'Updated finance',
    };

    it('should update finance successfully', async () => {
      const updatedFinance = new Finance({
        ...existingFinance,
        ...updateDto,
      });

      financeRepository.findById.mockResolvedValue(existingFinance);
      financeRepository.update.mockResolvedValue(updatedFinance);

      const result = await useCase.execute(financeId, updateDto);

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
      expect(financeRepository.update).toHaveBeenCalledWith(financeId, updateDto);
      expect(result).toEqual(updatedFinance);
    });

    it('should throw NotFoundException when finance not found', async () => {
      financeRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(financeId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(useCase.execute(financeId, updateDto)).rejects.toThrow(
        `Finança com ID ${financeId} não encontrada`,
      );

      expect(financeRepository.findById).toHaveBeenCalledWith(financeId);
      expect(financeRepository.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when finance is deleted', async () => {
      const deletedFinance = new Finance({
        ...existingFinance,
        is_deleted: true,
      });

      financeRepository.findById.mockResolvedValue(deletedFinance);

      await expect(useCase.execute(financeId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(useCase.execute(financeId, updateDto)).rejects.toThrow(
        `Finança com ID ${financeId} não encontrada`,
      );

      expect(financeRepository.update).not.toHaveBeenCalled();
    });

    it('should validate new user when user_id is changed', async () => {
      const updateWithNewUser: UpdateFinanceDto = {
        user_id: 2,
      };

      financeRepository.findById.mockResolvedValue(existingFinance);
      usersClientService.userExists.mockResolvedValue(true);
      financeRepository.update.mockResolvedValue(
        new Finance({
          ...existingFinance,
          user_id: 2,
        }),
      );

      await useCase.execute(financeId, updateWithNewUser);

      expect(usersClientService.userExists).toHaveBeenCalledWith(2);
      expect(financeRepository.update).toHaveBeenCalledWith(financeId, updateWithNewUser);
    });

    it('should throw BadRequestException when new user does not exist', async () => {
      const updateWithNewUser: UpdateFinanceDto = {
        user_id: 999,
      };

      financeRepository.findById.mockResolvedValue(existingFinance);
      usersClientService.userExists.mockResolvedValue(false);

      await expect(useCase.execute(financeId, updateWithNewUser)).rejects.toThrow(
        BadRequestException,
      );
      await expect(useCase.execute(financeId, updateWithNewUser)).rejects.toThrow(
        `Usuário com ID 999 não encontrado`,
      );

      expect(financeRepository.update).not.toHaveBeenCalled();
    });

    it('should not validate user when user_id is not changed', async () => {
      const updateWithoutUserChange: UpdateFinanceDto = {
        valor: 2000,
      };

      financeRepository.findById.mockResolvedValue(existingFinance);
      financeRepository.update.mockResolvedValue(
        new Finance({
          ...existingFinance,
          valor: 2000,
        }),
      );

      await useCase.execute(financeId, updateWithoutUserChange);

      expect(usersClientService.userExists).not.toHaveBeenCalled();
      expect(financeRepository.update).toHaveBeenCalled();
    });

    it('should not validate user when user_id is same as existing', async () => {
      const updateWithSameUser: UpdateFinanceDto = {
        user_id: 1,
        valor: 2000,
      };

      financeRepository.findById.mockResolvedValue(existingFinance);
      financeRepository.update.mockResolvedValue(
        new Finance({
          ...existingFinance,
          valor: 2000,
        }),
      );

      await useCase.execute(financeId, updateWithSameUser);

      expect(usersClientService.userExists).not.toHaveBeenCalled();
      expect(financeRepository.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when update fails', async () => {
      financeRepository.findById.mockResolvedValue(existingFinance);
      financeRepository.update.mockResolvedValue(null);

      await expect(useCase.execute(financeId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(useCase.execute(financeId, updateDto)).rejects.toThrow(
        `Erro ao atualizar finança com ID ${financeId}`,
      );
    });
  });
});
