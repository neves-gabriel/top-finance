import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Finance } from '../../domain/entities/finance.entity';
import { IFinanceRepository } from '../../domain/repositories/finance.repository.interface';
import { UpdateFinanceDto } from '../dto/update-finance.dto';
import { UsersClientService } from '../../infrastructure/services/users-client.service';

@Injectable()
export class UpdateFinanceUseCase {
  constructor(
    @Inject(IFinanceRepository)
    private readonly financeRepository: IFinanceRepository,
    private readonly usersClientService: UsersClientService,
  ) {}

  async execute(id: number, dto: UpdateFinanceDto): Promise<Finance> {
    const existingFinance = await this.financeRepository.findById(id);
    if (!existingFinance || existingFinance.is_deleted) {
      throw new NotFoundException(`Finança com ID ${id} não encontrada`);
    }

    if (dto.user_id && dto.user_id !== existingFinance.user_id) {
      const userExists = await this.usersClientService.userExists(dto.user_id);
      if (!userExists) {
        throw new BadRequestException(`Usuário com ID ${dto.user_id} não encontrado`);
      }
    }

    const updatedFinance = await this.financeRepository.update(id, dto);

    if (!updatedFinance) {
      throw new NotFoundException(`Erro ao atualizar finança com ID ${id}`);
    }

    return updatedFinance;
  }
}
