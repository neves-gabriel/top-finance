import { Test, TestingModule } from '@nestjs/testing';
import { FindAllFinancesUseCase } from './find-all-finances.use-case';
import { IFinanceRepository, FindAllOptions } from '../../domain/repositories/finance.repository.interface';
import { Finance } from '../../domain/entities/finance.entity';

describe('FindAllFinancesUseCase', () => {
  let useCase: FindAllFinancesUseCase;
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
        FindAllFinancesUseCase,
        {
          provide: IFinanceRepository,
          useValue: mockFinanceRepository,
        },
      ],
    }).compile();

    useCase = module.get<FindAllFinancesUseCase>(FindAllFinancesUseCase);
    financeRepository = module.get(IFinanceRepository);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    it('should return finances and total count', async () => {
      const finances = [
        new Finance({
          id: 1,
          user_id: 1,
          valor: 1000,
          descricao: 'Finance 1',
          is_deleted: false,
        }),
        new Finance({
          id: 2,
          user_id: 1,
          valor: 500,
          descricao: 'Finance 2',
          is_deleted: false,
        }),
      ];

      financeRepository.findAll.mockResolvedValue(finances);
      financeRepository.count.mockResolvedValue(2);

      const result = await useCase.execute();

      expect(financeRepository.findAll).toHaveBeenCalledWith(undefined);
      expect(financeRepository.count).toHaveBeenCalledWith(undefined);
      expect(result).toEqual({
        data: finances,
        total: 2,
      });
    });

    it('should pass options to repository methods', async () => {
      const options: FindAllOptions = {
        page: 1,
        limit: 10,
        user_id: 1,
        search: 'test',
      };

      const finances = [
        new Finance({
          id: 1,
          user_id: 1,
          valor: 1000,
          descricao: 'Test finance',
          is_deleted: false,
        }),
      ];

      financeRepository.findAll.mockResolvedValue(finances);
      financeRepository.count.mockResolvedValue(1);

      const result = await useCase.execute(options);

      expect(financeRepository.findAll).toHaveBeenCalledWith(options);
      expect(financeRepository.count).toHaveBeenCalledWith(options);
      expect(result).toEqual({
        data: finances,
        total: 1,
      });
    });

    it('should return empty array when no finances found', async () => {
      financeRepository.findAll.mockResolvedValue([]);
      financeRepository.count.mockResolvedValue(0);

      const result = await useCase.execute();

      expect(result).toEqual({
        data: [],
        total: 0,
      });
    });

    it('should call findAll and count in parallel', async () => {
      const finances = [
        new Finance({
          id: 1,
          user_id: 1,
          valor: 1000,
          descricao: 'Finance',
          is_deleted: false,
        }),
      ];

      financeRepository.findAll.mockResolvedValue(finances);
      financeRepository.count.mockResolvedValue(1);

      await useCase.execute();

      expect(financeRepository.findAll).toHaveBeenCalled();
      expect(financeRepository.count).toHaveBeenCalled();
    });
  });
});
