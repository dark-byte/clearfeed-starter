import 'dotenv/config';
import { Module, type ModuleMetadata } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  SequelizeModule,
  type SequelizeModuleOptions,
} from '@nestjs/sequelize';
import { AccountsModule } from './accounts/accounts.module';
import { SettingsModule } from './settings/settings.module';
import config from './sequelize/config';
import { Account } from './sequelize/models/account.model';
import { Setting } from './sequelize/models/setting.model';

const nodeEnv = process.env.NODE_ENV;
const sequelizeEnv =
  nodeEnv === 'development' || nodeEnv === 'test' || nodeEnv === 'production'
    ? nodeEnv
    : 'production';

const sequelizeRootOptions: SequelizeModuleOptions = {
  ...config[sequelizeEnv],
  models: [Account, Setting],
};

const appImports: NonNullable<ModuleMetadata['imports']> = [
  ConfigModule.forRoot({ isGlobal: true }),
  SequelizeModule.forRoot(sequelizeRootOptions),
  AccountsModule,
  SettingsModule,
];

@Module({
  imports: appImports,
  controllers: [],
})
export class AppModule {}
