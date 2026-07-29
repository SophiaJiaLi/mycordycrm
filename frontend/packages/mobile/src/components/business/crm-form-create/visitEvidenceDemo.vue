<template>
  <section class="visit-demo">
    <div class="visit-demo__heading">
      <div>
        <div class="visit-demo__title">客户现场拜访</div>
        <div class="visit-demo__subtitle">定位和录音将与本次跟进记录一起保存</div>
      </div>
      <van-tag plain type="warning">原型演示</van-tag>
    </div>

    <div class="visit-demo__block">
      <div class="visit-demo__block-title">
        <van-icon name="location-o" />
        到达打卡
      </div>
      <template v-if="checkedIn">
        <div class="visit-demo__success">
          <van-icon name="checked" />
          <div>
            <div class="visit-demo__success-title">定位打卡成功</div>
            <div class="visit-demo__address">上海市浦东新区世纪大道 100 号</div>
            <div class="visit-demo__meta">{{ checkinTime }} · 定位精度 18 米</div>
          </div>
        </div>
        <div class="visit-demo__coordinates">31.235420, 121.506377 · GCJ-02</div>
      </template>
      <van-button
        v-else
        type="primary"
        block
        round
        :loading="locating"
        loading-text="正在获取当前位置..."
        @click="handleCheckin"
      >
        获取当前位置并打卡
      </van-button>
    </div>

    <div class="visit-demo__block">
      <div class="visit-demo__block-title">
        <van-icon name="volume-o" />
        拜访录音
      </div>
      <div v-if="recording" class="visit-demo__recording">
        <span class="visit-demo__recording-dot"></span>
        <span>录音中</span>
        <strong>{{ formatDuration(duration) }}</strong>
        <div class="visit-demo__wave">
          <i v-for="index in 16" :key="index" :style="{ height: `${8 + ((index * 7) % 20)}px` }"></i>
        </div>
      </div>
      <div v-else-if="recorded" class="visit-demo__audio">
        <van-button round size="small" icon="play-circle-o" type="primary" plain @click="showToast('正在试听演示录音')">
          试听
        </van-button>
        <div class="visit-demo__audio-info">
          <div>拜访沟通录音.m4a</div>
          <span>{{ formatDuration(duration) }} · 已上传</span>
        </div>
        <van-icon name="delete-o" class="visit-demo__delete" @click="resetRecording" />
      </div>
      <van-button v-if="!recording && !recorded" plain type="primary" block round @click="startRecording">
        <van-icon name="volume-o" />
        开始录音
      </van-button>
      <van-button v-if="recording" type="danger" block round @click="stopRecording"> 停止并保存录音 </van-button>
      <div class="visit-demo__notice"> 点击开始即表示已获得客户录音授权。正式版本将调用微信录音与定位能力。 </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { showToast } from 'vant';

  const checkedIn = ref(false);
  const locating = ref(false);
  const checkinTime = ref('');
  const recording = ref(false);
  const recorded = ref(false);
  const duration = ref(0);
  let timer: number | undefined;

  function handleCheckin() {
    locating.value = true;
    window.setTimeout(() => {
      const now = new Date();
      checkinTime.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      checkedIn.value = true;
      locating.value = false;
      showToast('定位打卡成功');
    }, 900);
  }

  function startRecording() {
    recording.value = true;
    duration.value = 0;
    timer = window.setInterval(() => {
      duration.value += 1;
    }, 1000);
  }

  function stopRecording() {
    if (timer) window.clearInterval(timer);
    timer = undefined;
    recording.value = false;
    recorded.value = true;
    if (duration.value === 0) duration.value = 1;
    showToast('录音已保存并上传');
  }

  function resetRecording() {
    recorded.value = false;
    duration.value = 0;
  }

  function formatDuration(value: number) {
    const minutes = Math.floor(value / 60);
    const seconds = value % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  onBeforeUnmount(() => {
    if (timer) window.clearInterval(timer);
  });
</script>

<style lang="less" scoped>
  .visit-demo {
    margin: 16px 16px 0;
    padding: 16px;
    border: 1px solid var(--primary-2);
    border-radius: 12px;
    background: linear-gradient(180deg, var(--primary-1, #f3f8ff) 0%, #ffffff 38%);
  }
  .visit-demo__heading,
  .visit-demo__block-title,
  .visit-demo__success,
  .visit-demo__audio,
  .visit-demo__recording {
    display: flex;
    align-items: center;
  }
  .visit-demo__heading {
    justify-content: space-between;
    margin-bottom: 16px;
  }
  .visit-demo__title {
    font-size: 17px;
    font-weight: 600;
    color: var(--text-n1);
  }
  .visit-demo__subtitle,
  .visit-demo__meta,
  .visit-demo__notice,
  .visit-demo__audio-info span {
    font-size: 12px;
    color: var(--text-n5);
  }
  .visit-demo__subtitle {
    margin-top: 4px;
  }
  .visit-demo__block {
    padding: 14px;
    border-radius: 10px;
    background: #ffffff;
    box-shadow: 0 2px 12px rgb(31 35 41 / 6%);
  }
  .visit-demo__block + .visit-demo__block {
    margin-top: 12px;
  }
  .visit-demo__block-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 500;
    color: var(--text-n2);
    gap: 6px;
  }
  .visit-demo__block-title .van-icon {
    font-size: 19px;
    color: var(--primary-8);
  }
  .visit-demo__success {
    align-items: flex-start;
    gap: 10px;
  }
  .visit-demo__success > .van-icon {
    margin-top: 2px;
    font-size: 22px;
    color: var(--success-6, #34c759);
  }
  .visit-demo__success-title {
    font-weight: 600;
    color: var(--success-7, #1f9d4c);
  }
  .visit-demo__address {
    margin: 4px 0;
    font-size: 14px;
    color: var(--text-n2);
  }
  .visit-demo__coordinates {
    margin-top: 10px;
    padding: 8px 10px;
    font-size: 12px;
    border-radius: 6px;
    color: var(--text-n4);
    background: var(--text-n9);
  }
  .visit-demo__recording {
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
    color: var(--danger-6, #ee3f4d);
  }
  .visit-demo__recording-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentcolor;
    animation: recording-pulse 1s infinite;
  }
  .visit-demo__recording strong {
    margin-left: auto;
    font-variant-numeric: tabular-nums;
  }
  .visit-demo__wave {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    height: 32px;
  }
  .visit-demo__wave i {
    width: 3px;
    border-radius: 2px;
    background: currentcolor;
    animation: wave 0.8s ease-in-out infinite alternate;
  }
  .visit-demo__audio {
    gap: 10px;
  }
  .visit-demo__audio-info {
    min-width: 0;
    font-size: 14px;
    color: var(--text-n2);
    flex: 1;
  }
  .visit-demo__audio-info span {
    display: block;
    margin-top: 3px;
  }
  .visit-demo__delete {
    padding: 6px;
    font-size: 20px;
    color: var(--text-n5);
  }
  .visit-demo__notice {
    margin-top: 10px;
    line-height: 18px;
  }

  @keyframes recording-pulse {
    50% {
      opacity: 0.3;
    }
  }

  @keyframes wave {
    to {
      transform: scaleY(0.45);
    }
  }
</style>
