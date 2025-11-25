'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/store/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRelativeTime } from '@/lib/utils'
import { MessageCircle, Send, Reply, MoreHorizontal } from 'lucide-react'

interface Comment {
  id: string
  content: string
  author: {
    id: string
    username: string
    avatar?: string
  }
  createdAt: string
  updatedAt: string
  replies?: Comment[]
}

interface CommentSectionProps {
  blogId: string
  commentCount: number
}

export default function CommentSection({ blogId, commentCount }: CommentSectionProps) {
  const { user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')

  useEffect(() => {
    fetchComments()
  }, [blogId])

  const fetchComments = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/blogs/${blogId}/comments`, {
        headers: token ? {
          Authorization: `Bearer ${token}`
        } : undefined
      })
      const data = await response.json()

      if (data.success) {
        setComments(data.data.items)
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return

    setIsSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/blogs/${blogId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content: newComment.trim()
        })
      })

      const data = await response.json()
      if (data.success) {
        setComments(prev => [data.data, ...prev])
        setNewComment('')
      }
    } catch (error) {
      console.error('Failed to submit comment:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReply = async (commentId: string) => {
    if (!replyContent.trim()) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/blogs/${blogId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content: replyContent.trim(),
          parentId: commentId
        })
      })

      const data = await response.json()
      if (data.success) {
        setComments(prev => prev.map(comment =>
          comment.id === commentId
            ? { ...comment, replies: [...(comment.replies || []), data.data] }
            : comment
        ))
        setReplyContent('')
        setReplyTo(null)
      }
    } catch (error) {
      console.error('Failed to submit reply:', error)
    }
  }

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => (
    <div className={`${isReply ? 'ml-8 pl-4 border-l-2 border-gray-200 dark:border-gray-700' : ''}`}>
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-medium text-primary">
            {comment.author.username.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-gray-900 dark:text-white">
              {comment.author.username}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {formatRelativeTime(comment.createdAt)}
            </span>
          </div>
          <div className="mt-1 text-gray-700 dark:text-gray-300">
            {comment.content}
          </div>

          {!isReply && user && (
            <div className="mt-2 flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
              >
                <Reply className="h-3 w-3 mr-1" />
                回复
              </Button>
            </div>
          )}

          {/* Reply form */}
          {replyTo === comment.id && (
            <div className="mt-3 space-y-2">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="写下您的回复..."
                className="w-full px-3 py-2 border border-input rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                rows={2}
              />
              <div className="flex space-x-2">
                <Button size="sm" onClick={() => handleReply(comment.id)}>
                  <Send className="h-3 w-3 mr-1" />
                  回复
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setReplyTo(null)
                    setReplyContent('')
                  }}
                >
                  取消
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <MessageCircle className="h-5 w-5" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          评论 ({commentCount})
        </h2>
      </div>

      {/* Comment form */}
      {user ? (
        <Card>
          <CardHeader>
            <CardTitle>发表评论</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="写下您的评论..."
                className="w-full px-3 py-2 border border-input rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                rows={4}
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || isSubmitting}
                >
                  {isSubmitting ? '发表中...' : '发表评论'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              登录后可以发表评论
            </p>
            <Button onClick={() => window.location.href = '/auth/login'}>
              立即登录
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Comments list */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">加载评论中...</p>
        </div>
      ) : comments.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              还没有评论，快来发表第一条评论吧！
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="space-y-4">
              <CommentItem comment={comment} />

              {/* Replies */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="space-y-4">
                  {comment.replies.map((reply) => (
                    <CommentItem key={reply.id} comment={reply} isReply />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}