import { Test, TestingModule } from '@nestjs/testing';
import { INestMicroservice, ValidationPipe } from '@nestjs/common';
import { Transport, ClientProxy, ClientsModule } from '@nestjs/microservices';
import { AppModule } from '../src/app.module';
import { firstValueFrom } from 'rxjs';
import { KNEX_CONNECTION } from '../src/infrastructure/database/knex/knex.module';
import { Knex } from 'knex';

describe('Finance Microservice (e2e)', () => {
  let app: INestMicroservice;
  let client: ClientProxy;
  let createdFinanceId: number;
  let moduleFixture: TestingModule;
  const testUserId = 1; // Assuming user with ID 1 exists in top-users

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        AppModule,
        ClientsModule.register([
          {
            name: 'FINANCE_SERVICE',
            transport: Transport.TCP,
            options: {
              host: '127.0.0.1',
              port: 3335,
            },
          },
        ]),
      ],
    }).compile();

    app = moduleFixture.createNestMicroservice({
      transport: Transport.TCP,
      options: {
        host: '127.0.0.1',
        port: 3335,
      },
    });

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.listen();

    client = moduleFixture.get('FINANCE_SERVICE');
    await client.connect();
  });

  afterAll(async () => {
    await client.close();
    await app.close();

    // Close Knex connection pool to prevent Jest from hanging
    const knexConnection = moduleFixture.get<Knex>(KNEX_CONNECTION);
    await knexConnection.destroy();

    // Close USERS_SERVICE client connection
    const usersClient = moduleFixture.get<ClientProxy>('USERS_SERVICE');
    await usersClient.close();
  });

  describe('Create Finance', () => {
    it('should create a new finance entry', async () => {
      const createFinanceDto = {
        user_id: testUserId,
        valor: 1500.75,
        descricao: 'Teste E2E - Salário',
      };

      const result = await firstValueFrom(
        client.send({ cmd: 'finance.create' }, createFinanceDto),
      );

      expect(result).toHaveProperty('id');
      expect(result.user_id).toBe(testUserId);
      expect(result.valor).toBe(1500.75);
      expect(result.descricao).toBe('Teste E2E - Salário');
      expect(result.is_deleted).toBe(false);

      createdFinanceId = result.id;
    });

    it('should fail to create finance with non-existent user', async () => {
      const createFinanceDto = {
        user_id: 999999, // Non-existent user
        valor: 1000.00,
        descricao: 'Test',
      };

      try {
        await firstValueFrom(client.send({ cmd: 'finance.create' }, createFinanceDto));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should fail to create finance with invalid data', async () => {
      const invalidDto = {
        user_id: testUserId,
        valor: -100, // Negative value
        descricao: 'Te', // Too short
      };

      try {
        await firstValueFrom(client.send({ cmd: 'finance.create' }, invalidDto));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Find Finances', () => {
    it('should find all finances', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'finance.findAll' }, {}),
      );

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('total');
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.total).toBeGreaterThan(0);
    });

    it('should find finances with pagination', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'finance.findAll' }, { page: 1, limit: 5 }),
      );

      expect(result.data.length).toBeLessThanOrEqual(5);
    });

    it('should find finances by user_id', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'finance.findAll' }, { user_id: testUserId }),
      );

      expect(result.data.length).toBeGreaterThan(0);
      expect(result.data.every((f: any) => f.user_id === testUserId)).toBe(true);
    });

    it('should find finance by id', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'finance.findOne' }, createdFinanceId),
      );

      expect(result.id).toBe(createdFinanceId);
      expect(result.descricao).toBe('Teste E2E - Salário');
    });

    it('should fail to find non-existent finance', async () => {
      try {
        await firstValueFrom(client.send({ cmd: 'finance.findOne' }, 999999));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Update Finance', () => {
    it('should update finance', async () => {
      const updateDto = {
        valor: 2000.00,
        descricao: 'Updated Description',
      };

      const result = await firstValueFrom(
        client.send(
          { cmd: 'finance.update' },
          { id: createdFinanceId, data: updateDto },
        ),
      );

      expect(result.id).toBe(createdFinanceId);
      expect(result.valor).toBe(2000.00);
      expect(result.descricao).toBe('Updated Description');
    });

    it('should fail to update non-existent finance', async () => {
      try {
        await firstValueFrom(
          client.send(
            { cmd: 'finance.update' },
            { id: 999999, data: { valor: 100 } },
          ),
        );
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Delete Finance', () => {
    it('should soft delete finance', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'finance.delete' }, createdFinanceId),
      );

      expect(result.success).toBe(true);
    });

    it('should not find deleted finance in list', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'finance.findAll' }, { search: 'Teste E2E' }),
      );

      expect(result.data.length).toBe(0);
    });

    it('should fail to delete already deleted finance', async () => {
      try {
        await firstValueFrom(client.send({ cmd: 'finance.delete' }, createdFinanceId));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
