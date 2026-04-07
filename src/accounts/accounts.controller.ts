import { Body, Controller, Post } from '@nestjs/common';
import { Account } from '../sequelize/models/account.model';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  create(@Body() payload: CreateAccountDto): Promise<Account> {
    return this.accountsService.createAccount(payload);
  }
}
