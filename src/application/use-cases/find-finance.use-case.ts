import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Finance } from '../../domain/entities/finance.entity';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';

@Injectable()
export class FindFinanceUseCase {
  constructor(
    @Inject(IFinanceRepository)
    private readonly financeRepository: IFinanceRepository,
  ) {}

  async execute(id: number): Promise<Finance> {
    const finance = await this.financeRepository.findById(id);

    if (!finance || finance.is_deleted) {
      throw new NotFoundException(`Finança com ID ${id} não encontrada`);
    }

    return finance;
  }
}
