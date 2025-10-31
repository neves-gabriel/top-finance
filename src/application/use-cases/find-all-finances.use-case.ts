import { Inject, Injectable } from '@nestjs/common';
import { Finance } from '../../domain/entities/finance.entity';
import { IFinanceRepository, FindAllOptions } from '../../domain/repositories/finance.repository.interface';

@Injectable()
export class FindAllFinancesUseCase {
  constructor(
    @Inject(IFinanceRepository)
    private readonly financeRepository: IFinanceRepository,
  ) {}

  async execute(options?: FindAllOptions): Promise<{ data: Finance[]; total: number }> {
    const [data, total] = await Promise.all([
      this.financeRepository.findAll(options),
      this.financeRepository.count(options),
    ]);

    return { data, total };
  }
}
