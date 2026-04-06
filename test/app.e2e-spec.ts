import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  INestApplication,
  NotFoundException,
} from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { AccountsService } from '../src/accounts/accounts.service';
import { SettingsService } from '../src/settings/settings.service';
import { SettingDataType } from '../src/sequelize/models/setting.model';

const SEEDED_ACCOUNT = {
  id: 1,
  name: 'Acme Corp',
};

const SEEDED_SETTINGS = {
  timezone: {
    id: 1,
    name: 'timezone',
    dataType: SettingDataType.STRING,
    accountId: 1,
    value: 'UTC',
  },
  maxUsers: {
    id: 2,
    name: 'max_users',
    dataType: SettingDataType.NUMBER,
    accountId: 1,
    value: '100',
  },
  featureEnabled: {
    id: 3,
    name: 'feature_enabled',
    dataType: SettingDataType.BOOLEAN,
    accountId: 1,
    value: 'true',
  },
  uiPreferences: {
    id: 4,
    name: 'ui_preferences',
    dataType: SettingDataType.JSON,
    accountId: 1,
    value: '{"theme":"dark"}',
  },
};

const basicAuthToken = Buffer.from('admin:admin123').toString('base64');
const authHeader = `Basic ${basicAuthToken}`;
const invalidAuthHeader = `Basic ${Buffer.from('admin:wrong-password').toString(
  'base64',
)}`;

describe('APIs (e2e)', () => {
  let app: INestApplication;
  const accountsServiceMock = {
    createAccount: jest.fn(),
  };
  const settingsServiceMock = {
    createSetting: jest.fn(),
    updateSetting: jest.fn(),
    deleteSetting: jest.fn(),
  };
  let httpServer: Parameters<typeof request>[0];

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(AccountsService)
      .useValue(accountsServiceMock)
      .overrideProvider(SettingsService)
      .useValue(settingsServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    httpServer = app.getHttpServer() as Parameters<typeof request>[0];
  });

  it('POST /accounts creates an account', () => {
    accountsServiceMock.createAccount.mockResolvedValue(SEEDED_ACCOUNT);

    return request(httpServer)
      .post('/accounts')
      .send({ name: SEEDED_ACCOUNT.name })
      .expect(201)
      .expect(SEEDED_ACCOUNT);
  });

  it('returns 401 for missing auth credentials on settings', () => {
    return request(httpServer)
      .post('/settings')
      .send({
        name: 'timezone',
        dataType: SettingDataType.STRING,
        accountId: 1,
        value: 'UTC',
      })
      .expect(401);
  });

  it('returns 401 for invalid auth credentials on settings', () => {
    return request(httpServer)
      .post('/settings')
      .set('Authorization', invalidAuthHeader)
      .send({
        name: 'timezone',
        dataType: SettingDataType.STRING,
        accountId: 1,
        value: 'UTC',
      })
      .expect(401);
  });

  it('POST /settings creates a string setting', () => {
    settingsServiceMock.createSetting.mockResolvedValue(
      SEEDED_SETTINGS.timezone,
    );

    return request(httpServer)
      .post('/settings')
      .set('Authorization', authHeader)
      .send({
        name: SEEDED_SETTINGS.timezone.name,
        dataType: SEEDED_SETTINGS.timezone.dataType,
        accountId: SEEDED_SETTINGS.timezone.accountId,
        value: 'UTC',
      })
      .expect(201)
      .expect(SEEDED_SETTINGS.timezone);
  });

  it('POST /settings accepts boolean payload for boolean dataType', async () => {
    settingsServiceMock.createSetting.mockResolvedValue(
      SEEDED_SETTINGS.featureEnabled,
    );

    await request(httpServer)
      .post('/settings')
      .set('Authorization', authHeader)
      .send({
        name: SEEDED_SETTINGS.featureEnabled.name,
        dataType: SEEDED_SETTINGS.featureEnabled.dataType,
        accountId: SEEDED_SETTINGS.featureEnabled.accountId,
        value: true,
      })
      .expect(201)
      .expect(SEEDED_SETTINGS.featureEnabled);

    expect(settingsServiceMock.createSetting).toHaveBeenCalledWith({
      name: SEEDED_SETTINGS.featureEnabled.name,
      dataType: SEEDED_SETTINGS.featureEnabled.dataType,
      accountId: SEEDED_SETTINGS.featureEnabled.accountId,
      value: true,
    });
  });

  it('PATCH /settings/:id updates a setting', () => {
    settingsServiceMock.updateSetting.mockResolvedValue(
      SEEDED_SETTINGS.maxUsers,
    );

    return request(httpServer)
      .patch('/settings/2')
      .set('Authorization', authHeader)
      .send({
        value: 100,
        dataType: SettingDataType.NUMBER,
      })
      .expect(200)
      .expect(SEEDED_SETTINGS.maxUsers);
  });

  it('DELETE /settings/:id deletes a setting', () => {
    settingsServiceMock.deleteSetting.mockResolvedValue({
      id: SEEDED_SETTINGS.uiPreferences.id,
    });

    return request(httpServer)
      .delete('/settings/4')
      .set('Authorization', authHeader)
      .expect(200)
      .expect({ id: SEEDED_SETTINGS.uiPreferences.id });
  });

  it('returns 400 for invalid setting payload', () => {
    settingsServiceMock.createSetting.mockRejectedValue(
      new BadRequestException('value must be a string for dataType string'),
    );

    return request(httpServer)
      .post('/settings')
      .set('Authorization', authHeader)
      .send({
        name: 'timezone',
        dataType: SettingDataType.STRING,
        accountId: 1,
        value: 100,
      })
      .expect(400);
  });

  it('returns 404 when updating a non-existing setting', () => {
    settingsServiceMock.updateSetting.mockRejectedValue(
      new NotFoundException('Setting not found'),
    );

    return request(httpServer)
      .patch('/settings/9999')
      .set('Authorization', authHeader)
      .send({
        value: 'UTC',
        dataType: SettingDataType.STRING,
      })
      .expect(404);
  });

  it('returns 404 when deleting a non-existing setting', () => {
    settingsServiceMock.deleteSetting.mockRejectedValue(
      new NotFoundException('Setting not found'),
    );

    return request(httpServer)
      .delete('/settings/9999')
      .set('Authorization', authHeader)
      .expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
