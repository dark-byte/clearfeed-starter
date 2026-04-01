import {
  IsDefined,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';
import { SettingDataType } from '../../sequelize/models/setting.model';

export class CreateSettingDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(SettingDataType)
  dataType!: SettingDataType;

  @IsInt()
  @Min(1)
  accountId!: number;

  @IsDefined()
  value!: unknown;
}
