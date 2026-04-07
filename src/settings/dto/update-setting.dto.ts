import {
  IsDefined,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';
import { SettingDataType } from '../../sequelize/models/setting.model';

export class UpdateSettingDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsEnum(SettingDataType)
  dataType?: SettingDataType;

  @IsOptional()
  @IsInt()
  @Min(1)
  accountId?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsDefined()
  value?: unknown;
}
