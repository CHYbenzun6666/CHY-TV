'use client'

import { Search, Bell, Settings, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

interface MobileHeaderProps {
  scrollY?: number
  title?: string
  showBack?: boolean
}

export default function MobileHeader({
  scrollY = 0,
  title,
  showBack = false,
}: MobileHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [searchFocused, setSearchFocused] = useState(false)

  // 根据页面动态设置标题
  const getPageTitle = () => {
    if (title) return title

    if (pathname.startsWith('/mobile/play')) {
      return '播放详情'
    }
    if (pathname.startsWith('/mobile/search')) {
      return '搜索'
    }
    if (pathname.startsWith('/mobile/profile')) {
      return '个人中心'
    }
    if (pathname.startsWith('/mobile/favorites')) {
      return '我的收藏'
    }

    // 从 URL 参数获取类型
    const params = new URLSearchParams(window.location.search)
    const type = params.get('type')

    switch (type) {
      case 'movie':
        return '电影'
      case 'tv':
        return '剧集'
      case 'show':
        return '综艺'
      default:
        return 'CHY-TV'
    }
  }

  // 是否显示搜索框
  const showSearchBar = !pathname.startsWith('/mobile/play')
    && !pathname.startsWith('/mobile/search')

  // 头部背景透明度随滚动变化
  const headerBgOpacity = Math.min(scrollY / 200, 0.95)

  const pageTitle = getPageTitle()

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-300"
      style={{
        backgroundColor: `rgba(0, 0, 0, ${headerBgOpacity})`,
        backdropFilter: 'blur(20px)',
        paddingTop: 'env(safe-area-inset-top)',
        height: 'calc(56px + env(safe-area-inset-top))',
      }}
    >
      <div className="flex items-center justify-between h-full px-4">
        {/* 左侧：返回按钮或Logo */}
        <div className="flex items-center min-w-[44px]">
          {showBack ? (
            <button
              onClick={() => router.back()}
              className="flex items-center justify-center w-10 h-10 -ml-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          ) : (
            <Link
              href="/mobile"
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                <span className="text-white font-bold text-sm">TV</span>
              </div>
              <span className="font-semibold text-lg hidden sm:block">
                {pageTitle}
              </span>
            </Link>
          )}
        </div>

        {/* 中间：页面标题（移动端显示） */}
        {showBack && (
          <h1 className="text-lg font-semibold truncate max-w-[200px]">
            {pageTitle}
          </h1>
        )}

        {/* 中间：搜索框（首页显示） */}
        {showSearchBar && !showBack && (
          <Link
            href="/mobile/search"
            className="flex-1 max-w-[280px] mx-4"
          >
            <div
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full transition-all duration-200 ${
                searchFocused
                  ? 'bg-white/20 ring-2 ring-red-500/50'
                  : 'bg-white/10 hover:bg-white/15'
              }`}
            >
              <Search className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-400">搜索电影、剧集...</span>
            </div>
          </Link>
        )}

        {/* 右侧：操作按钮 */}
        <div className="flex items-center gap-1 min-w-[44px] justify-end">
          {!pathname.startsWith('/mobile/search') && (
            <Link
              href="/mobile/search"
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/10 transition-colors"
            >
              <Search className="w-5 h-5" />
            </Link>
          )}
          <button className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/10 transition-colors">
            <Bell className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  )
}
