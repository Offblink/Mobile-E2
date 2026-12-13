<template>
  <view
    v-if="readonly"
    class="searchbar readonly"
    role="search"
    aria-label="搜索标题或标签"
    @click="$emit('open')"
  >
    <view class="glass" />
    <text class="placeholder">{{ placeholder }}</text>
  </view>

  <view v-else class="searchbar">
    <view class="glass" />
    <input
      class="input"
      type="text"
      :value="modelValue"
      :focus="autofocus"
      :placeholder="placeholder"
      placeholder-style="color:#756D60"
      confirm-type="search"
      @input="onInput"
      @confirm="$emit('confirm')"
    />
    <view v-if="modelValue" class="clear" @click.stop="$emit('clear')">×</view>
  </view>
</template>

<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '搜索标题或标签' },
  readonly: { type: Boolean, default: false },
  autofocus: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'clear', 'open'])

function onInput(event) {
  emit('update:modelValue', event.detail.value)
}
</script>

<style scoped>
.searchbar {
  height: 72rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  border-radius: var(--m2-r-pill);
  background: var(--m2-surface);
  border: 1px solid var(--m2-line);
}

.searchbar.readonly {
  cursor: pointer;
}

.glass {
  position: relative;
  width: 22rpx;
  height: 22rpx;
  border: 3rpx solid var(--m2-muted);
  border-radius: 50%;
  flex-shrink: 0;
}

.glass::after {
  content: '';
  position: absolute;
  width: 10rpx;
  height: 3rpx;
  background: var(--m2-muted);
  transform: rotate(45deg);
  right: -8rpx;
  bottom: -4rpx;
  border-radius: 2rpx;
}

.placeholder {
  margin-left: 16rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  color: var(--m2-muted);
}

.input {
  flex: 1;
  height: 100%;
  margin-left: 16rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  color: var(--m2-ink);
}

.clear {
  width: 56rpx;
  height: 56rpx;
  margin-right: -12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34rpx;
  line-height: 1;
  color: var(--m2-muted);
}
</style>
