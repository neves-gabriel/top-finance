import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  await knex('finance').del();

  await knex('finance').insert([
    {
      user_id: 1,
      valor: 1500.50,
      descricao: 'Salário - Janeiro 2025',
      is_deleted: false,
    },
    {
      user_id: 1,
      valor: 350.00,
      descricao: 'Freelance - Desenvolvimento de site',
      is_deleted: false,
    },
    {
      user_id: 2,
      valor: 2500.00,
      descricao: 'Salário - Janeiro 2025',
      is_deleted: false,
    },
    {
      user_id: 2,
      valor: 120.75,
      descricao: 'Reembolso de despesas',
      is_deleted: false,
    },
    {
      user_id: 3,
      valor: 3200.00,
      descricao: 'Salário - Janeiro 2025',
      is_deleted: false,
    },
    {
      user_id: 3,
      valor: 450.00,
      descricao: 'Bônus de desempenho',
      is_deleted: false,
    },
    {
      user_id: 4,
      valor: 1800.00,
      descricao: 'Salário - Janeiro 2025',
      is_deleted: false,
    },
    {
      user_id: 5,
      valor: 4500.00,
      descricao: 'Salário - Janeiro 2025',
      is_deleted: false,
    },
    {
      user_id: 5,
      valor: 890.25,
      descricao: 'Projeto especial - Consultoria',
      is_deleted: false,
    },
  ]);

  console.log('✅ Finance seeded successfully');
}
