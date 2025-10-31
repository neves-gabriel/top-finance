export class Finance {
  id?: number;
  user_id: number;
  valor: number;
  descricao: string;
  is_deleted: boolean;
  created?: Date;
  updated?: Date;
  deleted?: Date;

  constructor(partial: Partial<Finance>) {
    Object.assign(this, partial);

    // Defaults
    if (this.is_deleted === undefined) {
      this.is_deleted = false;
    }
  }

  // Domain methods
  softDelete(): void {
    this.is_deleted = true;
    this.deleted = new Date();
  }

  isDeleted(): boolean {
    return this.is_deleted;
  }

  updateValue(newValue: number): void {
    if (newValue <= 0) {
      throw new Error('Valor deve ser maior que zero');
    }
    this.valor = newValue;
  }

  updateDescription(newDescription: string): void {
    if (!newDescription || newDescription.trim().length === 0) {
      throw new Error('Descrição não pode ser vazia');
    }
    this.descricao = newDescription.trim();
  }
}
