'use client'

interface MobileSkeletonProps {
  className?: string
  variant?: 'card' | 'banner' | 'text' | 'avatar'
  count?: number
}

export default function MobileSkeleton({
  className = '',
  variant = 'card',
  count = 1,
}: MobileSkeletonProps) {
  if (count > 1) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: count }).map((_, i) => (
          <MobileSkeleton key={i} variant={variant} className={className} />
        ))}
      </div>
    )
  }

  const baseClass = 'animate-pulse bg-gray-800'

  switch (variant) {
    case 'card':
      return (
        <div className={`${baseClass} aspect-[2/3] rounded-xl ${className}`} />
      )

    case 'banner':
      return (
        <div
          className={`${baseClass} aspect-[16/9] rounded-xl ${className}`}
        />
      )

    case 'text':
      return (
        <div className={`${baseClass} h-4 rounded ${className}`} />
      )

    case 'avatar':
      return (
        <div className={`${baseClass} rounded-full ${className}`} />
      )

    default:
      return <div className={`${baseClass} rounded ${className}`} />
  }
}

// 视频卡片骨架屏
export function MobileVideoCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] rounded-xl bg-gray-800" />
      <div className="mt-2 space-y-2">
        <div className="h-4 bg-gray-800 rounded w-3/4" />
        <div className="h-3 bg-gray-800/50 rounded w-1/2" />
      </div>
    </div>
  )
}

// Banner 骨架屏
export function MobileBannerSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[16/9] rounded-xl bg-gray-800" />
      <div className="mt-4 space-y-3">
        <div className="h-6 bg-gray-800 rounded w-2/3" />
        <div className="h-4 bg-gray-800/50 rounded w-full" />
        <div className="h-4 bg-gray-800/50 rounded w-2/3" />
      </div>
    </div>
  )
}

// 列表项骨架屏
export function MobileListItemSkeleton() {
  return (
    <div className="flex gap-3 animate-pulse">
      <div className="w-24 h-32 bg-gray-800 rounded-lg flex-shrink-0" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-4 bg-gray-800 rounded w-3/4" />
        <div className="h-3 bg-gray-800/50 rounded w-1/2" />
        <div className="h-3 bg-gray-800/50 rounded w-full" />
      </div>
    </div>
  )
}

// 网格骨架屏
export function MobileGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <MobileVideoCardSkeleton key={i} />
      ))}
    </div>
  )
}
