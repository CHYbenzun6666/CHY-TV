'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import MobileHeader from '@/components/mobile/MobileHeader'
import MobileHotContent from '@/components/mobile/MobileHotContent'
import { Film, Tv, Monitor, Sparkles } from 'lucide-react'

type ViewType = 'hot' | 'movie' | 'tv' | 'show'

function HomeContent() {
  const searchParams = useSearchParams()
  const [currentView, setCurrentView] = useState<ViewType>(() => {
    const type = searchParams.get('type') as ViewType
    return type || 'hot'
  })

  // 监听 URL 变化
  useEffect(() => {
    const type = searchParams.get('type') as ViewType
    if (type && type !== currentView) {
      setCurrentView(type)
    }
  }, [searchParams, currentView])

  // 分类标签
  const categories = [
    { id: 'hot', label: '热门', icon: Sparkles, active: true },
    { id: 'movie', label: '电影', icon: Film, active: false },
    { id: 'tv', label: '剧集', icon: Tv, active: false },
    { id: 'show', label: '综艺', icon: Monitor, active: false },
  ]

  return (
    <div className="min-h-screen">
      {/* 分类标签 */}
      <div className="sticky top-[56px] z-20 bg-black/95 backdrop-blur-xl">
        <div className="flex gap-1 px-4 py-3 overflow-x-auto scrollbar-hide">
          {categories.map((cat) => {
            const isActive = cat.id === currentView
            return (
              <button
                key={cat.id}
                onClick={() => setCurrentView(cat.id as ViewType)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50'
                }`}
              >
                <cat.icon className="w-4 h-4" />
                <span>{cat.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="px-4 py-4 space-y-6">
        {currentView === 'hot' ? (
          <MobileHotContent />
        ) : (
          <CategoryContent type={currentView} />
        )}
      </div>
    </div>
  )
}

// 分类内容组件
function CategoryContent({ type }: { type: Exclude<ViewType, 'hot'> }) {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)

  // 分类配置
  const config: Record<Exclude<ViewType, 'hot'>, { category: string; apiType: string }> = {
    movie: { category: '热门', apiType: 'movie' },
    tv: { category: 'tv', apiType: 'tv' },
    show: { category: 'show', apiType: 'tv' },
  }

  const { category, apiType } = config[type]

  // 加载数据
  const loadData = async (pageStart = 0) => {
    try {
      setLoading(true)
      const response = await fetch(
        `/api/douban/categories?kind=${apiType}&category=${category}&type=全部&pageLimit=20&pageStart=${pageStart}`
      )
      const result = await response.json()

      if (result.code === 200 && result.list) {
        if (pageStart === 0) {
          setData(result.list)
        }
        else {
          setData((prev) => [...prev, ...result.list])
        }
        setHasMore(result.list.length === 20)
        setPage(pageStart / 20)
      }
    }
    catch (error) {
      console.error('加载数据失败:', error)
    }
    finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setPage(0)
    setData([])
    setHasMore(true)
    loadData(0)
  }, [type])

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadData((page + 1) * 20)
    }
  }

  return (
    <div className="space-y-4">
      {/* 网格列表 */}
      <div className="grid grid-cols-2 gap-3">
        {loading && data.length === 0
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] rounded-xl bg-gray-800" />
                <div className="mt-2 h-4 bg-gray-800 rounded w-3/4" />
              </div>
            ))
          : data.map((item: any, index: number) => (
              <div
                key={`${item.id}-${index}`}
                className="aspect-[2/3] rounded-xl bg-gray-800"
                style={{
                  backgroundImage: `url(${item.poster})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <h3 className="text-sm font-medium text-white line-clamp-1">
                    {item.title}
                  </h3>
                  {item.rate && (
                    <p className="text-xs text-yellow-400 mt-0.5">
                      ⭐ {item.rate}
                    </p>
                  )}
                </div>
              </div>
            ))}
      </div>

      {/* 加载更多 */}
      {data.length > 0 && (
        <div className="flex justify-center py-4">
          <button
            onClick={handleLoadMore}
            disabled={loading || !hasMore}
            className="px-6 py-2.5 rounded-full bg-gray-800 text-sm text-gray-400 hover:text-white hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '加载中...' : hasMore ? '加载更多' : '没有更多了'}
          </button>
        </div>
      )}
    </div>
  )
}

export default function MobileHomePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <HomeContent />
    </Suspense>
  )
}
