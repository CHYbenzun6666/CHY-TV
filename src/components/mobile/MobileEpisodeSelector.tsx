'use client'

import { useState } from 'react'
import { Play, Lock, Check } from 'lucide-react'

interface MobileEpisodeSelectorProps {
  totalEpisodes: number
  currentEpisode: number
  onEpisodeChange: (episode: number) => void
  className?: string
}

export default function MobileEpisodeSelector({
  totalEpisodes,
  currentEpisode,
  onEpisodeChange,
  className = '',
}: MobileEpisodeSelectorProps) {
  const [expanded, setExpanded] = useState(false)

  // 如果集数太多，折叠显示
  const displayCount = expanded ? totalEpisodes : Math.min(10, totalEpisodes)
  const episodes = Array.from({ length: displayCount }, (_, i) => i + 1)
  const remainingCount = totalEpisodes - displayCount

  return (
    <div className={`bg-gray-900/50 rounded-xl p-4 ${className}`}>
      {/* 标题 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-white">
          选集
          <span className="text-gray-400 ml-2">共{totalEpisodes}集</span>
        </h3>
        {totalEpisodes > 10 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-red-400 hover:text-red-300 transition-colors"
          >
            {expanded ? '收起' : `展开全部(${totalEpisodes}集)`}
          </button>
        )}
      </div>

      {/* 剧集网格 */}
      <div className="grid grid-cols-5 gap-2">
        {episodes.map((episode) => {
          const isCurrent = episode === currentEpisode
          const isWatched = episode < currentEpisode

          return (
            <button
              key={episode}
              onClick={() => onEpisodeChange(episode)}
              className={`
                relative aspect-square rounded-lg text-sm font-medium transition-all duration-200
                ${
                  isCurrent
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                    : isWatched
                      ? 'bg-gray-800 text-gray-400'
                      : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700'
                }
              `}
            >
              {isCurrent ? (
                <div className="flex items-center justify-center w-full h-full">
                  <Play className="w-4 h-4 fill-white" />
                </div>
              ) : isWatched ? (
                <div className="flex items-center justify-center w-full h-full">
                  <Check className="w-4 h-4" />
                </div>
              ) : (
                <span>{episode}</span>
              )}
            </button>
          )
        })}

        {/* 剩余集数提示 */}
        {!expanded && remainingCount > 0 && (
          <button
            onClick={() => setExpanded(true)}
            className="aspect-square rounded-lg bg-gray-800/30 text-gray-400 text-xs hover:bg-gray-700/50 transition-colors"
          >
            +{remainingCount}
          </button>
        )}
      </div>

      {/* 快捷操作 */}
      {totalEpisodes > 20 && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-800">
          <button className="flex-1 py-2 bg-gray-800/50 rounded-lg text-xs text-gray-400 hover:bg-gray-700/50 transition-colors">
            上一集
          </button>
          <button className="flex-1 py-2 bg-gray-800/50 rounded-lg text-xs text-gray-400 hover:bg-gray-700/50 transition-colors">
            下一集
          </button>
          <button className="flex-1 py-2 bg-gray-800/50 rounded-lg text-xs text-gray-400 hover:bg-gray-700/50 transition-colors">
            跳过片头
          </button>
        </div>
      )}
    </div>
  )
}
