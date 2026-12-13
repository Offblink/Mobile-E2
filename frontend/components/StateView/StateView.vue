<template>
  <view class="state">
    <view class="state-icon" :class="'is-' + type">
      <text class="state-symbol">{{ symbol }}</text>
    </view>
    <text class="state-title">{{ title }}</text>
    <text v-if="desc" class="state-desc">{{ desc }}</text>
    <button v-if="actionText" class="m2-btn m2-btn-primary state-action" @click="$emit('action')">
      {{ actionText }}
    </button>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: { type: String, default: 'empty' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  actionText: { type: String, default: '' }
})

defineEmits(['action'])

const symbol = computed(() => {
  if (props.type === 'error') return '!'
  if (props.type === 'notfound') return '?'
  return '·'
})
</script>

<style scoped>
.state {
  padding: 96rpx 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.state-icon {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  border: 2rpx solid var(--m2-line);
  background: var(--m2-surface);
  display: flex;
  align-items: center;
  justify-content: center;
}

.state-icon.is-error {
  border-color: rgba(163, 58, 46, 0.28);
}

.state-symbol {
  font-size: 40rpx;
  line-height: 1;
  color: var(--m2-muted);
  font-weight: 500;
}

.state-icon.is-error .state-symbol {
  color: var(--m2-danger);
}

.state-title {
  margin-top: 28rpx;
  font-size: 32rpx;
  line-height: 44rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.state-desc {
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 38rpx;
  color: var(--m2-ink-2);
  max-width: 480rpx;
}

.state-action {
  margin-top: 40rpx;
  min-width: 240rpx;
}
</style>
