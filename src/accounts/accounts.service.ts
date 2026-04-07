import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UniqueConstraintError } from 'sequelize';
import { Account } from '../sequelize/models/account.model';
import { CreateAccountDto } from './dto/create-account.dto';

@Injectable()
export class AccountsService {
  constructor(
    @InjectModel(Account)
    private readonly accountModel: typeof Account,
  ) {}

  async createAccount(payload: CreateAccountDto): Promise<Account> {
    const name = payload.name?.trim();
    if (!name) {
      throw new BadRequestException('Account name is required');
    }

    try {
      return await this.accountModel.create({ name });
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException('Account with this name already exists');
      }
      throw error;
    }
  }
}
