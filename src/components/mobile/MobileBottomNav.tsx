'use client'

import {
  Home,
  Film,
  Tv,
  Star,
  User,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type ViewType = 'hot' | 'movie' | 'tv' | 'show' | 'profile'

interface MobileBottomNavProps {
  activeView?: ViewType
}

export default function MobileBottomNav({
  activeView: _activeView = 'hot',
}: MobileBottomNavProps) {
  const pathname = usePathname()

  const navItems = [
    { icon: Home, label: '首页', view: 'hot', href: '/mobile' },
    { icon: Film, label: '电影', view: 'movie', href: '/mobile?type=movie' },
    { icon: Tv, label: '剧集', view: 'tv', href: '/mobile?type=tv' },
    { icon: Star, label: '收藏', view: 'show', href: '/mobile/favorites' },
    { icon: User, label: '我的', view: 'profile', href: '/mobile/profile' },
  ]

  const isActive = (href: string, view?: string) => {
    if (view) {
      // 从 URL 获取当前类型
      const params = new URLSearchParams(window.location.search)
      const currentType = params.get('type')
      if (href === '/mobile') {
        return !currentType
      }
      return currentType === view
    }
    return pathname === href
  }

  return (
    <nav
      className="bg-gray-900/95 backdrop-blur-xl border-t border-gray-800"
      style={{
        height: 'calc(60px + env(safe-area-inset-bottom))',
        minHeight: '60px',
      }}
    >
      <div className="flex items-center justify-around h-full max-w-md mx-auto">
        {navItems.map((item) => {
          const active = isActive(item.href, item.view)
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 h-full min-w-[44px] py-1"
            >
              <div
                className={`transition-all duration-200 ${
                  active ? 'text-red-500 scale-110' : 'text-gray-400'
                }`}
              >
                <item.icon
                  className="w-6 h-6"
                  strokeWidth={active ? 2.5 : 2}
                />
              </div>
              <span
                className={`text-[10px] mt-1 transition-colors duration-200 ${
                  active ? 'text-red-500 font-medium' : 'text-gray-400'
                }`}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
