'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/store/auth-context'
import { withAuth } from '@/store/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import RichTextEditor from '@/components/blog/rich-text-editor'
import Link from 'next/link'

interface Tag {
  id: string
  name: string
  color: string
}

function WriteBlogPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [tags, setTags] = useState<Tag[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    summary: '',
    coverImage: '',
    status: 'draft' as 'draft' | 'published'
  })

  useEffect(() => {
    fetchTags()
  }, [])

  const fetchTags = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/tags', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      const data = await response.json()

      if (data.success) {
        setTags(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch tags:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        setError('请先登录')
        router.push('/auth/login')
        return
      }

      if (!formData.title.trim() || !formData.content.trim()) {
        setError('标题和内容不能为空')
        return
      }

      const response = await fetch('/api/blogs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          content: formData.content.trim(),
          summary: formData.summary.trim(),
          coverImage: formData.coverImage.trim(),
          status: formData.status,
          tagIds: selectedTags
        })
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(true)
        if (formData.status === 'published') {
          router.push(`/blog/${data.data.id}`)
        } else {
          setTimeout(() => {
            router.push('/')
          }, 2000)
        }
      } else {
        setError(data.message || 'Failed to create blog')
      }
    } catch (error) {
      setError('创建博客失败，请检查网络连接')
      console.error('Error creating blog:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleContentChange = (content: string) => {
    setFormData({
      ...formData,
      content
    })

    // Auto-generate summary if empty
    if (!formData.summary && content) {
      const plainText = content.replace(/<[^>]*>/g, '')
      const summary = plainText.substring(0, 160) + (plainText.length > 160 ? '...' : '')
      setFormData(prev => ({
        ...prev,
        summary
      }))
    }
  }

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-green-600">
              {formData.status === 'published' ? '博客发布成功！' : '草稿保存成功！'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground">
              {formData.status === 'published'
                ? '您的博客已成功发布，即将跳转到博客详情页。'
                : '您的草稿已保存，即将返回首页。'
              }
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {formData.status === 'published' ? '发布博客' : '写博客'}
              </h1>
              <p className="mt-2 text-muted-foreground">
                分享您的想法和见解
              </p>
            </div>
            <Link href="/">
              <Button variant="outline">返回首页</Button>
            </Link>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>博客内容</CardTitle>
            <CardDescription>
              填写博客的详细信息，支持富文本编辑
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">标题 *</Label>
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="输入博客标题..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="coverImage">封面图片URL（可选）</Label>
                  <Input
                    id="coverImage"
                    name="coverImage"
                    value={formData.coverImage}
                    onChange={handleChange}
                    placeholder="输入图片URL..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="summary">摘要（可选）</Label>
                  <textarea
                    id="summary"
                    name="summary"
                    value={formData.summary}
                    onChange={handleChange}
                    placeholder="输入博客摘要..."
                    rows={3}
                    className="w-full px-3 py-2 border border-input rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    留空将自动生成摘要
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>标签</Label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          selectedTags.includes(tag.id)
                            ? 'text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                        }`}
                        style={{
                          backgroundColor: selectedTags.includes(tag.id) ? tag.color : undefined
                        }}
                      >
                        {tag.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">内容 *</Label>
                  <RichTextEditor
                    content={formData.content}
                    onChange={handleContentChange}
                    placeholder="开始写作..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">发布状态</Label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  >
                    <option value="draft">草稿</option>
                    <option value="published">立即发布</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Link href="/">
                  <Button type="button" variant="outline">
                    取消
                  </Button>
                </Link>
                <Button
                  type="submit"
                  disabled={isLoading || !formData.title || !formData.content}
                >
                  {isLoading
                    ? formData.status === 'published' ? '发布中...' : '保存中...'
                    : formData.status === 'published' ? '发布博客' : '保存草稿'
                  }
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default withAuth(WriteBlogPage)