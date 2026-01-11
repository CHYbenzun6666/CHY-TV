'use client'

import { useState, useEffect } from 'react'
import MobileHeader from '@/components/mobile/MobileHeader'
import {
  User,
  Settings,
  Heart,
  History,
  Download,
  CreditCard,
  HelpCircle,
  LogOut,
  ChevronRight,
  Moon,
  Bell,
  Shield,
  Palette,
} from 'lucide-react'

interface UserProfile {
  username?: string
  avatar?: string
  joinDate?: string
}

export default function MobileProfilePage() {
  const [user, setUser] = useState<UserProfile>({})
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // 检查登录状态
  useEffect(() => {
    // 这里应该检查实际的登录状态
    const loggedIn = localStorage.getItem('isLoggedIn')
    setIsLoggedIn(!!loggedIn)

    if (loggedIn) {
      setUser({
        username: '用户123',
        joinDate: '2024-01',
      })
    }
  }, [])

  // 菜单项配置
  const menuGroups = [
    {
      title: '我的内容',
      items: [
        {
          icon: Heart,
          label: '我的收藏',
          badge: '12',
          href: '/mobile/favorites',
        },
        {
          icon: History,
          label: '观看历史',
          badge: '48',
          href: '/mobile/history',
        },
        {
          icon: Download,
          label: '缓存下载',
          badge: '0',
          href: '/mobile/downloads',
        },
      ],
    },
    {
      title: '设置',
      items: [
        {
          icon: Bell,
          label: '消息通知',
          right: <Toggle defaultValue />,
        },
        {
          icon: Moon,
          label: '深色模式',
          right: <Toggle defaultValue />,
        },
        {
          icon: Palette,
          label: '主题颜色',
          right: <span className="text-gray-500">红色</span>,
        },
        {
          icon: Shield,
          label: '隐私设置',
          right: <ChevronRight className="w-5 h-5 text-gray-500" />,
        },
        {
          icon: Settings,
          label: '通用设置',
          right: <ChevronRight className="w-5 h-5 text-gray-500" />,
        },
      ],
    },
    {
      title: '支持',
      items: [
        {
          icon: HelpCircle,
          label: '帮助中心',
          right: <ChevronRight className="w-5 h-5 text-gray-500" />,
        },
        {
          icon: CreditCard,
          label: '会员中心',
          right: <ChevronRight className="w-5 h-5 text-gray-500" />,
        },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-black">
      <MobileHeader />

      <div className="px-4 py-4 space-y-6">
        {/* 用户信息卡片 */}
        <div className="bg-gray-900/50 rounded-2xl p-4">
          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-white">
                  {user.username || '用户'}
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  加入于 {user.joinDate || '2024年'}
                </p>
              </div>
              <button className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                <Settings className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gray-800 flex items-center justify-center mb-4">
                <User className="w-10 h-10 text-gray-500" />
              </div>
              <h2 className="text-lg font-semibold text-white mb-2">
                登录后查看更多
              </h2>
              <p className="text-sm text-gray-400 mb-4">
                同步收藏和观看记录
              </p>
              <button
                onClick={() => {
                  localStorage.setItem('isLoggedIn', 'true')
                  setIsLoggedIn(true)
                }}
                className="px-8 py-2.5 bg-red-500 rounded-full text-white font-medium hover:bg-red-600 transition-colors"
              >
                立即登录
              </button>
            </div>
          )}
        </div>

        {/* 统计数据 */}
        {isLoggedIn && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gray-900/50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-white">12</div>
              <div className="text-xs text-gray-400 mt-1">收藏</div>
            </div>
            <div className="bg-gray-900/50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-white">48</div>
              <div className="text-xs text-gray-400 mt-1">历史</div>
            </div>
            <div className="bg-gray-900/50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-white">0</div>
              <div className="text-xs text-gray-400 mt-1">缓存</div>
            </div>
          </div>
        )}

        {/* 菜单列表 */}
        {menuGroups.map((group, groupIndex) => (
          <div key={groupIndex}>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 px-1">
              {group.title}
            </h3>
            <div className="bg-gray-900/30 rounded-xl overflow-hidden">
              {group.items.map((item, index) => (
                <a
                  key={index}
                  href={item.href || '#'}
                  className="flex items-center gap-4 px-4 py-4 border-b border-gray-800/50 last:border-b-0 hover:bg-gray-800/30 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-gray-800/50 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-gray-400" />
                  </div>
                  <span className="flex-1 text-white">{item.label}</span>
                  <div className="flex items-center gap-2">
                    {item.badge && (
                      <span className="px-2 py-0.5 bg-red-500/20 text-red-500 text-xs rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {item.right}
                  </div>
                </a>
              ))}
            </div>
          </div>
        ))}

        {/* 退出登录 */}
        {isLoggedIn && (
          <button
            onClick={() => {
              localStorage.removeItem('isLoggedIn')
              setIsLoggedIn(false)
            }}
            className="w-full flex items-center justify-center gap-2 py-4 bg-gray-900/30 rounded-xl text-gray-400 hover:text-red-400 hover:bg-gray-900/50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>退出登录</span>
          </button>
        )}

        {/* 版本信息 */}
        <div className="text-center py-4">
          <p className="text-xs text-gray-600">CHY-TV 手机版 v1.0.0</p>
          <p className="text-xs text-gray-600 mt-1">
            基于 Next.js + Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  )
}

// 开关组件
function Toggle({ defaultValue = false }: { defaultValue?: boolean }) {
  const [enabled, setEnabled] = useState(defaultValue)

  return (
    <button
      onClick={() => setEnabled(!enabled)}
      className={`relative w-11 h-6 rounded-full transition-colors ${
        enabled ? 'bg-red-500' : 'bg-gray-700'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}
