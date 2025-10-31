import { Controller, UsePipes, ValidationPipe } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateFinanceDto } from '../../application/dto/create-finance.dto';
import { UpdateFinanceDto } from '../../application/dto/update-finance.dto';
import { CreateFinanceUseCase } from '../../application/use-cases/create-finance.use-case';
import { FindAllFinancesUseCase } from '../../application/use-cases/find-all-finances.use-case';
import { FindFinanceUseCase } from '../../application/use-cases/find-finance.use-case';
import { UpdateFinanceUseCase } from '../../application/use-cases/update-finance.use-case';
import { DeleteFinanceUseCase } from '../../application/use-cases/delete-finance.use-case';
import { FindAllOptions } from '../../domain/repositories/finance.repository.interface';

@Controller()
export class FinanceController {
  constructor(
    private readonly createFinanceUseCase: CreateFinanceUseCase,
    private readonly findAllFinancesUseCase: FindAllFinancesUseCase,
    private readonly findFinanceUseCase: FindFinanceUseCase,
    private readonly updateFinanceUseCase: UpdateFinanceUseCase,
    private readonly deleteFinanceUseCase: DeleteFinanceUseCase,
  ) {}

  @MessagePattern({ cmd: 'finance.create' })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(@Payload() createFinanceDto: CreateFinanceDto) {
    return this.createFinanceUseCase.execute(createFinanceDto);
  }

  @MessagePattern({ cmd: 'finance.findAll' })
  async findAll(@Payload() options?: FindAllOptions) {
    return this.findAllFinancesUseCase.execute(options);
  }

  @MessagePattern({ cmd: 'finance.findOne' })
  async findOne(@Payload() id: number) {
    return this.findFinanceUseCase.execute(id);
  }

  @MessagePattern({ cmd: 'finance.update' })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async update(@Payload() payload: { id: number; data: UpdateFinanceDto }) {
    return this.updateFinanceUseCase.execute(payload.id, payload.data);
  }

  @MessagePattern({ cmd: 'finance.delete' })
  async delete(@Payload() id: number) {
    await this.deleteFinanceUseCase.execute(id);
    return { success: true, message: 'Finança deletada com sucesso' };
  }
}
