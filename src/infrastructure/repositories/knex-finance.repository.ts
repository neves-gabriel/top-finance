import { Injectable, Inject } from '@nestjs/common';
import { Knex } from 'knex';
import { Finance } from '../../domain/entities/finance.entity';
import { IFinanceRepository, FindAllOptions } from '../../domain/repositories/finance.repository.interface';
import { KNEX_CONNECTION } from '../database/knex/knex.module';

@Injectable()
export class KnexFinanceRepository implements IFinanceRepository {
  private readonly tableName = 'finance';

  constructor(
    @Inject(KNEX_CONNECTION)
    private readonly knex: Knex,
  ) {}

  async create(finance: Finance): Promise<Finance> {
    const [created] = await this.knex(this.tableName)
      .insert({
        user_id: finance.user_id,
        valor: finance.valor,
        descricao: finance.descricao,
        is_deleted: false,
      })
      .returning('*');

    return this.mapToEntity(created);
  }

  async findAll(options?: FindAllOptions): Promise<Finance[]> {
    let query = this.knex(this.tableName).where('is_deleted', false);

    if (options?.user_id) {
      query = query.where('user_id', options.user_id);
    }

    if (options?.search) {
      query = query.where('descricao', 'ilike', `%${options.search}%`);
    }

    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const offset = (page - 1) * limit;

    const rows = await query
      .orderBy('created', 'desc')
      .limit(limit)
      .offset(offset);

    return rows.map(this.mapToEntity);
  }

  async findById(id: number): Promise<Finance | null> {
    const row = await this.knex(this.tableName)
      .where('id', id)
      .first();

    return row ? this.mapToEntity(row) : null;
  }

  async findByUserId(userId: number, options?: FindAllOptions): Promise<Finance[]> {
    let query = this.knex(this.tableName)
      .where('user_id', userId)
      .where('is_deleted', false);

    // Search by description
    if (options?.search) {
      query = query.where('descricao', 'ilike', `%${options.search}%`);
    }

    // Pagination
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const offset = (page - 1) * limit;

    const rows = await query
      .orderBy('created', 'desc')
      .limit(limit)
      .offset(offset);

    return rows.map(this.mapToEntity);
  }

  async update(id: number, financeData: Partial<Finance>): Promise<Finance | null> {
    const updateData: any = {};

    // Only include fields that are provided
    if (financeData.user_id !== undefined) updateData.user_id = financeData.user_id;
    if (financeData.valor !== undefined) updateData.valor = financeData.valor;
    if (financeData.descricao !== undefined) updateData.descricao = financeData.descricao;

    const [updated] = await this.knex(this.tableName)
      .where('id', id)
      .where('is_deleted', false)
      .update(updateData)
      .returning('*');

    return updated ? this.mapToEntity(updated) : null;
  }

  async softDelete(id: number): Promise<boolean> {
    const result = await this.knex(this.tableName)
      .where('id', id)
      .where('is_deleted', false)
      .update({
        is_deleted: true,
        deleted: this.knex.fn.now(),
      });

    return result > 0;
  }

  async count(options?: FindAllOptions): Promise<number> {
    let query = this.knex(this.tableName).where('is_deleted', false);

    // Filter by user_id
    if (options?.user_id) {
      query = query.where('user_id', options.user_id);
    }

    // Search by description
    if (options?.search) {
      query = query.where('descricao', 'ilike', `%${options.search}%`);
    }

    const result = await query.count('* as count').first();
    return parseInt(result?.count as string, 10) || 0;
  }

  private mapToEntity(row: any): Finance {
    return new Finance({
      id: row.id,
      user_id: row.user_id,
      valor: parseFloat(row.valor),
      descricao: row.descricao,
      is_deleted: row.is_deleted,
      created: row.created,
      updated: row.updated,
      deleted: row.deleted,
    });
  }
}
