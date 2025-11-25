'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Heart,
  MessageCircle,
  Eye,
  Calendar,
  User,
  ArrowRight,
  BookOpen
} from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

interface BlogCardProps {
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
  publishedAt: string
}

export default function BlogCard({
  id,
  title,
  summary,
  coverImage,
  author,
  viewCount,
  likeCount,
  commentCount,
  tags,
  publishedAt
}: BlogCardProps) {
  return (
    <Card className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-background border shadow-md">
      {/* 封面图片 */}
      {coverImage ? (
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={coverImage}
            alt={title}
            className="w-full h-56 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute top-4 left-4">
            <div className="flex items-center space-x-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-full px-3 py-1.5">
              <BookOpen className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">博客文章</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-56 bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10 rounded-t-lg flex items-center justify-center">
          <div className="text-center">
            <BookOpen className="w-12 h-12 text-primary/60 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">博客文章</p>
          </div>
        </div>
      )}

      <CardContent className="p-6">
        {/* 作者信息 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10 ring-2 ring-primary/10">
              <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold">
                {author.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-1">
                <User className="w-3 h-3 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  {author.username}
                </p>
              </div>
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>{formatRelativeTime(publishedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 标题和摘要 */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <p className="text-muted-foreground line-clamp-3 leading-relaxed">
            {summary}
          </p>
        </div>

        {/* 标签 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag.id}
              variant="secondary"
              className="text-xs px-2 py-1 rounded-full"
              style={{
                backgroundColor: `${tag.color}20`,
                color: tag.color,
                borderColor: `${tag.color}40`
              }}
            >
              #{tag.name}
            </Badge>
          ))}
          {tags.length > 3 && (
            <Badge variant="outline" className="text-xs px-2 py-1 rounded-full">
              +{tags.length - 3}
            </Badge>
          )}
        </div>

        {/* 统计信息和操作按钮 */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>{viewCount}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Heart className="w-4 h-4" />
              <span>{likeCount}</span>
            </div>
            <div className="flex items-center space-x-1">
              <MessageCircle className="w-4 h-4" />
              <span>{commentCount}</span>
            </div>
          </div>

          <Link href={`/blog/${id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary hover:bg-primary/10 group-hover:bg-primary/10 transition-colors"
            >
              阅读更多
              <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}