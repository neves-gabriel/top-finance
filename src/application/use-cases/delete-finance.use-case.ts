import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';

@Injectable()
export class DeleteFinanceUseCase {
  constructor(
    @Inject(IFinanceRepository)
    private readonly financeRepository: IFinanceRepository,
  ) {}

  async execute(id: number): Promise<void> {
    const finance = await this.financeRepository.findById(id);
    if (!finance || finance.is_deleted) {
      throw new NotFoundException(`Finança com ID ${id} não encontrada`);
    }

    const deleted = await this.financeRepository.softDelete(id);

    if (!deleted) {
      throw new NotFoundException(`Erro ao deletar finança com ID ${id}`);
    }
  }
}
