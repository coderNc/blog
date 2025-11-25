'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Search, Filter, X } from 'lucide-react'

interface SearchBarProps {
  onSearch: (query: string) => void
  onFilterChange?: (filters: {
    status?: string
    tagIds?: string[]
  }) => void
  availableTags?: Array<{
    id: string
    name: string
    color: string
  }>
}

export default function SearchBar({
  onSearch,
  onFilterChange,
  availableTags = []
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = (value: string) => {
    setQuery(value)
    onSearch(value)
  }

  const toggleTag = (tagId: string) => {
    const newSelectedTags = selectedTags.includes(tagId)
      ? selectedTags.filter(id => id !== tagId)
      : [...selectedTags, tagId]

    setSelectedTags(newSelectedTags)

    if (onFilterChange) {
      onFilterChange({
        status: 'PUBLISHED',
        tagIds: newSelectedTags
      })
    }
  }

  const clearFilters = () => {
    setSelectedTags([])
    if (onFilterChange) {
      onFilterChange({ status: 'PUBLISHED' })
    }
  }

  return (
    <div className="bg-background rounded-xl shadow-lg border border-border p-6">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* 搜索框 */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="text"
              placeholder="搜索博客标题、内容或标签..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-12 pr-4 h-12 text-base border-0 bg-muted focus:bg-background transition-colors"
            />
          </div>
        </div>

        {/* 筛选按钮 */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="h-12 px-4 border bg-muted hover:bg-accent transition-colors"
          >
            <Filter className="w-4 h-4 mr-2" />
            筛选
            {selectedTags.length > 0 && (
              <Badge variant="secondary" className="ml-2 px-2 py-0.5 text-xs">
                {selectedTags.length}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* 筛选面板 */}
      {showFilters && (
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-foreground">
              标签筛选
            </h3>
            {selectedTags.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4 mr-1" />
                清除筛选
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => {
              const isSelected = selectedTags.includes(tag.id)
              return (
                <Badge
                  key={tag.id}
                  variant={isSelected ? "default" : "outline"}
                  className={`cursor-pointer px-3 py-1.5 transition-all ${
                    isSelected
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700 border-border'
                  }`}
                  onClick={() => toggleTag(tag.id)}
                  style={{
                    backgroundColor: isSelected ? tag.color : undefined,
                    borderColor: isSelected ? tag.color : undefined
                  }}
                >
                  #{tag.name}
                </Badge>
              )
            })}
          </div>

          {selectedTags.length > 0 && (
            <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground">
                已选择 {selectedTags.length} 个标签
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}