import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Account } from '../sequelize/models/account.model';
import { Setting } from '../sequelize/models/setting.model';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';

@Module({
  imports: [SequelizeModule.forFeature([Setting, Account])],
  controllers: [SettingsController],
  providers: [SettingsService],
})
export class SettingsModule {}
