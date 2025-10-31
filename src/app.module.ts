import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { KnexModule } from './infrastructure/database/knex/knex.module';
import { FinanceController } from './presentation/controllers/finance.controller';
import { CreateFinanceUseCase } from './application/use-cases/create-finance.use-case';
import { FindAllFinancesUseCase } from './application/use-cases/find-all-finances.use-case';
import { FindFinanceUseCase } from './application/use-cases/find-finance.use-case';
import { UpdateFinanceUseCase } from './application/use-cases/update-finance.use-case';
import { DeleteFinanceUseCase } from './application/use-cases/delete-finance.use-case';
import { IFinanceRepository } from './domain/repositories/finance.repository.interface';
import { KnexFinanceRepository } from './infrastructure/repositories/knex-finance.repository';
import { UsersClientService } from './infrastructure/services/users-client.service';

@Module({
  imports: [
    KnexModule,
    ClientsModule.register([
      {
        name: 'USERS_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.USERS_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.USERS_SERVICE_PORT || '3334', 10),
        },
      },
    ]),
  ],
  controllers: [FinanceController],
  providers: [
    CreateFinanceUseCase,
    FindAllFinancesUseCase,
    FindFinanceUseCase,
    UpdateFinanceUseCase,
    DeleteFinanceUseCase,
    UsersClientService,
    {
      provide: IFinanceRepository,
      useClass: KnexFinanceRepository,
    },
  ],
})
export class AppModule {}
