/**
 * 封面枚举色与比例
 * 封面色是内容编码，不是主题色；主题色只有松绿 #2F6B4F。
 */
export const COLORS = Object.freeze({
  INK: { from: '#22303C', to: '#16212B' },
  MOSS: { from: '#3F5B45', to: '#2C4331' },
  CLAY: { from: '#A85C42', to: '#7E3F2C' },
  PLUM: { from: '#5B3A4E', to: '#3F2636' },
  TEAL: { from: '#2F5D62', to: '#1F4145' },
  SAND: { from: '#8C6A4A', to: '#654A31' },
  INDIGO: { from: '#3B3B6D', to: '#28284F' },
  OLIVE: { from: '#5C5B2E', to: '#40401E' }
})

/** 8 个主分类，雷达图轴顺序从正上方开始顺时针 */
export const CATEGORIES = Object.freeze([
  '家居',
  '穿搭',
  '美食',
  '旅行',
  '阅读',
  '数码',
  '运动',
  '手作'
])

/** 封面高 / 宽：PORTRAIT 3:4、SQUARE 1:1、TALL 4:5 */
export const RATIO_FACTOR = Object.freeze({
  PORTRAIT: 4 / 3,
  SQUARE: 1,
  TALL: 5 / 4
})

/** CSS aspect-ratio 是 宽 / 高，所以取比例因子的倒数 */
export const RATIO_ASPECT = Object.freeze({
  PORTRAIT: 3 / 4,
  SQUARE: 1,
  TALL: 4 / 5
})

export function colorOf(colorKey) {
  return COLORS[colorKey] || COLORS.INK
}

export function coverBackground(colorKey) {
  const color = colorOf(colorKey)
  return `linear-gradient(160deg, ${color.from} 0%, ${color.to} 100%)`
}

export function dotColor(colorKey) {
  return colorOf(colorKey).from
}

export function ratioFactor(ratio) {
  return RATIO_FACTOR[ratio] || 1
}

export function ratioAspect(ratio) {
  return RATIO_ASPECT[ratio] || 1
}
