import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { CreateFinanceUseCase } from './create-finance.use-case';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';
import { UsersClientService } from '../../infrastructure/services/users-client.service';
import { Finance } from '../../domain/entities/finance.entity';
import { CreateFinanceDto } from '../dto/create-finance.dto';

describe('CreateFinanceUseCase', () => {
  let useCase: CreateFinanceUseCase;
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
        CreateFinanceUseCase,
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

    useCase = module.get<CreateFinanceUseCase>(CreateFinanceUseCase);
    financeRepository = module.get(IFinanceRepository);
    usersClientService = module.get(UsersClientService);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const createFinanceDto: CreateFinanceDto = {
      user_id: 1,
      valor: 1000.50,
      descricao: 'Test finance',
    };

    it('should create a new finance successfully', async () => {
      const expectedFinance = new Finance({
        ...createFinanceDto,
        is_deleted: false,
      });

      usersClientService.userExists.mockResolvedValue(true);
      financeRepository.create.mockResolvedValue(expectedFinance);

      const result = await useCase.execute(createFinanceDto);

      expect(usersClientService.userExists).toHaveBeenCalledWith(createFinanceDto.user_id);
      expect(financeRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: createFinanceDto.user_id,
          valor: createFinanceDto.valor,
          descricao: createFinanceDto.descricao,
          is_deleted: false,
        }),
      );
      expect(result).toEqual(expectedFinance);
    });

    it('should throw BadRequestException if user does not exist', async () => {
      usersClientService.userExists.mockResolvedValue(false);

      await expect(useCase.execute(createFinanceDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(useCase.execute(createFinanceDto)).rejects.toThrow(
        `Usuário com ID ${createFinanceDto.user_id} não encontrado`,
      );

      expect(usersClientService.userExists).toHaveBeenCalledWith(createFinanceDto.user_id);
      expect(financeRepository.create).not.toHaveBeenCalled();
    });

    it('should set is_deleted to false when creating finance', async () => {
      usersClientService.userExists.mockResolvedValue(true);
      financeRepository.create.mockImplementation(async (finance) => finance);

      await useCase.execute(createFinanceDto);

      expect(financeRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          is_deleted: false,
        }),
      );
    });

    it('should handle different user IDs', async () => {
      const dtoWithDifferentUser: CreateFinanceDto = {
        user_id: 999,
        valor: 500,
        descricao: 'Different user finance',
      };

      usersClientService.userExists.mockResolvedValue(true);
      financeRepository.create.mockResolvedValue(new Finance(dtoWithDifferentUser));

      await useCase.execute(dtoWithDifferentUser);

      expect(usersClientService.userExists).toHaveBeenCalledWith(999);
    });
  });
});
