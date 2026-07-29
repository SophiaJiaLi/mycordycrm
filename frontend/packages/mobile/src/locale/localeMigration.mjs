export const MOBILE_ZH_LOCALE_MIGRATION_KEY = 'CRM-mobile-locale-zh-migration-v3';

const SUPPORTED_LOCALES = new Set(['zh-CN', 'en-US']);

export function resolveMobileLocaleMigration({ locale, migrationCompleted }) {
  if (!migrationCompleted) {
    return {
      targetLocale: 'zh-CN',
      shouldSetLocale: locale !== 'zh-CN',
      shouldMarkMigrated: true,
    };
  }

  if (!SUPPORTED_LOCALES.has(locale)) {
    return {
      targetLocale: 'zh-CN',
      shouldSetLocale: true,
      shouldMarkMigrated: false,
    };
  }

  return {
    targetLocale: locale,
    shouldSetLocale: false,
    shouldMarkMigrated: false,
  };
}

export function prepareMobileLocaleMigration(storage) {
  const migration = resolveMobileLocaleMigration({
    locale: storage.getItem('CRM-locale'),
    migrationCompleted: storage.getItem(MOBILE_ZH_LOCALE_MIGRATION_KEY) === '1',
  });

  if (migration.shouldSetLocale) {
    storage.setItem('CRM-locale', migration.targetLocale);
  }

  return migration;
}

export function completeMobileLocaleMigration(storage, migration) {
  if (migration.shouldMarkMigrated) {
    storage.setItem(MOBILE_ZH_LOCALE_MIGRATION_KEY, '1');
  }
}
