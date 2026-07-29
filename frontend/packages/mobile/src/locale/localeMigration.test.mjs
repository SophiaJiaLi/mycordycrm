import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  completeMobileLocaleMigration,
  MOBILE_ZH_LOCALE_MIGRATION_KEY,
  prepareMobileLocaleMigration,
  resolveMobileLocaleMigration,
} from './localeMigration.mjs';

function createMemoryStorage(entries = {}) {
  const values = new Map(Object.entries(entries));
  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test('首次升级时把旧英文状态迁移为中文', () => {
  assert.deepEqual(
    resolveMobileLocaleMigration({ locale: 'en-US', migrationCompleted: false }),
    { targetLocale: 'zh-CN', shouldSetLocale: true, shouldMarkMigrated: true },
  );
});

test('首次升级时保持已有中文并记录迁移完成', () => {
  assert.deepEqual(
    resolveMobileLocaleMigration({ locale: 'zh-CN', migrationCompleted: false }),
    { targetLocale: 'zh-CN', shouldSetLocale: false, shouldMarkMigrated: true },
  );
});

test('迁移完成后保留用户主动选择的英文', () => {
  assert.deepEqual(
    resolveMobileLocaleMigration({ locale: 'en-US', migrationCompleted: true }),
    { targetLocale: 'en-US', shouldSetLocale: false, shouldMarkMigrated: false },
  );
});

test('非法语言值回退到中文', () => {
  assert.deepEqual(
    resolveMobileLocaleMigration({ locale: 'invalid', migrationCompleted: true }),
    { targetLocale: 'zh-CN', shouldSetLocale: true, shouldMarkMigrated: false },
  );
});

test('初始化前切换为中文，初始化完成前不写迁移标记', () => {
  const storage = createMemoryStorage({ 'CRM-locale': 'en-US' });

  const migration = prepareMobileLocaleMigration(storage);

  assert.equal(storage.getItem('CRM-locale'), 'zh-CN');
  assert.equal(storage.getItem(MOBILE_ZH_LOCALE_MIGRATION_KEY), null);
  assert.equal(migration.shouldMarkMigrated, true);
});

test('i18n 初始化成功后写入迁移标记', () => {
  const storage = createMemoryStorage({ 'CRM-locale': 'en-US' });
  const migration = prepareMobileLocaleMigration(storage);

  completeMobileLocaleMigration(storage, migration);

  assert.equal(storage.getItem(MOBILE_ZH_LOCALE_MIGRATION_KEY), '1');
});

test('应用挂载时不使用浏览器语言覆盖已迁移的用户语言', () => {
  const appSource = readFileSync(new URL('../App.vue', import.meta.url), 'utf8');

  assert.doesNotMatch(appSource, /changeLocale\(navigator\.language/);
});
