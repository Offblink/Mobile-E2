/** 是否开启了「减少动效」 */
export function prefersReducedMotion() {
  // #ifdef H5
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  // #endif
  return false
}
