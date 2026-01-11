'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X, Clock, TrendingUp, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface SearchHistoryItem {
  keyword: string
  time: number
}

interface MobileSearchBoxProps {
  onSearch?: (keyword: string) => void
  autoFocus?: boolean
  placeholder?: string
}

export default function MobileSearchBox({
  onSearch,
  autoFocus = true,
  placeholder = '搜索电影、剧集、演员...',
}: MobileSearchBoxProps) {
  const [keyword, setKeyword] = useState('')
  const [showHistory, setShowHistory] = useState(true)
  const [history, setHistory] = useState<SearchHistoryItem[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  // 加载搜索历史
  useEffect(() => {
    const saved = localStorage.getItem('mobile_search_history')
    if (saved) {
      try {
        setHistory(JSON.parse(saved))
      }
      catch {
        /* ignore */
      }
    }
  }, [])

  // 自动聚焦
  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus()
    }
  }, [autoFocus])

  // 搜索
  const handleSearch = (kw: string) => {
    if (!kw.trim()) return

    // 保存搜索历史
    const newHistory = [
      { keyword: kw, time: Date.now() },
      ...history.filter(item => item.keyword !== kw).slice(0, 9),
    ]
    setHistory(newHistory)
    localStorage.setItem('mobile_search_history', JSON.stringify(newHistory))

    onSearch?.(kw)
    setShowHistory(false)
  }

  // 清空搜索
  const handleClear = () => {
    setKeyword('')
    setShowHistory(true)
    inputRef.current?.focus()
  }

  // 删除单条历史
  const deleteHistoryItem = (keyword: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const newHistory = history.filter(item => item.keyword !== keyword)
    setHistory(newHistory)
    localStorage.setItem('mobile_search_history', JSON.stringify(newHistory))
  }

  // 清空全部历史
  const clearAllHistory = () => {
    setHistory([])
    localStorage.removeItem('mobile_search_history')
  }

  // 热门搜索词
  const trendingKeywords = ['流浪地球', '狂飙', '繁花', '庆余年', '甄嬛传']

  return (
    <div className="bg-black min-h-screen">
      {/* 搜索框 */}
      <div className="sticky top-[56px] z-30 bg-black/80 backdrop-blur-xl pb-4 px-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value)
              setShowHistory(e.target.value === '')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch(keyword)
              }
            }}
            placeholder={placeholder}
            className="w-full h-12 pl-12 pr-20 bg-gray-800/50 border border-gray-700/50 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 transition-colors"
          />
          {keyword && (
            <button
              onClick={handleClear}
              className="absolute right-16 top-1/2 -translate-y-1/2 p-1"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          )}
          <button
            onClick={() => handleSearch(keyword)}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 h-8 bg-red-500 rounded-lg text-sm font-medium text-white hover:bg-red-600 transition-colors"
          >
            搜索
          </button>
        </div>
      </div>

      {/* 历史记录 / 热门搜索 */}
      {showHistory && (
        <div className="px-4 pb-20">
          {/* 搜索历史 */}
          {history.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-400">搜索历史</h3>
                <button
                  onClick={clearAllHistory}
                  className="text-xs text-gray-500 hover:text-gray-400"
                >
                  清空
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {history.map((item) => (
                  <button
                    key={`${item.keyword}-${item.time}`}
                    onClick={() => setKeyword(item.keyword)}
                    className="flex items-center gap-2 px-3 py-2 bg-gray-800/50 rounded-lg text-sm text-gray-300 hover:bg-gray-700/50 transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5 text-gray-500" />
                    <span>{item.keyword}</span>
                    <X
                      className="w-3.5 h-3.5 text-gray-500 hover:text-gray-300"
                      onClick={(e) => deleteHistoryItem(item.keyword, e)}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 热门搜索 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-medium text-gray-400">热门搜索</h3>
            </div>
            <div className="space-y-2">
              {trendingKeywords.map((keyword, index) => (
                <button
                  key={keyword}
                  onClick={() => setKeyword(keyword)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-800/30 rounded-xl hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-medium ${
                        index < 3
                          ? 'bg-orange-500/20 text-orange-500'
                          : 'bg-gray-700/50 text-gray-400'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="text-white">{keyword}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-600" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 搜索结果 */}
      {!showHistory && keyword && (
        <div className="px-4 pb-20">
          <div className="text-sm text-gray-400 mb-4">
            搜索「{keyword}」的结果
          </div>
          {/* 搜索结果列表将通过 props 传入或使用 API 获取 */}
        </div>
      )}
    </div>
  )
}
