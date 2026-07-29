<template>
  <div class="manager-board">
    <header class="board-header">
      <div>
        <div class="title-line">
          <h1>销售经理看板</h1>
          <n-tag type="warning" size="small" round>原型演示</n-tag>
        </div>
        <p>华东大区 · 客户跟进与外勤拜访概览</p>
      </div>
      <div class="header-actions">
        <n-select v-model:value="department" :options="departmentOptions" class="w-[150px]" />
        <n-select v-model:value="period" :options="periodOptions" class="w-[130px]" />
        <n-button secondary @click="refreshBoard">
          <template #icon><CrmIcon type="iconicon_refresh" /></template>
          刷新
        </n-button>
      </div>
    </header>

    <n-alert type="warning" :show-icon="false" class="demo-alert">
      当前页面为销售经理看板交互原型，统计、定位、照片和录音均为演示数据。
    </n-alert>

    <section class="metric-grid">
      <article v-for="item in metrics" :key="item.label" class="metric-card">
        <div class="metric-icon" :style="{ color: item.color, background: item.background }">
          <CrmIcon :type="item.icon" :size="22" />
        </div>
        <div class="metric-content">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
          <small :class="{ danger: item.danger }">{{ item.tip }}</small>
        </div>
      </article>
    </section>

    <section class="board-main">
      <div class="panel trend-panel">
        <div class="panel-header">
          <div>
            <h2>团队跟进趋势</h2>
            <p>近 7 天跟进记录与有效拜访</p>
          </div>
          <div class="legend">
            <span><i class="legend-follow"></i>跟进记录</span>
            <span><i class="legend-visit"></i>有效拜访</span>
          </div>
        </div>
        <div class="chart">
          <div v-for="item in trend" :key="item.day" class="chart-column">
            <div class="bar-area">
              <i class="bar-follow" :style="{ height: `${item.follow * 6}px` }"></i>
              <i class="bar-visit" :style="{ height: `${item.visit * 6}px` }"></i>
            </div>
            <span>{{ item.day }}</span>
          </div>
        </div>
      </div>

      <div class="panel funnel-panel">
        <div class="panel-header">
          <div>
            <h2>业务推进概览</h2>
            <p>线索、客户、商机与订单</p>
          </div>
        </div>
        <div class="funnel-list">
          <div v-for="item in funnel" :key="item.label" class="funnel-item">
            <div class="funnel-label">
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </div>
            <div class="funnel-track">
              <i :style="{ width: item.width, background: item.color }"></i>
            </div>
            <small>{{ item.tip }}</small>
          </div>
        </div>
      </div>
    </section>

    <section class="panel activity-panel">
      <div class="panel-header">
        <div>
          <h2>最近拜访活动</h2>
          <p>定位、照片、录音与下一步行动统一查看</p>
        </div>
        <div class="activity-filters">
          <n-input v-model:value="keyword" clearable placeholder="搜索客户或销售员" class="w-[210px]" />
          <n-select v-model:value="activityStatus" :options="statusOptions" class="w-[130px]" />
        </div>
      </div>

      <div class="activity-table">
        <div class="activity-row activity-head">
          <span>销售员</span>
          <span>客户 / 线索</span>
          <span>拜访时间</span>
          <span>定位状态</span>
          <span>现场资料</span>
          <span>拜访结果</span>
          <span>下一步行动</span>
          <span>操作</span>
        </div>
        <div v-for="item in filteredActivities" :key="item.id" class="activity-row">
          <div class="salesperson">
            <span class="avatar">{{ item.owner.slice(-1) }}</span>
            <div
              ><strong>{{ item.owner }}</strong
              ><small>{{ item.department }}</small></div
            >
          </div>
          <div class="customer-cell">
            <strong>{{ item.customer }}</strong>
            <small>{{ item.contact }}</small>
          </div>
          <div>{{ item.time }}</div>
          <div>
            <n-tag :type="item.locationOk ? 'success' : 'warning'" size="small" round>
              {{ item.locationOk ? '定位正常' : '定位异常' }}
            </n-tag>
            <small class="distance">{{ item.distance }}</small>
          </div>
          <div class="evidence">
            <span><CrmIcon type="iconicon_image" /> {{ item.photos }} 张</span>
            <span><CrmIcon type="iconicon_data_record" /> {{ item.audio }}</span>
          </div>
          <div
            ><n-tag :type="item.resultType" size="small">{{ item.result }}</n-tag></div
          >
          <div class="next-action">{{ item.nextAction }}</div>
          <div><n-button text type="primary" @click="openDetail(item)">查看详情</n-button></div>
        </div>
      </div>
    </section>

    <n-modal v-model:show="detailVisible" preset="card" class="visit-detail-modal" title="客户拜访详情">
      <template v-if="activeVisit">
        <div class="detail-title">
          <div>
            <h3>{{ activeVisit.customer }}</h3>
            <p>{{ activeVisit.owner }} · {{ activeVisit.time }}</p>
          </div>
          <n-tag type="success" round>有效拜访</n-tag>
        </div>
        <div class="detail-grid">
          <div class="map-card">
            <div class="map-pattern"></div>
            <div class="map-pin"><CrmIcon type="iconicon_location" :size="24" /></div>
            <div class="map-info">
              <strong>定位打卡成功</strong>
              <span>上海市浦东新区世纪大道 100 号</span>
              <small>31.235420, 121.506377 · 精度 18 米</small>
            </div>
          </div>
          <div class="detail-summary">
            <label>客户反馈</label>
            <p>客户认可景区亲子产品，希望获取暑期团队阶梯价格。</p>
            <label>下一步行动</label>
            <p>7 月 31 日前提供团队报价，并确认预约、退款和结算规则。</p>
          </div>
        </div>
        <div class="evidence-title">现场资料</div>
        <div class="evidence-detail">
          <div class="photo-demo"><CrmIcon type="iconicon_image" :size="28" /><span>客户拜访现场照片.jpg</span></div>
          <div class="audio-demo">
            <n-button circle type="primary" @click="toggleAudio">
              <CrmIcon :type="playing ? 'iconicon_stop_circle' : 'iconicon_play'" />
            </n-button>
            <div>
              <strong>拜访沟通录音.m4a</strong>
              <div class="audio-progress"><i :style="{ width: playing ? '68%' : '16%' }"></i></div>
              <small>{{ playing ? '00:12 / 00:18' : '00:00 / 00:18' }}</small>
            </div>
          </div>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
  import { NAlert, NButton, NInput, NModal, NSelect, NTag, useMessage } from 'naive-ui';

  import CrmIcon from '@/components/pure/crm-icon-font/index.vue';

  type ResultTag = 'success' | 'warning' | 'error' | 'info' | 'default' | 'primary';

  interface VisitActivity {
    id: number;
    owner: string;
    department: string;
    customer: string;
    contact: string;
    time: string;
    locationOk: boolean;
    distance: string;
    photos: number;
    audio: string;
    result: string;
    resultType: ResultTag;
    nextAction: string;
  }

  const message = useMessage();
  const department = ref('east');
  const period = ref('week');
  const keyword = ref('');
  const activityStatus = ref('all');
  const detailVisible = ref(false);
  const activeVisit = ref<VisitActivity>();
  const playing = ref(false);

  const departmentOptions = [
    { label: '华东大区', value: 'east' },
    { label: '上海销售组', value: 'shanghai' },
    { label: '杭州销售组', value: 'hangzhou' },
  ];
  const periodOptions = [
    { label: '本周', value: 'week' },
    { label: '本月', value: 'month' },
    { label: '本季度', value: 'quarter' },
  ];
  const statusOptions = [
    { label: '全部状态', value: 'all' },
    { label: '定位正常', value: 'normal' },
    { label: '定位异常', value: 'abnormal' },
  ];

  const metrics = [
    {
      label: '今日跟进',
      value: '28',
      tip: '较昨日 +12%',
      icon: 'iconicon_data_record',
      color: '#3370ff',
      background: '#edf3ff',
    },
    {
      label: '有效拜访',
      value: '12',
      tip: '打卡完成率 92%',
      icon: 'iconicon_location',
      color: '#18a058',
      background: '#eaf8f0',
    },
    {
      label: '待跟进客户',
      value: '16',
      tip: '其中 3 个即将超期',
      icon: 'iconicon_customer',
      color: '#f0a020',
      background: '#fff7e8',
    },
    {
      label: '在跟商机金额',
      value: '¥128万',
      tip: '本周新增 ¥30万',
      icon: 'iconicon_chart_pie',
      color: '#7c3aed',
      background: '#f3efff',
    },
    {
      label: '定位异常',
      value: '2',
      tip: '需要经理复核',
      danger: true,
      icon: 'iconicon_stop_circle',
      color: '#d03050',
      background: '#fff0f2',
    },
  ];

  const trend = [
    { day: '周一', follow: 16, visit: 8 },
    { day: '周二', follow: 22, visit: 11 },
    { day: '周三', follow: 18, visit: 9 },
    { day: '周四', follow: 27, visit: 14 },
    { day: '周五', follow: 24, visit: 12 },
    { day: '周六', follow: 13, visit: 7 },
    { day: '今天', follow: 28, visit: 12 },
  ];

  const funnel = [
    { label: '正在跟进线索', value: 46, width: '92%', color: '#3370ff', tip: '高意向 18 条' },
    { label: '重点客户', value: 25, width: '72%', color: '#36ad6a', tip: '本周新增 4 个' },
    { label: '进行中商机', value: 17, width: '56%', color: '#8b5cf6', tip: '预计金额 128 万' },
    { label: '待执行订单', value: 8, width: '36%', color: '#f0a020', tip: '订单金额 76 万' },
  ];

  const activities: VisitActivity[] = [
    {
      id: 1,
      owner: '华东销售员',
      department: '上海销售组',
      customer: '上海星海旅行社有限公司',
      contact: '张伟 · 138****1001',
      time: '今天 14:26',
      locationOk: true,
      distance: '距客户地址 36 米',
      photos: 2,
      audio: '00:18',
      result: '有效拜访',
      resultType: 'success',
      nextAction: '7 月 31 日前提交团队报价',
    },
    {
      id: 2,
      owner: '李敏',
      department: '上海销售组',
      customer: '云途国际旅行服务',
      contact: '王经理 · 139****2038',
      time: '今天 11:08',
      locationOk: true,
      distance: '距客户地址 82 米',
      photos: 1,
      audio: '01:42',
      result: '继续跟进',
      resultType: 'warning',
      nextAction: '确认国庆团队预计人数',
    },
    {
      id: 3,
      owner: '陈昊',
      department: '杭州销售组',
      customer: '杭州乐游文旅有限公司',
      contact: '刘女士 · 137****8821',
      time: '昨天 16:40',
      locationOk: false,
      distance: '偏离客户地址 2.3km',
      photos: 0,
      audio: '00:36',
      result: '待复核',
      resultType: 'error',
      nextAction: '补充定位异常原因',
    },
  ];

  const filteredActivities = computed(() =>
    activities.filter((item) => {
      const matchKeyword = !keyword.value || `${item.owner}${item.customer}`.includes(keyword.value);
      const matchStatus =
        activityStatus.value === 'all' ||
        (activityStatus.value === 'normal' && item.locationOk) ||
        (activityStatus.value === 'abnormal' && !item.locationOk);
      return matchKeyword && matchStatus;
    })
  );

  function refreshBoard() {
    message.success('看板数据已刷新');
  }

  function openDetail(item: VisitActivity) {
    activeVisit.value = item;
    playing.value = false;
    detailVisible.value = true;
  }

  function toggleAudio() {
    playing.value = !playing.value;
    if (playing.value) message.info('正在播放演示录音');
  }
</script>

<style lang="less" scoped>
  .manager-board {
    overflow: auto;
    padding: 20px;
    min-width: 1100px;
    min-height: 100%;
    color: var(--text-n1);
    background: #f5f7fb;
  }
  .board-header,
  .title-line,
  .header-actions,
  .panel-header,
  .legend,
  .activity-filters,
  .detail-title {
    display: flex;
    align-items: center;
  }
  .board-header {
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .title-line {
    gap: 10px;
  }
  h1,
  h2,
  h3,
  p {
    margin: 0;
  }
  h1 {
    font-size: 24px;
  }
  .board-header p,
  .panel-header p {
    margin-top: 5px;
    font-size: 13px;
    color: var(--text-n5);
  }
  .header-actions,
  .activity-filters {
    gap: 10px;
  }
  .demo-alert {
    margin-bottom: 14px;
  }
  .metric-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(180px, 1fr));
    gap: 12px;
  }
  .metric-card,
  .panel {
    border: 1px solid #e8ebf2;
    border-radius: 10px;
    background: #ffffff;
    box-shadow: 0 2px 8px rgb(15 23 42 / 3%);
  }
  .metric-card {
    display: flex;
    align-items: center;
    padding: 18px;
    min-height: 112px;
    gap: 14px;
  }
  .metric-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 44px;
    height: 44px;
    border-radius: 10px;
    flex: none;
  }
  .metric-content {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }
  .metric-content span {
    font-size: 13px;
    color: var(--text-n4);
  }
  .metric-content strong {
    margin: 4px 0 2px;
    font-size: 25px;
    line-height: 31px;
  }
  .metric-content small {
    white-space: nowrap;
    color: #36ad6a;
  }
  .metric-content small.danger {
    color: #d03050;
  }
  .board-main {
    display: grid;
    grid-template-columns: 1.55fr 1fr;
    gap: 12px;
    margin-top: 12px;
  }
  .panel {
    padding: 18px 20px;
  }
  .panel-header {
    justify-content: space-between;
    margin-bottom: 18px;
  }
  .panel-header h2 {
    font-size: 16px;
  }
  .legend {
    font-size: 12px;
    color: var(--text-n4);
    gap: 16px;
  }
  .legend span {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .legend i {
    width: 9px;
    height: 9px;
    border-radius: 2px;
  }
  .legend-follow {
    background: #3370ff;
  }
  .legend-visit {
    background: #8bb1ff;
  }
  .chart {
    display: flex;
    justify-content: space-around;
    align-items: flex-end;
    height: 180px;
    border-bottom: 1px solid #e8ebf2;
    background: repeating-linear-gradient(to top, transparent 0, transparent 44px, #f0f2f6 45px);
  }
  .chart-column {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    height: 100%;
    font-size: 12px;
    color: var(--text-n5);
    flex: 1;
    flex-direction: column;
    gap: 8px;
  }
  .bar-area {
    display: flex;
    align-items: flex-end;
    height: 145px;
    gap: 5px;
  }
  .bar-area i {
    display: block;
    width: 12px;
    max-height: 140px;
    border-radius: 3px 3px 0 0;
    transition: height 0.3s;
  }
  .bar-follow {
    background: #3370ff;
  }
  .bar-visit {
    background: #8bb1ff;
  }
  .funnel-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 20px;
  }
  .funnel-label {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .funnel-label span {
    font-size: 13px;
    color: var(--text-n3);
  }
  .funnel-label strong {
    font-size: 20px;
  }
  .funnel-track {
    overflow: hidden;
    margin: 8px 0 5px;
    height: 7px;
    border-radius: 6px;
    background: #edf0f5;
  }
  .funnel-track i {
    display: block;
    height: 100%;
    border-radius: inherit;
  }
  .funnel-item small {
    color: var(--text-n5);
  }
  .activity-panel {
    margin-top: 12px;
  }
  .activity-table {
    overflow: hidden;
    border: 1px solid #edf0f5;
    border-radius: 8px;
  }
  .activity-row {
    display: grid;
    align-items: center;
    min-height: 66px;
    font-size: 13px;
    border-bottom: 1px solid #edf0f5;
    grid-template-columns: 1.05fr 1.7fr 0.9fr 1.1fr 0.95fr 0.8fr 1.5fr 0.65fr;
  }
  .activity-row:last-child {
    border-bottom: 0;
  }
  .activity-row > * {
    padding: 10px 12px;
    min-width: 0;
  }
  .activity-head {
    min-height: 42px;
    font-weight: 500;
    color: var(--text-n4);
    background: #f7f8fa;
  }
  .salesperson,
  .customer-cell,
  .evidence {
    display: flex;
  }
  .salesperson {
    align-items: center;
    gap: 9px;
  }
  .salesperson div,
  .customer-cell {
    min-width: 0;
    flex-direction: column;
  }
  .salesperson small,
  .customer-cell small,
  .distance {
    display: block;
    overflow: hidden;
    margin-top: 3px;
    font-size: 11px;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text-n5);
  }
  .avatar {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    color: #ffffff;
    background: linear-gradient(135deg, #3370ff, #7c9cff);
    flex: none;
  }
  .customer-cell strong,
  .next-action {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .evidence {
    flex-direction: column;
    gap: 4px;
    color: var(--primary-8);
  }
  .evidence span {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .detail-title {
    justify-content: space-between;
    padding-bottom: 16px;
    border-bottom: 1px solid #edf0f5;
  }
  .detail-title h3 {
    font-size: 18px;
  }
  .detail-title p {
    margin-top: 5px;
    color: var(--text-n5);
  }
  .detail-grid {
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    gap: 16px;
    margin-top: 16px;
  }
  .map-card {
    position: relative;
    overflow: hidden;
    height: 200px;
    border-radius: 9px;
    background: #e8eef4;
  }
  .map-pattern {
    position: absolute;
    background: linear-gradient(28deg, transparent 46%, #ffffff 47%, #ffffff 52%, transparent 53%),
      linear-gradient(118deg, transparent 45%, #d4dee8 46%, #d4dee8 50%, transparent 51%);
    background-size: 80px 80px, 110px 110px;
    opacity: 0.7;
    inset: 0;
  }
  .map-pin {
    position: absolute;
    top: 52px;
    left: 48%;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 42px;
    height: 42px;
    border: 4px solid #ffffff;
    border-radius: 50% 50% 50% 0;
    color: #ffffff;
    background: #3370ff;
    box-shadow: 0 4px 12px rgb(51 112 255 / 35%);
    transform: rotate(-45deg);
  }
  .map-pin :deep(.crm-icon) {
    transform: rotate(45deg);
  }
  .map-info {
    position: absolute;
    right: 10px;
    bottom: 10px;
    left: 10px;
    display: flex;
    padding: 10px 12px;
    border-radius: 7px;
    flex-direction: column;
    background: rgb(255 255 255 / 94%);
  }
  .map-info span {
    margin: 3px 0;
    font-size: 12px;
  }
  .map-info small {
    color: var(--text-n5);
  }
  .detail-summary {
    padding: 14px;
    border-radius: 9px;
    background: #f7f8fa;
  }
  .detail-summary label,
  .evidence-title {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-n4);
  }
  .detail-summary p {
    margin: 5px 0 17px;
    line-height: 21px;
  }
  .evidence-title {
    margin: 20px 0 10px;
  }
  .evidence-detail {
    display: grid;
    grid-template-columns: 1fr 1.5fr;
    gap: 12px;
  }
  .photo-demo,
  .audio-demo {
    display: flex;
    align-items: center;
    padding: 14px;
    min-height: 76px;
    border: 1px solid #e7eaf0;
    border-radius: 8px;
    gap: 12px;
  }
  .photo-demo {
    color: #3370ff;
    background: linear-gradient(135deg, #edf4ff, #f9fbff);
  }
  .photo-demo span {
    color: var(--text-n2);
  }
  .audio-demo > div {
    min-width: 0;
    flex: 1;
  }
  .audio-progress {
    overflow: hidden;
    margin: 7px 0 4px;
    height: 4px;
    border-radius: 3px;
    background: #e7eaf0;
  }
  .audio-progress i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: #3370ff;
    transition: width 0.4s;
  }
  .audio-demo small {
    color: var(--text-n5);
  }
</style>

<style lang="less">
  .visit-detail-modal {
    width: 820px;
  }
</style>
