'use client'

import { useState, useEffect } from 'react'
import MobileHeader from '@/components/mobile/MobileHeader'
import MobileVideoCard from '@/components/mobile/MobileVideoCard'
import { Heart, Filter, Trash2 } from 'lucide-react'

interface FavoriteItem {
  id: string
  source: string
  title: string
  poster: string
  year?: string
  rate?: string
  save_time: number
}

export default function MobileFavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())

  // 加载收藏
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setLoading(true)
        // 这里应该调用实际的 API
        const response = await fetch('/api/favorites')
        const data = await response.json()

        if (data.list) {
          setFavorites(data.list)
        }
      }
      catch (error) {
        console.error('加载收藏失败:', error)
        // 使用本地存储作为降级
        const saved = localStorage.getItem('mobile_favorites')
        if (saved) {
          try {
            setFavorites(JSON.parse(saved))
          }
          catch {
            // ignore
          }
        }
      }
      finally {
        setLoading(false)
      }
    }

    loadFavorites()
  }, [])

  // 删除收藏
  const handleDelete = async (id: string, source: string) => {
    try {
      await fetch(`/api/favorites?source=${source}&id=${id}`, {
        method: 'DELETE',
      })
    }
    catch {
      // 使用本地存储作为降级
      const newFavorites = favorites.filter(
        (item) => !(item.id === id && item.source === source)
      )
      setFavorites(newFavorites)
      localStorage.setItem('mobile_favorites', JSON.stringify(newFavorites))
    }

    // 从列表中移除
    setFavorites((prev) =>
      prev.filter((item) => !(item.id === id && item.source === source))
    )
  }

  // 批量删除
  const handleBatchDelete = async () => {
    for (const id of selectedItems) {
      const item = favorites.find((f) => f.id === id)
      if (item) {
        await handleDelete(item.id, item.source)
      }
    }
    setSelectedItems(new Set())
    setEditMode(false)
  }

  // 切换选中
  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    }
    else {
      newSelected.add(id)
    }
    setSelectedItems(newSelected)
  }

  // 全选
  const toggleSelectAll = () => {
    if (selectedItems.size === favorites.length) {
      setSelectedItems(new Set())
    }
    else {
      setSelectedItems(new Set(favorites.map((f) => f.id)))
    }
  }

  // 格式化时间
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return `${date.getMonth() + 1}月${date.getDate()}日`
  }

  return (
    <div className="min-h-screen bg-black">
      <MobileHeader />

      <div className="px-4 py-4">
        {/* 顶部操作栏 */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-400">
            共 {favorites.length} 个收藏
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setEditMode(!editMode)}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-800 rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>{editMode ? '完成' : '管理'}</span>
            </button>
          </div>
        </div>

        {/* 编辑模式下的操作栏 */}
        {editMode && (
          <div className="flex items-center gap-4 mb-4 py-3 border-b border-gray-800">
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-2 text-sm text-gray-400"
            >
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  selectedItems.size === favorites.length && favorites.length > 0
                    ? 'bg-red-500 border-red-500'
                    : 'border-gray-500'
                }`}
              >
                {selectedItems.size === favorites.length && favorites.length > 0 && (
                  <span className="text-white text-xs">✓</span>
                )}
              </div>
              <span>全选</span>
            </button>
            <span className="text-sm text-gray-500">
              已选 {selectedItems.size} 项
            </span>
            {selectedItems.size > 0 && (
              <button
                onClick={handleBatchDelete}
                className="ml-auto flex items-center gap-1 px-3 py-1.5 bg-red-500/20 text-red-500 rounded-lg text-sm hover:bg-red-500/30 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>删除</span>
              </button>
            )}
          </div>
        )}

        {/* 收藏列表 */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] rounded-xl bg-gray-800" />
                <div className="mt-2 h-4 bg-gray-800 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {favorites.map((item) => (
              <div key={`${item.id}-${item.source}`} className="relative">
                {editMode && (
                  <button
                    onClick={() => toggleSelect(item.id)}
                    className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center"
                  >
                    <div
                      className={`w-4 h-4 rounded border-2 transition-colors ${
                        selectedItems.has(item.id)
                          ? 'bg-red-500 border-red-500'
                          : 'border-gray-400'
                      }`}
                    >
                      {selectedItems.has(item.id) && (
                        <span className="text-white text-xs flex items-center justify-center h-full">
                          ✓
                        </span>
                      )}
                    </div>
                  </button>
                )}
                <MobileVideoCard
                  id={item.id}
                  source={item.source}
                  title={item.title}
                  poster={item.poster}
                  year={item.year}
                  rate={item.rate}
                />
                <div className="mt-1 text-xs text-gray-500 px-1">
                  {formatTime(item.save_time)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <Heart className="w-16 h-16 text-gray-700 mb-4" />
            <p className="text-gray-500 mb-2">还没有收藏</p>
            <p className="text-sm text-gray-600">
              收藏的电影会显示在这里
            </p>
            <a
              href="/mobile"
              className="mt-6 px-6 py-2.5 bg-red-500 rounded-full text-white text-sm font-medium hover:bg-red-600 transition-colors"
            >
              去首页看看
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
