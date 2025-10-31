import { Finance } from '../entities/finance.entity';

export interface FindAllOptions {
  page?: number;
  limit?: number;
  user_id?: number;
  search?: string;
}

export interface IFinanceRepository {
  create(finance: Finance): Promise<Finance>;
  findAll(options?: FindAllOptions): Promise<Finance[]>;
  findById(id: number): Promise<Finance | null>;
  findByUserId(userId: number, options?: FindAllOptions): Promise<Finance[]>;
  update(id: number, finance: Partial<Finance>): Promise<Finance | null>;
  softDelete(id: number): Promise<boolean>;
  count(options?: FindAllOptions): Promise<number>;
}

export const IFinanceRepository = Symbol('IFinanceRepository');
