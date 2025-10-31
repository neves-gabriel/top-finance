import { IsOptional, IsNumber, IsPositive, IsString, IsInt, MinLength } from 'class-validator';

export class UpdateFinanceDto {
  @IsOptional()
  @IsInt({ message: 'user_id deve ser um número inteiro' })
  @IsPositive({ message: 'user_id deve ser positivo' })
  user_id?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Valor deve ser um número' })
  @IsPositive({ message: 'Valor deve ser positivo' })
  valor?: number;

  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Descrição deve ter no mínimo 3 caracteres' })
  descricao?: string;
}
