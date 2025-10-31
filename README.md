# top-finance

Microserviço de gerenciamento de finanças dos usuários com NestJS e PostgreSQL.

## Stack

- NestJS + TypeScript
- PostgreSQL + Knex.js
- TCP Transport
- Jest

## Arquitetura

Segue DDD com separação em camadas: domain, application, infrastructure e presentation.

Integra-se com o microserviço top-users via TCP para validação de user_id.

## Entidade

```typescript
{
  id: number;
  user_id: number;
  valor: number;
  descricao: string;
  is_deleted: boolean;
  created: Date;
  updated: Date;
  deleted?: Date;
}
```

## Instalação

**Importante**: O microserviço top-users deve estar rodando na porta 3334.

```bash
npm install
cp .env.example .env
```

Configure o `.env`:

```env
NODE_ENV=development
TCP_PORT=3335

DB_HOST=localhost
DB_PORT=5433
DB_NAME=finance_db
DB_USER=postgres
DB_PASSWORD=postgres

USERS_SERVICE_HOST=localhost
USERS_SERVICE_PORT=3334
```

Execute as migrations:

```bash
npm run migrate:latest
npm run seed:run  # opcional
```

## Executar

```bash
# desenvolvimento
npm run start:dev

# produção
npm run build
npm run start:prod
```

## Testes

```bash
# testes E2E (requer top-users rodando)
npm run test:e2e

# testes unitários com cobertura
npm run test:cov
```

Cobertura mínima: 80% (branches, functions, lines, statements).

## Migrations

```bash
npm run migrate:make nome_da_migration
npm run migrate:latest
npm run migrate:rollback
```

## Comunicação

Microserviço TCP na porta 3335. Comandos disponíveis:

- `finance.create` - Criar finança
- `finance.findAll` - Listar (com paginação e filtro por user_id)
- `finance.findOne` - Buscar por ID
- `finance.update` - Atualizar
- `finance.delete` - Soft delete

## Validação de Integridade

O user_id é validado em tempo real via comunicação TCP com o top-users antes de criar ou atualizar finanças.

## Notas

- Implementa soft delete
- Valida existência do usuário antes de criar/atualizar
- Requer top-users rodando para funcionar corretamente

---

**Desenvolvido por Gabriel Neves**
