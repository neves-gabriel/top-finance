import { Test, TestingModule } from '@nestjs/testing';
import { UsersClientService } from './users-client.service';
import { ClientProxy } from '@nestjs/microservices';
import { of, throwError } from 'rxjs';

describe('UsersClientService', () => {
  let service: UsersClientService;
  let usersClient: jest.Mocked<ClientProxy>;

  beforeEach(async () => {
    const mockUsersClient = {
      connect: jest.fn().mockResolvedValue(undefined),
      send: jest.fn(),
      emit: jest.fn(),
      close: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersClientService,
        {
          provide: 'USERS_SERVICE',
          useValue: mockUsersClient,
        },
      ],
    }).compile();

    service = module.get<UsersClientService>(UsersClientService);
    usersClient = module.get('USERS_SERVICE');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('onModuleInit', () => {
    it('should connect to users service on module init', async () => {
      await service.onModuleInit();

      expect(usersClient.connect).toHaveBeenCalled();
    });
  });

  describe('userExists', () => {
    it('should return true when user exists', async () => {
      const userId = 1;
      usersClient.send.mockReturnValue(of({ exists: true }));

      const result = await service.userExists(userId);

      expect(usersClient.send).toHaveBeenCalledWith(
        { cmd: 'users.exists' },
        userId,
      );
      expect(result).toBe(true);
    });

    it('should return false when user does not exist', async () => {
      const userId = 999;
      usersClient.send.mockReturnValue(of({ exists: false }));

      const result = await service.userExists(userId);

      expect(usersClient.send).toHaveBeenCalledWith(
        { cmd: 'users.exists' },
        userId,
      );
      expect(result).toBe(false);
    });

    it('should return false when response exists is not true', async () => {
      const userId = 1;
      usersClient.send.mockReturnValue(of({ exists: 'maybe' }));

      const result = await service.userExists(userId);

      expect(result).toBe(false);
    });

    it('should return false on error', async () => {
      const userId = 1;
      usersClient.send.mockReturnValue(
        throwError(() => new Error('Connection error')),
      );

      const result = await service.userExists(userId);

      expect(result).toBe(false);
    });

    it('should handle timeout errors', async () => {
      const userId = 1;
      usersClient.send.mockReturnValue(
        throwError(() => new Error('Timeout')),
      );

      const result = await service.userExists(userId);

      expect(result).toBe(false);
    });
  });

  describe('getUser', () => {
    it('should return user data when found', async () => {
      const userId = 1;
      const userData = {
        id: 1,
        nome: 'Test User',
        email: 'test@example.com',
      };

      usersClient.send.mockReturnValue(of(userData));

      const result = await service.getUser(userId);

      expect(usersClient.send).toHaveBeenCalledWith(
        { cmd: 'users.findOne' },
        userId,
      );
      expect(result).toEqual(userData);
    });

    it('should return null on error', async () => {
      const userId = 999;
      usersClient.send.mockReturnValue(
        throwError(() => new Error('User not found')),
      );

      const result = await service.getUser(userId);

      expect(result).toBeNull();
    });

    it('should handle timeout errors', async () => {
      const userId = 1;
      usersClient.send.mockReturnValue(
        throwError(() => new Error('Timeout')),
      );

      const result = await service.getUser(userId);

      expect(result).toBeNull();
    });

    it('should handle connection errors', async () => {
      const userId = 1;
      usersClient.send.mockReturnValue(
        throwError(() => new Error('Connection refused')),
      );

      const result = await service.getUser(userId);

      expect(result).toBeNull();
    });
  });
});
