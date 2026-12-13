<template>
  <view class="masonry">
    <view class="col">
      <ContentCard
        v-for="item in columns.left"
        :key="item.id"
        :item="item"
        :enable-mask="enableMask"
        @card-tap="onTap"
        @card-longpress="onLongpress"
        @card-confirm="onConfirm"
        @card-cancel="onCancel"
      />
    </view>
    <view class="col">
      <ContentCard
        v-for="item in columns.right"
        :key="item.id"
        :item="item"
        :enable-mask="enableMask"
        @card-tap="onTap"
        @card-longpress="onLongpress"
        @card-confirm="onConfirm"
        @card-cancel="onCancel"
      />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import ContentCard from '@/components/ContentCard/ContentCard.vue'
import { ratioFactor } from '@/utils/colors'

const COLUMN_WIDTH = 341 // 750rpx 设计宽度下的列宽
const FOOTER_HEIGHT = 72
const GAP = 20

const props = defineProps({
  items: { type: Array, default: () => [] },
  enableMask: { type: Boolean, default: true }
})

const emit = defineEmits(['card-tap', 'card-longpress', 'card-confirm', 'card-cancel'])

/**
 * 双列错位：新卡片进入当前累计高度较小的一列，相等进左列。
 * 高度由封面比例 + 固定页脚精确预估，不需要渲染后测量。
 */
const columns = computed(() => {
  const left = []
  const right = []
  let leftHeight = 0
  let rightHeight = 0

  ;(props.items || []).forEach((item) => {
    const cardHeight = COLUMN_WIDTH * ratioFactor(item.ratio) + FOOTER_HEIGHT + GAP
    if (leftHeight <= rightHeight) {
      left.push(item)
      leftHeight += cardHeight
    } else {
      right.push(item)
      rightHeight += cardHeight
    }
  })

  return { left, right }
})

function onTap(item) {
  emit('card-tap', item)
}

function onLongpress(item) {
  emit('card-longpress', item)
}

function onConfirm(item) {
  emit('card-confirm', item)
}

function onCancel(item) {
  emit('card-cancel', item)
}
</script>

<style scoped>
.masonry {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.col {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
</style>
