'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import MobileVideoCard from './MobileVideoCard'
import { ChevronRight, Flame, RefreshCw } from 'lucide-react'

interface HotItem {
  id: string
  title: string
  poster: string
  rate?: string
  year?: string
  episodes?: number
  source: string
}

interface MobileHotContentProps {
  onRefresh?: () => void
}

export default function MobileHotContent({ onRefresh }: MobileHotContentProps) {
  const [hotList, setHotList] = useState<HotItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // 加载热门数据
  const loadHotData = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/douban/categories?kind=movie&category=hot&type=全部&pageLimit=20&pageStart=0')
      const data = await response.json()

      if (data.code === 200 && data.list) {
        // 转换为热门列表格式
        const list: HotItem[] = data.list.map((item: any, index: number) => ({
          id: item.id?.toString() || `temp-${index}`,
          title: item.title,
          poster: item.poster,
          rate: item.rate,
          year: item.year,
          source: 'hot',
        }))
        setHotList(list)
      }
    }
    catch (error) {
      console.error('加载热门数据失败:', error)
    }
    finally {
      setLoading(false)
    }
  }, [])

  // 下拉刷新
  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await loadHotData()
      onRefresh?.()
    }
    finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadHotData()
  }, [loadHotData])

  return (
    <div className="space-y-6">
      {/* 刷新按钮 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-white">热门推荐</h2>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-800/50 text-xs text-gray-400 hover:text-white hover:bg-gray-700/50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>换一换</span>
        </button>
      </div>

      {/* 横向滚动Banner */}
      <div
        ref={scrollRef}
        className="-mx-4 px-4 overflow-x-auto scrollbar-hide"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        <div className="flex gap-3" style={{ width: 'max-content' }}>
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 w-[140px] aspect-[2/3] rounded-xl bg-gray-800 animate-pulse"
                />
              ))
            : hotList.slice(0, 10).map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className="flex-shrink-0 w-[140px]"
                  style={{ scrollSnapAlign: 'start' }}
                >
                  <MobileVideoCard
                    id={item.id}
                    source={item.source}
                    title={item.title}
                    poster={item.poster}
                    rate={item.rate}
                    year={item.year}
                    className="w-full"
                  />
                </div>
              ))}
        </div>
      </div>

      {/* 垂直列表 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] rounded-xl bg-gray-800 animate-pulse"
              />
            ))
          : hotList.slice(10).map((item, index) => (
              <MobileVideoCard
                key={`${item.id}-${index}`}
                id={item.id}
                source={item.source}
                title={item.title}
                poster={item.poster}
                rate={item.rate}
                year={item.year}
                episodes={item.episodes}
              />
            ))}
      </div>

      {/* 加载更多 */}
      {hotList.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gray-800 text-sm text-gray-400 hover:text-white hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>加载更多</span>
          </button>
        </div>
      )}
    </div>
  )
}
