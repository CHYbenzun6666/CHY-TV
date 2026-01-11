'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  SkipBack,
  SkipForward,
  Settings,
  Cast,
} from 'lucide-react'

interface MobilePlayerProps {
  src: string
  poster?: string
  title: string
  onEnded?: () => void
  onTimeUpdate?: (currentTime: number, duration: number) => void
}

export default function MobilePlayer({
  src,
  poster,
  title,
  onEnded,
  onTimeUpdate,
}: MobilePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)

  const controlsTimeoutRef = useRef<NodeJS.Timeout>()

  // 手势状态
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 })
  const volumeRef = useRef(1)
  const brightnessRef = useRef(1)

  // 格式化时间
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = Math.floor(seconds % 60)
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    }
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // 显示控制栏
  const showControlsBar = () => {
    setShowControls(true)
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current)
    }
    if (playing) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false)
      }, 3000)
    }
  }

  // 播放/暂停
  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause()
      }
      else {
        videoRef.current.play()
      }
      setPlaying(!playing)
      showControlsBar()
    }
  }, [playing])

  // 双击手势：快进/快退 10 秒
  const handleDoubleTap = useCallback((e: React.TouchEvent) => {
    if (!videoRef.current) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.touches[0].clientX - rect.left
    const width = rect.width

    // 点击右侧快进，左侧快退
    if (x > width / 2) {
      videoRef.current.currentTime += 10
    }
    else {
      videoRef.current.currentTime -= 10
    }

    showControlsBar()
  }, [])

  // 滑动手势：音量/亮度调节
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!videoRef.current) return

    const touch = e.touches[0]
    const deltaX = touch.clientX - touchStartRef.current.x
    const deltaY = touch.clientY - touchStartRef.current.y
    const deltaTime = Date.now() - touchStartRef.current.time

    // 快速滑动才触发
    if (deltaTime > 100) return

    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return

    const width = rect.width

    // 左侧上下滑动：亮度
    if (touchStartRef.current.x < width / 3) {
      const sensitivity = 0.01
      const delta = -deltaY * sensitivity

      const newBrightness = Math.max(0.1, Math.min(1, brightnessRef.current + delta))
      brightnessRef.current = newBrightness
      document.documentElement.style.setProperty('--video-brightness', String(newBrightness))
    }
    // 右侧上下滑动：音量
    else if (touchStartRef.current.x > (width * 2) / 3) {
      const sensitivity = 0.01
      const delta = -deltaY * sensitivity

      const newVolume = Math.max(0, Math.min(1, volumeRef.current + delta))
      volumeRef.current = newVolume
      if (videoRef.current) {
        videoRef.current.volume = newVolume
        setMuted(newVolume === 0)
      }
    }
    // 中间左右滑动：进度
    else {
      const sensitivity = 0.005
      const delta = deltaX * sensitivity * duration

      const newTime = Math.max(0, Math.min(duration, currentTime + delta))
      if (videoRef.current) {
        videoRef.current.currentTime = newTime
        setCurrentTime(newTime)
      }
    }

    showControlsBar()
  }

  // 进度更新
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime
      setCurrentTime(current)
      onTimeUpdate?.(current, duration)
    }
  }

  // 视频加载完成
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }

  // 播放结束
  const handleEnded = () => {
    setPlaying(false)
    onEnded?.()
  }

  // 切换全屏
  const toggleFullscreen = () => {
    if (!containerRef.current) return

    if (!fullscreen) {
      containerRef.current.requestFullscreen?.()
    }
    else {
      document.exitFullscreen?.()
    }
    setFullscreen(!fullscreen)
  }

  // 跳转进度
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value)
    if (videoRef.current) {
      videoRef.current.currentTime = time
      setCurrentTime(time)
    }
  }

  // 快进快退
  const skip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds
    }
  }

  useEffect(() => {
    const video = videoRef.current
    if (video) {
      video.volume = volumeRef.current
    }
  }, [])

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-black overflow-hidden touch-none"
      style={{ aspectRatio: '16/9' }}
      onClick={showControlsBar}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      {/* 视频元素 */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-contain"
        playsInline
        webkit-playsinline="true"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onClick={togglePlay}
      />

      {/* 双击区域 */}
      <div
        className="absolute inset-0 flex"
        onDoubleClick={handleDoubleTap}
      >
        <div className="flex-1" />
        <div className="flex-1" />
      </div>

      {/* 控制栏 */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* 顶部栏 */}
        <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
          <button
            onClick={() => window.history.back()}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-white truncate max-w-[200px]">
            {title}
          </span>
          <div className="flex gap-2">
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm">
              <Cast className="w-5 h-5" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm"
            >
              <Maximize className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 中央播放按钮 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <button
            onClick={togglePlay}
            className="w-20 h-20 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm transform transition-transform hover:scale-110"
          >
            {playing ? (
              <Pause className="w-10 h-10 text-white fill-white" />
            ) : (
              <Play className="w-10 h-10 text-white fill-white ml-1" />
            )}
          </button>
        </div>

        {/* 底部控制栏 */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {/* 进度条 */}
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-white/80 min-w-[40px]">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-red-500"
            />
            <span className="text-xs text-white/80 min-w-[40px] text-right">
              {formatTime(duration)}
            </span>
          </div>

          {/* 控制按钮 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => skip(-10)} className="p-2">
                <SkipBack className="w-5 h-5 text-white" />
              </button>
              <button onClick={() => skip(10)} className="p-2">
                <SkipForward className="w-5 h-5 text-white" />
              </button>
              <button
                onClick={() => {
                  if (videoRef.current) {
                    setMuted(!muted)
                    videoRef.current.muted = !muted
                  }
                }}
                className="p-2"
              >
                {muted ? (
                  <VolumeX className="w-5 h-5 text-white" />
                ) : (
                  <Volume2 className="w-5 h-5 text-white" />
                )}
              </button>
            </div>

            <button className="p-2">
              <Settings className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* 亮度调节提示 */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 text-white px-3 py-2 rounded-lg text-sm opacity-0 transition-opacity duration-200 pointer-events-none">
        <span>亮度</span>
        <div className="w-2 h-20 bg-white/30 rounded mt-2 ml-1">
          <div
            className="w-full bg-white rounded"
            style={{ height: `${brightnessRef.current * 100}%` }}
          />
        </div>
      </div>

      {/* 音量调节提示 */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 text-white px-3 py-2 rounded-lg text-sm opacity-0 transition-opacity duration-200 pointer-events-none">
        <span>音量</span>
        <div className="w-2 h-20 bg-white/30 rounded mt-2 ml-1">
          <div
            className="w-full bg-white rounded"
            style={{ height: `${volumeRef.current * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
