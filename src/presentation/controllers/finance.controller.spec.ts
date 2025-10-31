import { Test, TestingModule } from '@nestjs/testing';
import { FinanceController } from './finance.controller';
import { CreateFinanceUseCase } from '../../application/use-cases/create-finance.use-case';
import { FindAllFinancesUseCase } from '../../application/use-cases/find-all-finances.use-case';
import { FindFinanceUseCase } from '../../application/use-cases/find-finance.use-case';
import { UpdateFinanceUseCase } from '../../application/use-cases/update-finance.use-case';
import { DeleteFinanceUseCase } from '../../application/use-cases/delete-finance.use-case';
import { CreateFinanceDto } from '../../application/dto/create-finance.dto';
import { UpdateFinanceDto } from '../../application/dto/update-finance.dto';
import { Finance } from '../../domain/entities/finance.entity';
import { FindAllOptions } from '../../domain/repositories/finance.repository.interface';

describe('FinanceController', () => {
  let controller: FinanceController;
  let createFinanceUseCase: jest.Mocked<CreateFinanceUseCase>;
  let findAllFinancesUseCase: jest.Mocked<FindAllFinancesUseCase>;
  let findFinanceUseCase: jest.Mocked<FindFinanceUseCase>;
  let updateFinanceUseCase: jest.Mocked<UpdateFinanceUseCase>;
  let deleteFinanceUseCase: jest.Mocked<DeleteFinanceUseCase>;

  const mockFinance = new Finance({
    id: 1,
    user_id: 1,
    valor: 1000,
    descricao: 'Test finance',
    is_deleted: false,
  });

  beforeEach(async () => {
    const mockCreateFinanceUseCase = {
      execute: jest.fn(),
    };

    const mockFindAllFinancesUseCase = {
      execute: jest.fn(),
    };

    const mockFindFinanceUseCase = {
      execute: jest.fn(),
    };

    const mockUpdateFinanceUseCase = {
      execute: jest.fn(),
    };

    const mockDeleteFinanceUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FinanceController],
      providers: [
        {
          provide: CreateFinanceUseCase,
          useValue: mockCreateFinanceUseCase,
        },
        {
          provide: FindAllFinancesUseCase,
          useValue: mockFindAllFinancesUseCase,
        },
        {
          provide: FindFinanceUseCase,
          useValue: mockFindFinanceUseCase,
        },
        {
          provide: UpdateFinanceUseCase,
          useValue: mockUpdateFinanceUseCase,
        },
        {
          provide: DeleteFinanceUseCase,
          useValue: mockDeleteFinanceUseCase,
        },
      ],
    }).compile();

    controller = module.get<FinanceController>(FinanceController);
    createFinanceUseCase = module.get(CreateFinanceUseCase);
    findAllFinancesUseCase = module.get(FindAllFinancesUseCase);
    findFinanceUseCase = module.get(FindFinanceUseCase);
    updateFinanceUseCase = module.get(UpdateFinanceUseCase);
    deleteFinanceUseCase = module.get(DeleteFinanceUseCase);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a finance', async () => {
      const createFinanceDto: CreateFinanceDto = {
        user_id: 1,
        valor: 1000,
        descricao: 'Test finance',
      };

      createFinanceUseCase.execute.mockResolvedValue(mockFinance);

      const result = await controller.create(createFinanceDto);

      expect(createFinanceUseCase.execute).toHaveBeenCalledWith(createFinanceDto);
      expect(result).toEqual(mockFinance);
    });
  });

  describe('findAll', () => {
    it('should return all finances', async () => {
      const finances = [mockFinance];
      const response = { data: finances, total: 1 };

      findAllFinancesUseCase.execute.mockResolvedValue(response);

      const result = await controller.findAll();

      expect(findAllFinancesUseCase.execute).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(response);
    });

    it('should return finances with options', async () => {
      const options: FindAllOptions = {
        page: 1,
        limit: 10,
        user_id: 1,
      };
      const finances = [mockFinance];
      const response = { data: finances, total: 1 };

      findAllFinancesUseCase.execute.mockResolvedValue(response);

      const result = await controller.findAll(options);

      expect(findAllFinancesUseCase.execute).toHaveBeenCalledWith(options);
      expect(result).toEqual(response);
    });
  });

  describe('findOne', () => {
    it('should return a finance by id', async () => {
      findFinanceUseCase.execute.mockResolvedValue(mockFinance);

      const result = await controller.findOne(1);

      expect(findFinanceUseCase.execute).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockFinance);
    });
  });

  describe('update', () => {
    it('should update a finance', async () => {
      const updateFinanceDto: UpdateFinanceDto = {
        valor: 1500,
      };
      const updatedFinance = new Finance({ ...mockFinance, valor: 1500 });

      updateFinanceUseCase.execute.mockResolvedValue(updatedFinance);

      const result = await controller.update({ id: 1, data: updateFinanceDto });

      expect(updateFinanceUseCase.execute).toHaveBeenCalledWith(1, updateFinanceDto);
      expect(result).toEqual(updatedFinance);
    });
  });

  describe('delete', () => {
    it('should delete a finance', async () => {
      deleteFinanceUseCase.execute.mockResolvedValue(undefined);

      const result = await controller.delete(1);

      expect(deleteFinanceUseCase.execute).toHaveBeenCalledWith(1);
      expect(result).toEqual({
        success: true,
        message: 'Finança deletada com sucesso',
      });
    });
  });
});
