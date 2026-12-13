import { ref } from 'vue'
import { getFavorites, removeFavorite } from '@/utils/storage'

/** 收藏 tab 与「我的 → 收藏」子页共用同一套列表行为 */
export function useFavorites() {
  const favorites = ref([])

  function refresh() {
    favorites.value = getFavorites().slice().sort((a, b) => {
      return Number(b.savedAt || 0) - Number(a.savedAt || 0)
    })
  }

  function openDetail(item) {
    uni.navigateTo({ url: `/pages/detail/detail?id=${item.id}` })
  }

  function onLongPress(item) {
    uni.showActionSheet({
      itemList: ['取消收藏'],
      cancelText: '取消',
      success: (res) => {
        if (res.tapIndex !== 0) return
        removeFavorite(item.id)
        refresh()
        uni.showToast({ title: '已取消收藏', icon: 'none' })
      }
    })
  }

  function goDiscover() {
    uni.switchTab({ url: '/pages/index/index' })
  }

  return { favorites, refresh, openDetail, onLongPress, goDiscover }
}
