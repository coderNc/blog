'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/store/auth-context'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Navigation from '@/components/layout/navigation'
import BlogCard from '@/components/blog/blog-card'
import BlogSkeleton from '@/components/blog/blog-skeleton'
import SearchBar from '@/components/blog/search-bar'
import {
  BookOpen,
  TrendingUp,
  Users,
  Award,
  Sparkles,
  ArrowRight,
  PenTool
} from 'lucide-react'

interface BlogListItem {
  id: string
  title: string
  summary: string
  coverImage?: string
  author: {
    id: string
    username: string
    avatar?: string
  }
  viewCount: number
  likeCount: number
  commentCount: number
  tags: Array<{
    id: string
    name: string
    color: string
  }>
  createdAt: string
  publishedAt: string
}

export default function HomePage() {
  const { user, isLoading } = useAuth()
  const [blogs, setBlogs] = useState<BlogListItem[]>([])
  const [filteredBlogs, setFilteredBlogs] = useState<BlogListItem[]>([])
  const [loadingBlogs, setLoadingBlogs] = useState(true)
  const [error, setError] = useState('')
  const [availableTags, setAvailableTags] = useState<Array<{ id: string; name: string; color: string }>>([])

  useEffect(() => {
    fetchBlogs()
  }, [])

  const fetchBlogs = async (searchQuery = '', tagIds: string[] = []) => {
    try {
      setLoadingBlogs(true)
      const params = new URLSearchParams({
        status: 'PUBLISHED',
        limit: '12',
        ...(searchQuery && { search: searchQuery }),
        ...(tagIds.length > 0 && { tagId: tagIds.join(',') })
      })

      const response = await fetch(`/api/blogs?${params}`)
      const data = await response.json()

      if (data.success) {
        const blogItems = data.data.items || []
        setBlogs(blogItems)
        setFilteredBlogs(blogItems)

        // 提取所有可用标签
        const allTags = new Set<string>()
        blogItems.forEach((blog: BlogListItem) => {
          blog.tags.forEach(tag => allTags.add(JSON.stringify(tag)))
        })
        setAvailableTags(Array.from(allTags).map(tagStr => JSON.parse(tagStr)))

        setError('')
      } else {
        setError(data.message || 'Failed to load blogs')
      }
    } catch (err) {
      setError('Failed to load blogs')
      console.error('Error fetching blogs:', err)
    } finally {
      setLoadingBlogs(false)
    }
  }

  const handleSearch = (query: string) => {
    fetchBlogs(query, [])
  }

  const handleFilterChange = (filters: { tagIds?: string[] }) => {
    fetchBlogs('', filters.tagIds || [])
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-2xl opacity-20" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center space-x-2 bg-primary/10 rounded-full px-4 py-2 text-primary">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">分享你的故事</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                创造精彩内容
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                在这里分享你的想法、经验和创意，与志同道合的朋友一起交流成长
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <>
                  <Link href="/write">
                    <Button size="lg" className="px-8 py-3 text-base font-medium">
                      <PenTool className="w-5 h-5 mr-2" />
                      开始写作
                    </Button>
                  </Link>
                  <Link href="/blogs">
                    <Button variant="outline" size="lg" className="px-8 py-3 text-base font-medium border-0 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                      浏览博客
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/auth/register">
                    <Button size="lg" className="px-8 py-3 text-base font-medium">
                      立即注册
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <Link href="/auth/login">
                    <Button variant="outline" size="lg" className="px-8 py-3 text-base font-medium border-0 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                      登录
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 统计数据 */}
      <section className="py-16 bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">
                {blogs.length}
              </div>
              <p className="text-muted-foreground">精选文章</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">100+</div>
              <p className="text-muted-foreground">活跃作者</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">
                {blogs.reduce((sum, blog) => sum + blog.viewCount, 0)}
              </div>
              <p className="text-muted-foreground">总阅读量</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">50+</div>
              <p className="text-muted-foreground">优质标签</p>
            </div>
          </div>
        </div>
      </section>

      {/* 博客列表 */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              最新博客
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              发现精彩内容，获取灵感启发，探索无限可能
            </p>
          </div>

          {/* 搜索栏 */}
          <div className="mb-12">
            <SearchBar
              onSearch={handleSearch}
              onFilterChange={handleFilterChange}
              availableTags={availableTags}
            />
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-200 px-6 py-4 rounded-xl text-sm mb-8">
              {error}
            </div>
          )}

          {/* 博客列表 */}
          <div className="space-y-8">
            {loadingBlogs ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <BlogSkeleton key={i} />
                ))}
              </div>
            ) : filteredBlogs.length === 0 && !error ? (
              <div className="text-center py-16">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-xl text-muted-foreground mb-2">
                  暂无匹配的博客
                </p>
                <p className="text-muted-foreground">
                  试试调整搜索条件或筛选器
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredBlogs.map((blog) => (
                  <BlogCard key={blog.id} {...blog} />
                ))}
              </div>
            )}
          </div>

          {/* 加载更多按钮 */}
          {!loadingBlogs && filteredBlogs.length > 0 && (
            <div className="text-center mt-12">
              <Link href="/blogs">
                <Button variant="outline" size="lg" className="px-8 py-3 text-base font-medium border-0 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800">
                  查看更多博客
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <BookOpen className="w-8 h-8 text-primary" />
                <h3 className="text-2xl font-bold">博客系统</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-6">
                一个现代化的博客平台，让每个人都能轻松分享自己的想法和故事，与全球读者连接。
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center hover:bg-primary transition-colors cursor-pointer border">
                  <span className="text-sm">📧</span>
                </div>
                <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center hover:bg-primary transition-colors cursor-pointer border">
                  <span className="text-sm">💬</span>
                </div>
                <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center hover:bg-primary transition-colors cursor-pointer border">
                  <span className="text-sm">🐦</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-6">快速链接</h4>
              <ul className="space-y-3">
                <li>
                  <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
                    首页
                  </Link>
                </li>
                <li>
                  <Link href="/blogs" className="text-muted-foreground hover:text-foreground transition-colors">
                    博客列表
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                    关于我们
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
                    联系我们
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-6">帮助与支持</h4>
              <ul className="space-y-3">
                <li>
                  <Link href="/help" className="text-muted-foreground hover:text-foreground transition-colors">
                    帮助中心
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors">
                    隐私政策
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors">
                    服务条款
                  </Link>
                </li>
                <li>
                  <Link href="/feedback" className="text-muted-foreground hover:text-foreground transition-colors">
                    意见反馈
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-12 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 博客系统. 保留所有权利.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}