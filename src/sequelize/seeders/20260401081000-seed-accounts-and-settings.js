'use strict';

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const insertedAccounts = await queryInterface.bulkInsert(
      'accounts',
      [
        {
          name: 'Acme Corp',
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
      ],
      { returning: true },
    );

    const accountId = insertedAccounts[0].id;

    await queryInterface.bulkInsert('settings', [
      {
        name: 'timezone',
        data_type: 'string',
        account_id: accountId,
        value: 'UTC',
        created_at: now,
        updated_at: now,
        deleted_at: null,
      },
      {
        name: 'max_users',
        data_type: 'number',
        account_id: accountId,
        value: '100',
        created_at: now,
        updated_at: now,
        deleted_at: null,
      },
      {
        name: 'feature_enabled',
        data_type: 'boolean',
        account_id: accountId,
        value: 'true',
        created_at: now,
        updated_at: now,
        deleted_at: null,
      },
      {
        name: 'ui_preferences',
        data_type: 'json',
        account_id: accountId,
        value: '{"theme":"dark"}',
        created_at: now,
        updated_at: now,
        deleted_at: null,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('settings', null, {});
    await queryInterface.bulkDelete('accounts', null, {});
  },
};
