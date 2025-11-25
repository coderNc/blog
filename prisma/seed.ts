import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@blog.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@blog.com',
      password: hashedPassword,
      role: 'ADMIN',
      bio: '系统管理员',
    },
  })

  // Create default test user
  const userPassword = await bcrypt.hash('user123', 10)

  const testUser = await prisma.user.upsert({
    where: { email: 'user@blog.com' },
    update: {},
    create: {
      username: 'testuser',
      email: 'user@blog.com',
      password: userPassword,
      role: 'USER',
      bio: '测试用户',
    },
  })

  // Create default tags
  const tags = [
    { name: '技术', color: '#3b82f6' },
    { name: '生活', color: '#10b981' },
    { name: '旅行', color: '#f59e0b' },
    { name: '美食', color: '#ef4444' },
    { name: '读书', color: '#8b5cf6' },
    { name: '摄影', color: '#ec4899' },
    { name: '设计', color: '#06b6d4' },
    { name: '编程', color: '#84cc16' },
  ]

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      update: {},
      create: tag,
    })
  }

  // Get created tags
  const createdTags = await prisma.tag.findMany()

  // Create sample blogs
  const sampleBlogs = [
    {
      title: '欢迎使用博客系统',
      content: `# 欢迎使用我们的博客系统

这是一个功能丰富的现代化博客平台，支持：

## 🚀 主要功能

- **用户管理**: 注册、登录、个人资料管理
- **博客写作**: 富文本编辑器，支持Markdown语法
- **社交互动**: 点赞、评论、分享功能
- **数据统计**: 访问量统计、用户行为分析
- **后台管理**: 用户和博客管理、数据图表展示
- **响应式设计**: 支持桌面端和移动端
- **暗色模式**: 护眼模式支持

## 🛠 技术栈

- **前端**: Next.js 16 + React + TypeScript + Tailwind CSS
- **后端**: Next.js API Routes
- **数据库**: MySQL + Prisma ORM
- **状态管理**: React Context / Zustand
- **富文本编辑**: TipTap
- **图表**: Recharts

## 📝 开始使用

1. 注册新账户或使用测试账户登录
2. 测试账户: user@blog.com / user123
3. 管理员账户: admin@blog.com / admin123
4. 开始写作你的第一篇博客吧！

祝您使用愉快！`,
      summary: '欢迎使用我们功能丰富的博客系统，支持用户管理、博客写作、社交互动等功能。',
      status: 'PUBLISHED' as const,
      tagIds: createdTags.slice(0, 3).map(tag => tag.id),
    },
    {
      title: 'Next.js 16 新特性介绍',
      content: `# Next.js 16 带来的激动人心的新特性

Next.js 16 是一个重要的版本更新，带来了许多令人兴奋的新功能和改进。

## 🆕 主要新特性

### 1. App Router 稳定版
App Router 现在已经稳定，提供了更好的路由控制和数据获取方式。

### 2. Server Components
服务器组件带来了更好的性能和更小的包体积。

### 3. Turbopack (Alpha)
新的打包器，提供了更快的构建速度。

### 4. 改进的图像优化
更智能的图像优化和加载策略。

## 🚀 性能提升

- **更快的冷启动**: 优化了应用启动时间
- **更好的缓存**: 改进的缓存策略
- **更小的包体积**: 优化了依赖打包

## 💡 最佳实践

1. 使用 App Router 进行新项目开发
2. 合理使用 Server Components
3. 优化图像和字体加载
4. 利用新的缓存机制

这些新特性让 Next.js 成为更强大的全栈框架选择。`,
      summary: 'Next.js 16 带来了 App Router 稳定版、Server Components、Turbopack 等重要新特性。',
      status: 'PUBLISHED' as const,
      tagIds: [createdTags.find(t => t.name === '技术')?.id, createdTags.find(t => t.name === '编程')?.id].filter(Boolean),
    },
    {
      title: 'TypeScript 最佳实践指南',
      content: `# TypeScript 开发最佳实践

TypeScript 为 JavaScript 带来了静态类型检查，大大提升了代码的可维护性和开发体验。

## 🎯 类型定义

### 基础类型
\`\`\`typescript
// 优先使用 interface 而不是 type
interface User {
  id: string
  name: string
  email: string
}

// 使用泛型提高代码复用性
interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}
\`\`\`

### 高级类型
\`\`\`typescript
// 使用联合类型
type Status = 'pending' | 'success' | 'error'

// 使用工具类型
type PartialUser = Partial<User>
type UserWithoutId = Omit<User, 'id'>
\`\`\`

## 🛡️ 类型安全

### 严格的类型检查
在 tsconfig.json 中启用严格模式：
\`\`\`json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noImplicitReturns": true
  }
}
\`\`\`

### 避免 any 类型
尽可能避免使用 any，使用 unknown 代替：
\`\`\`typescript
// 不推荐
function processData(data: any) {
  return data.name
}

// 推荐
function processData(data: unknown) {
  if (typeof data === 'object' && data && 'name' in data) {
    return (data as { name: string }).name
  }
}
\`\`\`

## 🏗️ 项目结构

良好的项目结构能提升代码的可维护性：
\`\`\`
src/
├── types/          # 类型定义
├── utils/          # 工具函数
├── hooks/          # 自定义 Hooks
├── components/     # 组件
└── lib/           # 库文件
\`\`\`

遵循这些最佳实践，能让你的 TypeScript 项目更加健壮和易于维护。`,
      summary: '分享 TypeScript 开发中的最佳实践，包括类型定义、类型安全和项目结构等方面的经验。',
      status: 'PUBLISHED' as const,
      tagIds: [createdTags.find(t => t.name === '技术')?.id, createdTags.find(t => t.name === '编程')?.id].filter(Boolean),
    },
  ]

  for (const blogData of sampleBlogs) {
    const { tagIds, ...blogInfo } = blogData

    const blog = await prisma.blog.create({
      data: {
        ...blogInfo,
        authorId: testUser.id,
        publishedAt: new Date(),
      },
    })

    // Connect tags to blog
    if (tagIds.length > 0) {
      await prisma.blogTag.createMany({
        data: tagIds.map(tagId => ({
          blogId: blog.id,
          tagId,
        })),
      })
    }
  }

  console.log('✅ 数据库种子数据创建成功！')
  console.log(`👤 管理员账户: admin@blog.com / admin123`)
  console.log(`👤 测试账户: user@blog.com / user123`)
}

main()
  .catch((e) => {
    console.error('❌ 种子数据创建失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })