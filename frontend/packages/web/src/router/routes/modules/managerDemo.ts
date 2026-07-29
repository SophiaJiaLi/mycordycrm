import { ManagerDemoRouteEnum } from '@/enums/routeEnum';

import { DEFAULT_LAYOUT } from '../base';
import type { AppRouteRecordRaw } from '../types';

const managerDemo: AppRouteRecordRaw = {
  path: '/manager-demo',
  name: ManagerDemoRouteEnum.MANAGER_DEMO,
  redirect: '/manager-demo/index',
  component: DEFAULT_LAYOUT,
  meta: {
    locale: '销售经理看板',
    permissions: [],
    icon: 'iconicon_data_record',
    hideChildrenInMenu: true,
    collapsedLocale: '销售经理看板',
  },
  children: [
    {
      path: 'index',
      name: ManagerDemoRouteEnum.MANAGER_DEMO_INDEX,
      component: () => import('@/views/manager-demo/index.vue'),
      meta: {
        locale: '销售经理看板',
        permissions: [],
      },
    },
  ],
};

export default managerDemo;
