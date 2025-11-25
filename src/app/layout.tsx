import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/styles/globals.css'
import { AuthProvider } from '@/store/auth-context'
import { ThemeProvider } from '@/store/theme-context'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '博客系统 - 分享你的想法',
  description: '一个现代化的博客平台，支持用户注册、博客发布、社交互动等功能',
  keywords: '博客,写作,分享,技术,生活',
  authors: [{ name: 'Blog System' }],
  openGraph: {
    title: '博客系统',
    description: '一个现代化的博客平台',
    type: 'website',
    locale: 'zh_CN',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}