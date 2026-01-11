import type { Metadata, Viewport } from 'next'
import MobileLayout from '@/components/mobile/MobileLayout'

export const metadata: Metadata = {
  title: 'CHY-TV 手机版',
  description: '手机影视聚合播放器',
  manifest: '/manifest.json',
  viewport: 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover',
  themeColor: '#000000',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function MobileRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className="dark">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <style>{`
          * {
            touch-action: manipulation;
          }
          html, body {
            overscroll-behavior-y: none;
            -webkit-overflow-scrolling: touch;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      </head>
      <body className="bg-black text-white antialiased">
        <MobileLayout>{children}</MobileLayout>
      </body>
    </html>
  )
}
