import { IsNotEmpty, IsNumber, IsPositive, IsString, IsInt, MinLength } from 'class-validator';

export class CreateFinanceDto {
  @IsNotEmpty({ message: 'user_id é obrigatório' })
  @IsInt({ message: 'user_id deve ser um número inteiro' })
  @IsPositive({ message: 'user_id deve ser positivo' })
  user_id: number;

  @IsNotEmpty({ message: 'Valor é obrigatório' })
  @IsNumber({}, { message: 'Valor deve ser um número' })
  @IsPositive({ message: 'Valor deve ser positivo' })
  valor: number;

  @IsNotEmpty({ message: 'Descrição é obrigatória' })
  @IsString()
  @MinLength(3, { message: 'Descrição deve ter no mínimo 3 caracteres' })
  descricao: string;
}
