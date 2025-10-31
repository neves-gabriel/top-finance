import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

@Injectable()
export class UsersClientService implements OnModuleInit {
  constructor(
    @Inject('USERS_SERVICE')
    private readonly usersClient: ClientProxy,
  ) {}

  async onModuleInit() {
    await this.usersClient.connect();
  }

  async userExists(userId: number): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.usersClient.send({ cmd: 'users.exists' }, userId).pipe(
          timeout(5000),
        ),
      );
      return response.exists === true;
    } catch (error) {
      console.error(`Error checking if user ${userId} exists:`, error);
      return false;
    }
  }

  async getUser(userId: number): Promise<any> {
    try {
      return await firstValueFrom(
        this.usersClient.send({ cmd: 'users.findOne' }, userId).pipe(
          timeout(5000),
        ),
      );
    } catch (error) {
      console.error(`Error fetching user ${userId}:`, error);
      return null;
    }
  }
}
