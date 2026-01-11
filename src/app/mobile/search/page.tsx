'use client'

import { useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import MobileSearchBox from '@/components/mobile/MobileSearchBox'
import MobileHeader from '@/components/mobile/MobileHeader'
import { Search, Filter } from 'lucide-react'

interface SearchResult {
  id: string
  title: string
  poster: string
  year?: string
  rate?: string
  source: string
  episodes?: number
}

function SearchContent() {
  const searchParams = useSearchParams()
  const keywordParam = searchParams.get('q') || ''

  const [keyword, setKeyword] = useState(keywordParam)
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  // 执行搜索
  const handleSearch = useCallback(async (kw: string) => {
    if (!kw.trim()) return

    setKeyword(kw)
    setLoading(true)
    setSearched(true)

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(kw)}`)
      const data = await response.json()

      if (data.list) {
        setResults(
          data.list.map((item: any, index: number) => ({
            id: item.id?.toString() || `temp-${index}`,
            title: item.title,
            poster: item.pic || item.poster || '',
            year: item.year,
            rate: item.rate,
            source: item.source,
            episodes: item.episodes,
          }))
        )
      }
    }
    catch (error) {
      console.error('搜索失败:', error)
    }
    finally {
      setLoading(false)
    }
  }, [])

  // 从 URL 获取搜索关键词
  if (keywordParam && !searched) {
    handleSearch(keywordParam)
  }

  return (
    <div className="min-h-screen bg-black">
      <MobileHeader showBack />

      <MobileSearchBox
        onSearch={handleSearch}
        autoFocus={!keywordParam}
        placeholder="搜索电影、电视剧..."
      />

      {/* 搜索结果 */}
      {searched && (
        <div className="px-4 py-4">
          {/* 结果统计 */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-400">
              {loading ? '搜索中...' : `找到 ${results.length} 个结果`}
            </span>
            <button className="flex items-center gap-1 text-sm text-gray-400">
              <Filter className="w-4 h-4" />
              <span>筛选</span>
            </button>
          </div>

          {/* 结果列表 */}
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-24 h-32 bg-gray-800 rounded-lg" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 bg-gray-800 rounded w-3/4" />
                    <div className="h-3 bg-gray-800/50 rounded w-1/2" />
                    <div className="h-3 bg-gray-800/50 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-3">
              {results.map((item, index) => (
                <a
                  key={`${item.id}-${index}`}
                  href={`/mobile/play?source=${item.source}&id=${item.id}&title=${encodeURIComponent(item.title)}${
                    item.year ? `&year=${item.year}` : ''
                  }`}
                  className="flex gap-3 p-3 bg-gray-900/50 rounded-xl hover:bg-gray-800/50 transition-colors"
                >
                  <div
                    className="w-24 h-32 bg-gray-800 rounded-lg flex-shrink-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${item.poster})` }}
                  />
                  <div className="flex-1 min-w-0 py-1">
                    <h3 className="text-base font-medium text-white line-clamp-1">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                      {item.year && <span>{item.year}</span>}
                      {item.rate && (
                        <span className="text-yellow-500">⭐ {item.rate}</span>
                      )}
                      {item.episodes && item.episodes > 1 && (
                        <span>{item.episodes}集</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                      来自: {item.source}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Search className="w-12 h-12 mb-4 opacity-30" />
              <p>未找到相关结果</p>
              <p className="text-sm mt-1">试试其他关键词</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function MobileSearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  )
}
