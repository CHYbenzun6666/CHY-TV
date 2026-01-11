'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Play, Star } from 'lucide-react'

interface MobileVideoCardProps {
  id: string
  source: string
  title: string
  poster: string
  year?: string
  rate?: string
  episodes?: number
  from?: 'douban' | 'search'
  className?: string
}

export default function MobileVideoCard({
  id,
  source,
  title,
  poster,
  year,
  rate,
  episodes,
  from = 'douban',
  className = '',
}: MobileVideoCardProps) {
  // 构建播放页面 URL
  const playUrl = `/mobile/play?source=${source}&id=${id}&title=${encodeURIComponent(title)}${
    year ? `&year=${year}` : ''
  }${from === 'douban' ? `&stitle=${encodeURIComponent(title)}` : ''}`

  return (
    <Link
      href={playUrl}
      className={`block group ${className}`}
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-800">
        {/* 封面图片 */}
        <Image
          src={poster || '/placeholder.png'}
          alt={title}
          fill
          sizes="(max-width: 640px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* 渐变遮罩 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* 评分标签 */}
        {rate && parseFloat(rate) > 0 && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-md bg-yellow-500/20 backdrop-blur-sm">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="text-xs font-medium text-yellow-400">{rate}</span>
          </div>
        )}

        {/* 集数标签 */}
        {episodes && episodes > 1 && (
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm">
            <span className="text-xs text-white">{episodes}集</span>
          </div>
        )}

        {/* 播放按钮（悬浮时显示） */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="w-14 h-14 rounded-full bg-red-500/90 flex items-center justify-center shadow-lg">
            <Play className="w-6 h-6 text-white fill-white ml-1" />
          </div>
        </div>

        {/* 底部信息 */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-sm font-medium text-white line-clamp-2 leading-snug">
            {title}
          </h3>
          {year && (
            <span className="text-xs text-gray-400 mt-1 block">{year}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
