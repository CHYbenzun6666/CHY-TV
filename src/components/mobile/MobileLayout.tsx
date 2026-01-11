'use client'

import type { ReactNode } from 'react'
import { useState, useEffect } from 'react'
import MobileBottomNav from './MobileBottomNav'
import MobileHeader from './MobileHeader'
import { usePathname } from 'next/navigation'

interface MobileLayoutProps {
  children: ReactNode
}

export default function MobileLayout({ children }: MobileLayoutProps) {
  const pathname = usePathname()
  const [showNav, setShowNav] = useState(true)
  const [scrollY, setScrollY] = useState(0)

  // 隐藏底部导航的页面
  const hideNavPages = ['/mobile/search', '/mobile/play']
  const shouldHideNav = hideNavPages.some(page => pathname.startsWith(page))

  // 监听滚动来控制导航栏显示
  useEffect(() => {
    let lastScrollY = window.scrollY
    let ticking = false

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY
          setScrollY(currentScrollY)

          // 向下滚动且不在顶部时隐藏导航
          if (currentScrollY > lastScrollY && currentScrollY > 100) {
            setShowNav(false)
          }
          else {
            setShowNav(true)
          }

          lastScrollY = currentScrollY
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="mobile-layout min-h-screen bg-black text-white">
      {/* 顶部导航 */}
      <MobileHeader scrollY={scrollY} />

      {/* 主内容区域 */}
      <main className="pt-16 pb-20">
        {children}
      </main>

      {/* 底部导航栏 */}
      {!shouldHideNav && (
        <div
          className={`fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300 ${
            showNav ? 'translate-y-0' : 'translate-y-full'
          }`}
          style={{
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          <MobileBottomNav />
        </div>
      )}
    </div>
  )
}
