import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Account } from '../sequelize/models/account.model';
import { Setting, SettingDataType } from '../sequelize/models/setting.model';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Setting)
    private readonly settingModel: typeof Setting,
    @InjectModel(Account)
    private readonly accountModel: typeof Account,
  ) {}

  async createSetting(payload: CreateSettingDto): Promise<Setting> {
    const name = payload.name?.trim();
    if (!name) {
      throw new BadRequestException('Setting name is required');
    }

    await this.ensureAccountExists(payload.accountId);
    const value = this.serializeValue(payload.value, payload.dataType);

    return this.settingModel.create({
      name,
      dataType: payload.dataType,
      accountId: payload.accountId,
      value,
    });
  }

  async updateSetting(id: number, payload: UpdateSettingDto): Promise<Setting> {
    const setting = await this.settingModel.findByPk(id);
    if (!setting) {
      throw new NotFoundException('Setting not found');
    }

    const resolvedName =
      payload.name !== undefined ? payload.name.trim() : setting.name;
    if (!resolvedName) {
      throw new BadRequestException('Setting name is required');
    }

    if (
      payload.dataType !== undefined &&
      payload.dataType !== setting.dataType &&
      payload.value === undefined
    ) {
      throw new BadRequestException('value is required when changing dataType');
    }

    const resolvedDataType = payload.dataType ?? setting.dataType;
    const resolvedAccountId = payload.accountId ?? setting.accountId;
    const resolvedValueInput =
      payload.value !== undefined ? payload.value : setting.value;

    await this.ensureAccountExists(resolvedAccountId);
    const value = this.serializeValue(resolvedValueInput, resolvedDataType);

    await setting.update({
      name: resolvedName,
      dataType: resolvedDataType,
      accountId: resolvedAccountId,
      value,
    });

    return setting;
  }

  async deleteSetting(id: number): Promise<{ id: number }> {
    const setting = await this.settingModel.findByPk(id);
    if (!setting) {
      throw new NotFoundException('Setting not found');
    }
    await setting.destroy();
    return { id };
  }

  private async ensureAccountExists(accountId: number): Promise<void> {
    if (!Number.isInteger(accountId) || accountId <= 0) {
      throw new BadRequestException('accountId must be a positive integer');
    }

    const account = await this.accountModel.findByPk(accountId);
    if (!account) {
      throw new NotFoundException('Account not found');
    }
  }

  private serializeValue(value: unknown, dataType: SettingDataType): string {
    switch (dataType) {
      case SettingDataType.STRING:
        if (typeof value !== 'string') {
          throw new BadRequestException(
            'value must be a string for dataType string',
          );
        }
        return value;
      case SettingDataType.NUMBER:
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          throw new BadRequestException(
            'value must be a finite number for dataType number',
          );
        }
        return String(value);
      case SettingDataType.BOOLEAN:
        if (typeof value !== 'boolean') {
          throw new BadRequestException(
            'value must be a boolean for dataType boolean',
          );
        }
        return String(value);
      case SettingDataType.JSON:
        if (!this.isJsonCompatible(value)) {
          throw new BadRequestException(
            'value must be valid JSON for dataType json',
          );
        }
        return JSON.stringify(value);
      default:
        throw new BadRequestException('Unsupported dataType');
    }
  }

  private isJsonCompatible(value: unknown): boolean {
    if (
      value === undefined ||
      typeof value === 'function' ||
      typeof value === 'symbol'
    ) {
      return false;
    }
    try {
      JSON.stringify(value);
      return true;
    } catch {
      return false;
    }
  }
}
