import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { Finance } from '../../domain/entities/finance.entity';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';
import { CreateFinanceDto } from '../dto/create-finance.dto';
import { UsersClientService } from '../../infrastructure/services/users-client.service';

@Injectable()
export class CreateFinanceUseCase {
  constructor(
    @Inject(IFinanceRepository)
    private readonly financeRepository: IFinanceRepository,
    private readonly usersClientService: UsersClientService,
  ) {}

  async execute(dto: CreateFinanceDto): Promise<Finance> {
    const userExists = await this.usersClientService.userExists(dto.user_id);
    if (!userExists) {
      throw new BadRequestException(`Usuário com ID ${dto.user_id} não encontrado`);
    }

    const finance = new Finance({
      ...dto,
      is_deleted: false,
    });

    return this.financeRepository.create(finance);
  }
}
