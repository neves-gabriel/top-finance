import { Finance } from './finance.entity';

describe('Finance Entity', () => {
  describe('constructor', () => {
    it('should create a finance with provided data', () => {
      const financeData = {
        user_id: 1,
        valor: 1000.50,
        descricao: 'Test finance',
      };

      const finance = new Finance(financeData);

      expect(finance.user_id).toBe(1);
      expect(finance.valor).toBe(1000.50);
      expect(finance.descricao).toBe('Test finance');
      expect(finance.is_deleted).toBe(false);
    });

    it('should set is_deleted to false by default', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
      });

      expect(finance.is_deleted).toBe(false);
    });

    it('should accept is_deleted as true if provided', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
        is_deleted: true,
      });

      expect(finance.is_deleted).toBe(true);
    });

    it('should accept optional fields', () => {
      const finance = new Finance({
        id: 1,
        user_id: 1,
        valor: 500,
        descricao: 'Test',
        created: new Date(),
        updated: new Date(),
      });

      expect(finance.id).toBe(1);
      expect(finance.created).toBeInstanceOf(Date);
      expect(finance.updated).toBeInstanceOf(Date);
    });
  });

  describe('softDelete', () => {
    it('should mark finance as deleted', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
      });

      finance.softDelete();

      expect(finance.is_deleted).toBe(true);
      expect(finance.deleted).toBeInstanceOf(Date);
    });

    it('should set deleted timestamp', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
      });

      const beforeDelete = new Date();
      finance.softDelete();
      const afterDelete = new Date();

      expect(finance.deleted!.getTime()).toBeGreaterThanOrEqual(beforeDelete.getTime());
      expect(finance.deleted!.getTime()).toBeLessThanOrEqual(afterDelete.getTime());
    });
  });

  describe('isDeleted', () => {
    it('should return false for non-deleted finance', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
        is_deleted: false,
      });

      expect(finance.isDeleted()).toBe(false);
    });

    it('should return true for deleted finance', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
        is_deleted: true,
      });

      expect(finance.isDeleted()).toBe(true);
    });
  });

  describe('updateValue', () => {
    it('should update value successfully', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
      });

      finance.updateValue(1000);

      expect(finance.valor).toBe(1000);
    });

    it('should throw error when value is zero', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
      });

      expect(() => finance.updateValue(0)).toThrow('Valor deve ser maior que zero');
    });

    it('should throw error when value is negative', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
      });

      expect(() => finance.updateValue(-100)).toThrow('Valor deve ser maior que zero');
    });

    it('should accept decimal values', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Test',
      });

      finance.updateValue(123.45);

      expect(finance.valor).toBe(123.45);
    });
  });

  describe('updateDescription', () => {
    it('should update description successfully', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Old description',
      });

      finance.updateDescription('New description');

      expect(finance.descricao).toBe('New description');
    });

    it('should trim whitespace from description', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Old description',
      });

      finance.updateDescription('  New description  ');

      expect(finance.descricao).toBe('New description');
    });

    it('should throw error when description is empty', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Old description',
      });

      expect(() => finance.updateDescription('')).toThrow('Descrição não pode ser vazia');
    });

    it('should throw error when description is only whitespace', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Old description',
      });

      expect(() => finance.updateDescription('   ')).toThrow('Descrição não pode ser vazia');
    });

    it('should throw error when description is null', () => {
      const finance = new Finance({
        user_id: 1,
        valor: 500,
        descricao: 'Old description',
      });

      expect(() => finance.updateDescription(null as any)).toThrow('Descrição não pode ser vazia');
    });
  });
});
