'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import MobileHeader from '@/components/mobile/MobileHeader'
import MobilePlayer from '@/components/mobile/MobilePlayer'
import MobileEpisodeSelector from '@/components/mobile/MobileEpisodeSelector'
import { Play, Star, Calendar, Clock, Heart, Share2, Download } from 'lucide-react'

function PlayContent() {
  const searchParams = useSearchParams()

  // 视频信息
  const [videoTitle, setVideoTitle] = useState('')
  const [videoYear, setVideoYear] = useState('')
  const [videoCover, setVideoCover] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 播放状态
  const [currentEpisode, setCurrentEpisode] = useState(1)
  const [totalEpisodes, setTotalEpisodes] = useState(1)
  const [favorited, setFavorited] = useState(false)

  // 从 URL 获取参数
  const source = searchParams.get('source') || ''
  const id = searchParams.get('id') || ''
  const title = searchParams.get('title') || ''
  const year = searchParams.get('year') || ''

  // 加载视频详情
  useEffect(() => {
    const loadDetail = async () => {
      if (!source || !id) {
        setError('缺少播放参数')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(
          `/api/detail?source=${source}&id=${id}`
        )
        const data = await response.json()

        if (data.list && data.list[0]) {
          const detail = data.list[0]
          setVideoTitle(detail.title || title)
          setVideoYear(detail.year || year)
          setVideoCover(detail.pic || detail.poster || '')

          // 获取视频地址
          if (detail.urls && detail.urls.length > 0) {
            setVideoUrl(detail.urls[0])
          }

          // 获取集数
          if (detail.urls) {
            setTotalEpisodes(detail.urls.length)
          }

          setError(null)
        }
        else {
          setError('未找到视频信息')
        }
      }
      catch (err) {
        setError('加载失败')
        console.error(err)
      }
      finally {
        setLoading(false)
      }
    }

    loadDetail()
  }, [source, id, title, year])

  // 切换集数
  const handleEpisodeChange = (episode: number) => {
    setCurrentEpisode(episode)
    // 这里需要更新 videoUrl，实际实现中需要从详情中获取对应集数的 URL
  }

  // 收藏
  const handleFavorite = () => {
    setFavorited(!favorited)
  }

  // 分享
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: videoTitle,
          text: `分享视频: ${videoTitle}`,
          url: window.location.href,
        })
      }
      catch {
        // 用户取消分享
      }
    }
    else {
      // 复制链接
      navigator.clipboard.writeText(window.location.href)
      alert('链接已复制到剪贴板')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <MobileHeader showBack />
        <div className="flex items-center justify-center h-[56vw] max-h-[50vh]">
          <div className="w-12 h-12 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black">
        <MobileHeader showBack />
        <div className="flex flex-col items-center justify-center py-20 px-4">
          <div className="text-red-500 text-lg mb-4">{error}</div>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 bg-gray-800 rounded-lg text-white hover:bg-gray-700 transition-colors"
          >
            返回
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      {/* 播放器 */}
      <div className="sticky top-0 z-30 bg-black">
        <MobilePlayer
          src={videoUrl}
          poster={videoCover}
          title={videoTitle}
          onEnded={() => {
            if (currentEpisode < totalEpisodes) {
              handleEpisodeChange(currentEpisode + 1)
            }
          }}
        />
      </div>

      {/* 视频信息 */}
      <div className="px-4 py-4 space-y-4">
        {/* 标题和操作 */}
        <div>
          <h1 className="text-xl font-semibold text-white leading-tight">
            {videoTitle}
          </h1>
          <div className="flex items-center gap-3 mt-2 text-sm text-gray-400">
            {videoYear && (
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {videoYear}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {totalEpisodes}集
            </span>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3">
          <button
            onClick={handleFavorite}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-colors ${
              favorited
                ? 'bg-red-500/20 text-red-500'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Heart className={`w-5 h-5 ${favorited ? 'fill-current' : ''}`} />
            <span>{favorited ? '已收藏' : '收藏'}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-800 rounded-xl text-gray-300 hover:bg-gray-700 transition-colors"
          >
            <Share2 className="w-5 h-5" />
            <span>分享</span>
          </button>
        </div>

        {/* 简介 */}
        <div className="py-3 border-t border-gray-800">
          <h3 className="text-sm font-medium text-gray-400 mb-2">简介</h3>
          <p className="text-sm text-gray-300 leading-relaxed line-clamp-3">
            {videoTitle} - 来自{source}的影视资源。
          </p>
        </div>

        {/* 选集 */}
        <MobileEpisodeSelector
          totalEpisodes={totalEpisodes}
          currentEpisode={currentEpisode}
          onEpisodeChange={handleEpisodeChange}
        />
      </div>
    </div>
  )
}

export default function MobilePlayPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PlayContent />
    </Suspense>
  )
}
