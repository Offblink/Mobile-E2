<template>
  <view class="radar">
    <canvas canvas-id="coverageRadar" id="coverageRadar" class="radar-canvas" />
  </view>
</template>

<script setup>
import { getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  values: { type: Array, default: () => [] },
  labels: { type: Array, default: () => [] },
  max: { type: Number, default: 4 }
})

const instance = getCurrentInstance()
const size = ref(0)
let attempts = 0

function draw() {
  const box = size.value
  if (!box) return

  const ctx = uni.createCanvasContext('coverageRadar', instance.proxy)
  const center = box / 2
  const pad = Math.max(18, box * 0.14)
  const radius = center - pad
  const values = props.values || []
  const labels = props.labels || []
  const max = props.max || 4
  const total = values.reduce((sum, value) => sum + Number(value || 0), 0)

  ctx.clearRect(0, 0, box, box)

  // 1. 4 圈正八边形网格
  ctx.setStrokeStyle('rgba(33,28,20,0.12)')
  ctx.setLineWidth(1)
  for (let ring = 1; ring <= 4; ring += 1) {
    const ringRadius = (radius * ring) / 4
    ctx.beginPath()
    for (let i = 0; i < 8; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 4
      const x = center + Math.cos(angle) * ringRadius
      const y = center + Math.sin(angle) * ringRadius
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()
  }

  // 2. 8 条轴线
  for (let i = 0; i < 8; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 4
    ctx.beginPath()
    ctx.moveTo(center, center)
    ctx.lineTo(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius)
    ctx.stroke()
  }

  // 3-4. 数据面与顶点；全 0 时只在中心写「暂无推荐」
  if (total > 0) {
    const points = values.map((value, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI) / 4
      const ratio = Math.max(0, Math.min(1, Number(value || 0) / max))
      return {
        x: center + Math.cos(angle) * radius * ratio,
        y: center + Math.sin(angle) * radius * ratio
      }
    })

    ctx.beginPath()
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y)
      else ctx.lineTo(point.x, point.y)
    })
    ctx.closePath()
    ctx.setFillStyle('rgba(47,107,79,0.18)')
    ctx.fill()
    ctx.setStrokeStyle('#2F6B4F')
    ctx.setLineWidth(2)
    ctx.stroke()

    const dotRadius = Math.max(2, box * 0.012)
    points.forEach((point) => {
      ctx.beginPath()
      ctx.arc(point.x, point.y, dotRadius, 0, Math.PI * 2)
      ctx.setFillStyle('#2F6B4F')
      ctx.fill()
    })
  } else {
    ctx.setFillStyle('#756D60')
    ctx.setFontSize(Math.max(10, box * 0.062))
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText('暂无推荐', center, center)
  }

  // 5. 8 个轴标签
  ctx.setFillStyle('#6E675C')
  ctx.setFontSize(Math.max(10, box * 0.062))
  ctx.setTextAlign('center')
  ctx.setTextBaseline('middle')
  for (let i = 0; i < 8; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 4
    const labelRadius = radius + pad * 0.62
    ctx.fillText(
      labels[i] || '',
      center + Math.cos(angle) * labelRadius,
      center + Math.sin(angle) * labelRadius
    )
  }

  ctx.draw()
}

function measure() {
  uni
    .createSelectorQuery()
    .in(instance.proxy)
    .select('#coverageRadar')
    .boundingClientRect((rect) => {
      if (rect && rect.width > 0) {
        attempts = 0
        size.value = Math.min(rect.width, rect.height)
        draw()
        return
      }
      // canvas 可能尚未布局完成（例如刚从 tab 切过来）
      if (attempts < 20) {
        attempts += 1
        setTimeout(measure, 30)
      }
    })
    .exec()
}

function refresh() {
  attempts = 0
  nextTick(() => {
    setTimeout(measure, 0)
  })
}

onMounted(refresh)

watch(
  () => props.values,
  () => refresh(),
  { deep: true }
)

defineExpose({ refresh })
</script>

<style scoped>
.radar {
  display: flex;
  justify-content: center;
  padding: 12rpx 0 4rpx;
}

.radar-canvas {
  width: 360rpx;
  height: 360rpx;
  display: block;
}
</style>
