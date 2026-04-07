import { Op } from 'sequelize';
import {
  AutoIncrement,
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  DeletedAt,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { Account } from './account.model';

export enum SettingDataType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  JSON = 'json',
}

@Table({
  tableName: 'settings',
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      name: 'settings_name_account_id_unique',
      fields: ['name', 'account_id'],
      where: {
        deleted_at: { [Op.is]: null },
      },
    },
  ],
})
export class Setting extends Model<Setting> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string;

  @Column({
    field: 'data_type',
    type: DataType.ENUM(...Object.values(SettingDataType)),
    allowNull: false,
  })
  declare dataType: SettingDataType;

  @ForeignKey(() => Account)
  @Column({
    field: 'account_id',
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare accountId: number;

  @BelongsTo(() => Account)
  declare account: Account;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare value: string;

  @CreatedAt
  @Column({
    field: 'created_at',
    type: DataType.DATE,
  })
  declare createdAt: Date;

  @UpdatedAt
  @Column({
    field: 'updated_at',
    type: DataType.DATE,
  })
  declare updatedAt: Date;

  @DeletedAt
  @Column({
    field: 'deleted_at',
    type: DataType.DATE,
  })
  declare deletedAt: Date | null;
}
