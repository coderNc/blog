'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/store/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { formatDateTime } from '@/lib/utils'
import { Heart, MessageCircle, Share2, Edit, Trash2, ArrowLeft, Eye } from 'lucide-react'
import CommentSection from '@/components/blog/comment-section'
import Navigation from '@/components/layout/navigation'

interface Blog {
  id: string
  title: string
  content: string
  summary: string
  coverImage?: string
  status: string
  author: {
    id: string
    username: string
    avatar?: string
    bio?: string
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
  updatedAt: string
  publishedAt: string
}

export default function BlogDetailPage() {
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const [blog, setBlog] = useState<Blog | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isLiked, setIsLiked] = useState(false)
  const [isLiking, setIsLiking] = useState(false)

  useEffect(() => {
    fetchBlog()
  }, [params.id])

  const fetchBlog = async () => {
    try {
      const response = await fetch(`/api/blogs/${params.id}`)
      const data = await response.json()

      if (data.success) {
        setBlog(data.data)
        // Check if current user liked this blog
        if (user) {
          checkLikeStatus()
        }
      } else {
        setError(data.message || 'Failed to load blog')
      }
    } catch (error) {
      setError('Failed to load blog')
      console.error('Error fetching blog:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const checkLikeStatus = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/blogs/${params.id}/like/check`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      const data = await response.json()
      if (data.success) {
        setIsLiked(data.data.isLiked)
      }
    } catch (error) {
      console.error('Error checking like status:', error)
    }
  }

  const handleLike = async () => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    setIsLiking(true)
    try {
      const token = localStorage.getItem('token')
      const method = isLiked ? 'DELETE' : 'POST'
      const response = await fetch(`/api/blogs/${params.id}/like`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()
      if (data.success) {
        setIsLiked(!isLiked)
        setBlog(prev => prev ? {
          ...prev,
          likeCount: prev.likeCount + (isLiked ? -1 : 1)
        } : null)
      } else {
        setError(data.message || 'Failed to update like')
      }
    } catch (error) {
      setError('Failed to update like')
      console.error('Error updating like:', error)
    } finally {
      setIsLiking(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: blog?.title,
          text: blog?.summary,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Error sharing:', error)
        fallbackShare()
      }
    } else {
      fallbackShare()
    }
  }

  const fallbackShare = () => {
    navigator.clipboard.writeText(window.location.href)
    alert('链接已复制到剪贴板')
  }

  const handleEdit = () => {
    router.push(`/write?edit=${params.id}`)
  }

  const handleDelete = async () => {
    if (!confirm('确定要删除这篇博客吗？此操作不可撤销。')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/blogs/${params.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()
      if (data.success) {
        router.push('/')
      } else {
        setError(data.message || 'Failed to delete blog')
      }
    } catch (error) {
      setError('Failed to delete blog')
      console.error('Error deleting blog:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-red-600">加载失败</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground mb-4">
              {error || '博客不存在'}
            </p>
            <div className="text-center">
              <Link href="/">
                <Button>返回首页</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const canEdit = user && (user.id === blog.author.id || user.role === 'ADMIN')

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Blog Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-lg font-medium text-primary">
                  {blog.author.username.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-medium text-foreground">
                  {blog.author.username}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(blog.publishedAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Eye className="h-4 w-4 mr-1" />
                {blog.viewCount}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLike}
                disabled={isLiking}
                className={isLiked ? 'text-red-500' : ''}
              >
                <Heart className={`h-4 w-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
                {blog.likeCount}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4" />
              </Button>
              {canEdit && (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {blog.tags.map((tag) => (
              <span
                key={tag.id}
                className="px-3 py-1 text-xs rounded-full text-white"
                style={{ backgroundColor: tag.color }}
              >
                {tag.name}
              </span>
            ))}
          </div>

          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {blog.title}
          </h1>

          {blog.coverImage && (
            <div className="aspect-video w-full overflow-hidden rounded-lg mb-8">
              <img
                src={blog.coverImage}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </header>

        {/* Content */}
        <div className="prose prose-lg max-w-none mb-12">
          <div
            dangerouslySetInnerHTML={{ __html: blog.content }}
            className="blog-content"
          />
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between py-6 border-t border-b">
          <div className="flex items-center space-x-6">
            <Button
              variant="ghost"
              onClick={handleLike}
              disabled={isLiking}
              className={isLiked ? 'text-red-500' : ''}
            >
              <Heart className={`h-5 w-5 mr-2 ${isLiked ? 'fill-current' : ''}`} />
              {blog.likeCount} 点赞
            </Button>
            <Button
              variant="ghost"
              onClick={() => document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <MessageCircle className="h-5 w-5 mr-2" />
              {blog.commentCount} 评论
            </Button>
          </div>
          <Button onClick={handleShare}>
            <Share2 className="h-5 w-5 mr-2" />
            分享
          </Button>
        </div>

        {/* Comments Section */}
        <div id="comments" className="mt-12">
          <CommentSection blogId={blog.id} commentCount={blog.commentCount} />
        </div>
      </article>

      <style jsx global>{`
        .blog-content h1 {
          font-size: 2em;
          font-weight: bold;
          margin: 0.67em 0;
        }

        .blog-content h2 {
          font-size: 1.5em;
          font-weight: bold;
          margin: 0.75em 0;
        }

        .blog-content h3 {
          font-size: 1.17em;
          font-weight: bold;
          margin: 0.83em 0;
        }

        .blog-content p {
          margin: 1em 0;
          line-height: 1.6;
        }

        .blog-content ul {
          list-style-type: disc;
          margin: 1em 0;
          padding-left: 2em;
        }

        .blog-content ol {
          list-style-type: decimal;
          margin: 1em 0;
          padding-left: 2em;
        }

        .blog-content blockquote {
          border-left: 4px solid #ddd;
          margin: 1em 0;
          padding-left: 1em;
          font-style: italic;
          color: #666;
        }

        .blog-content code {
          background-color: #f1f3f4;
          border-radius: 3px;
          padding: 0.2em 0.4em;
          font-family: monospace;
          font-size: 0.9em;
        }

        .blog-content pre {
          background-color: #f1f3f4;
          border-radius: 4px;
          padding: 1em;
          overflow-x: auto;
          margin: 1em 0;
        }

        .blog-content pre code {
          background-color: transparent;
          padding: 0;
          border-radius: 0;
        }

        .blog-content img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 1em 0;
        }
      `}</style>
    </div>
  )
}