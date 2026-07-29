# H5 中文语言迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让已有英文语言状态的 H5 用户在升级后首次启动时自动恢复中文，同时保留后续主动切换英文的能力。

**Architecture:** 新增一个无浏览器依赖的纯函数，根据当前语言和迁移标记计算目标语言及存储动作。H5 入口在初始化 i18n 前应用目标语言，在初始化成功后写入一次性迁移标记；PC 入口不修改。

**Tech Stack:** Vue 3、TypeScript/ES Modules、vue-i18n、Node.js 内置 `node:test`、Vite。

## Global Constraints

- 不删除英文语言包。
- 不永久锁定 H5 为中文。
- 不修改 PC 端语言选择策略。
- 不重构现有国际化框架或语言包目录。
- 迁移标记只在 i18n 初始化成功后写入。

---

### Task 1: 一次性语言迁移决策

**Files:**
- Create: `frontend/packages/mobile/src/locale/localeMigration.mjs`
- Create: `frontend/packages/mobile/src/locale/localeMigration.test.mjs`
- Modify: `frontend/packages/mobile/package.json`

**Interfaces:**
- Consumes: `locale: string | null` 和 `migrationCompleted: boolean`
- Produces: `resolveMobileLocaleMigration({ locale, migrationCompleted })`
- Produces: `MOBILE_ZH_LOCALE_MIGRATION_KEY`
- Returns: `{ targetLocale: 'zh-CN' | 'en-US'; shouldSetLocale: boolean; shouldMarkMigrated: boolean }`

- [ ] **Step 1: 添加测试命令和失败测试**

在 `frontend/packages/mobile/package.json` 的 `scripts` 中增加：

```json
"test:locale": "node --test src/locale/localeMigration.test.mjs"
```

创建测试：

```js
import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveMobileLocaleMigration } from './localeMigration.mjs';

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
```

- [ ] **Step 2: 运行测试并确认按预期失败**

Run:

```bash
npm run test:locale --workspace @cordys/mobile
```

Expected: FAIL，提示无法找到 `localeMigration.mjs`。

- [ ] **Step 3: 实现最小迁移决策**

创建 `localeMigration.mjs`：

```js
export const MOBILE_ZH_LOCALE_MIGRATION_KEY = 'CRM-mobile-locale-zh-migration-v1';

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
```

- [ ] **Step 4: 运行测试并确认通过**

Run:

```bash
npm run test:locale --workspace @cordys/mobile
```

Expected: 4 tests PASS。

- [ ] **Step 5: 提交迁移决策**

```bash
git add frontend/packages/mobile/package.json \
  frontend/packages/mobile/src/locale/localeMigration.mjs \
  frontend/packages/mobile/src/locale/localeMigration.test.mjs
git commit -m "fix: add mobile Chinese locale migration"
```

### Task 2: 在 H5 初始化前应用迁移

**Files:**
- Modify: `frontend/packages/mobile/src/main.ts`
- Test: `frontend/packages/mobile/src/locale/localeMigration.test.mjs`

**Interfaces:**
- Consumes: Task 1 的 `MOBILE_ZH_LOCALE_MIGRATION_KEY`
- Consumes: Task 1 的 `resolveMobileLocaleMigration`
- Produces: H5 i18n 初始化前已设置正确的 `CRM-locale`

- [ ] **Step 1: 扩充失败测试，覆盖缺失语言值**

增加测试：

```js
test('首次访问且没有语言值时使用中文并记录迁移完成', () => {
  assert.deepEqual(
    resolveMobileLocaleMigration({ locale: null, migrationCompleted: false }),
    { targetLocale: 'zh-CN', shouldSetLocale: true, shouldMarkMigrated: true },
  );
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```bash
npm run test:locale --workspace @cordys/mobile
```

Expected: FAIL，因为缺失语言值当前尚未要求写入 `CRM-locale`。

- [ ] **Step 3: 调整纯函数并接入 H5 入口**

将首次迁移的 `shouldSetLocale` 改为：

```js
shouldSetLocale: locale !== 'zh-CN' || locale === null,
```

在 `frontend/packages/mobile/src/main.ts` 中导入迁移模块，并在
`await setupI18n(app)` 前执行：

```ts
const localeMigration = resolveMobileLocaleMigration({
  locale: localStorage.getItem('CRM-locale'),
  migrationCompleted: localStorage.getItem(MOBILE_ZH_LOCALE_MIGRATION_KEY) === '1',
});

if (localeMigration.shouldSetLocale) {
  localStorage.setItem('CRM-locale', localeMigration.targetLocale);
}

await setupI18n(app);

if (localeMigration.shouldMarkMigrated) {
  localStorage.setItem(MOBILE_ZH_LOCALE_MIGRATION_KEY, '1');
}
```

保留现有的无语言默认中文逻辑作为防御性回退，但在迁移后重新读取
`CRM-locale`，避免使用迁移前的旧值。

- [ ] **Step 4: 运行单元测试**

Run:

```bash
npm run test:locale --workspace @cordys/mobile
```

Expected: 5 tests PASS。

- [ ] **Step 5: 运行针对修改文件的静态检查**

Run:

```bash
npx eslint src/main.ts src/locale/localeMigration.mjs src/locale/localeMigration.test.mjs
```

Working directory: `frontend/packages/mobile`

Expected: PASS。若仓库 ESLint 配置不接受 `node:test` 文件，则仅对
`src/main.ts` 和 `src/locale/localeMigration.mjs` 执行并记录限制。

- [ ] **Step 6: 提交入口集成**

```bash
git add frontend/packages/mobile/src/main.ts \
  frontend/packages/mobile/src/locale/localeMigration.mjs \
  frontend/packages/mobile/src/locale/localeMigration.test.mjs
git commit -m "fix: migrate mobile users to Chinese once"
```

### Task 3: 构建与浏览器验收

**Files:**
- Verify only: `frontend/packages/mobile/src/main.ts`
- Verify only: `frontend/packages/mobile/src/locale/localeMigration.mjs`
- Verify only: PC 与 H5 运行页面

**Interfaces:**
- Consumes: 完成的一次性 H5 中文迁移
- Produces: 可重新录制的全中文 H5 起点

- [ ] **Step 1: 运行 H5 类型检查**

Run:

```bash
npm run type:check --workspace @cordys/mobile
```

Expected: 本次修改不产生新的错误。仓库若仍报告既有错误，保存基线并确认错误
不指向 `main.ts` 或 `localeMigration.mjs`。

- [ ] **Step 2: 验证 H5 中文迁移**

重新加载 `http://127.0.0.1:3000/mobile/#/workbench/index`，确认：

```text
首页、客户、线索、商机、我的
我的线索、线索详情、跟进记录、跟进计划
请输入、请选择、取消、创建、暂无数据
```

不再出现：

```text
Home、Account、Lead、Opportunity、Mine
Please Input、Please Select、Cancel、Create、No Data
```

- [ ] **Step 3: 验证 H5 Demo 路径**

依次只读检查并在必要时打开但不提交业务表单：

```text
线索列表 → 线索详情 → 跟进记录 → 客户拜访 Demo
跟进计划 → 客户转换入口 → 商机列表
```

确认页面导航、字段、按钮、空状态和提示均为中文。

- [ ] **Step 4: 复核 PC 端**

打开 `http://127.0.0.1:5173/#/lead/index` 和销售经理看板，确认菜单、表格、
详情与看板均为中文。由此确认此前 PC 录制片段可继续使用。

- [ ] **Step 5: 准备重新录制**

将 H5 视口设置为 `430 × 850`，登录销售员账号并停在“我的线索”列表，目标
线索“上海星海旅行社暑期团队采购”可见。通知用户重新开始 H5 竖屏录制。
