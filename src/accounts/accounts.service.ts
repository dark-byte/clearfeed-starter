import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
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

    const existingAccount = await this.accountModel.findOne({
      where: { name },
    });

    if (existingAccount) {
      throw new ConflictException('Account with this name already exists');
    }

    return this.accountModel.create({ name });
  }
}
