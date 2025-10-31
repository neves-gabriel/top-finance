import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('finance', (table) => {
    table.increments('id').primary();
    table.integer('user_id').notNullable();
    table.decimal('valor', 10, 2).notNullable();
    table.text('descricao').notNullable();
    table.boolean('is_deleted').notNullable().defaultTo(false);
    table.timestamp('created').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated').notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted').nullable();

    table.index('user_id');
    table.index('is_deleted');
    table.index(['user_id', 'is_deleted']);
  });

  await knex.raw(`
    CREATE OR REPLACE FUNCTION update_updated_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER update_finance_updated
    BEFORE UPDATE ON finance
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_column();
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('finance');
  await knex.raw('DROP FUNCTION IF EXISTS update_updated_column CASCADE');
}
