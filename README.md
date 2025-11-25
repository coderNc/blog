# 博客系统

一个基于 Next.js 16 + React + TypeScript + Tailwind + Prisma + MySQL 的现代化博客系统。

## 🚀 功能特性

- **用户认证**: 注册、登录、JWT认证
- **博客管理**: 创建、编辑、删除、发布博客
- **富文本编辑器**: 支持Markdown语法、图片上传、代码高亮
- **社交互动**: 点赞、评论、回复功能
- **响应式设计**: 支持桌面端和移动端
- **暗色模式**: 支持系统主题切换
- **后台管理**: 用户和博客管理、数据统计
- **访问统计**: UV统计、页面访问分析
- **社交分享**: 支持多平台分享

## 🛠 技术栈

- **前端框架**: Next.js 16
- **UI框架**: React 18 + TypeScript
- **样式**: Tailwind CSS
- **HTTP客户端**: Axios
- **ORM**: Prisma
- **数据库**: MySQL
- **富文本编辑器**: TipTap
- **状态管理**: React Context
- **图表库**: Recharts (计划中)

## 📦 安装和运行

### 1. 克隆项目

```bash
git clone <repository-url>
cd blog-system
```

### 2. 安装依赖

```bash
npm install
```

### 3. 环境配置

复制 `.env.example` 到 `.env` 并配置以下环境变量：

```env
# Database
DATABASE_URL="mysql://username:password@localhost:3306/blog_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# JWT
JWT_SECRET="your-jwt-secret-key"

# Uploads
UPLOAD_URL="http://localhost:3000/uploads"

# API Rate Limiting
RATE_LIMIT_MAX_REQUESTS="100"
RATE_LIMIT_WINDOW_MS="900000"
```

### 4. 数据库设置

1. 创建MySQL数据库：
```sql
CREATE DATABASE blog_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 生成Prisma客户端并推送数据库schema：
```bash
npx prisma generate
npx prisma db push
```

3. 运行种子数据（可选）：
```bash
npm run db:seed
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看应用。

## 📁 项目结构

```
src/
├── app/                 # Next.js App Router
│   ├── api/            # API路由
│   ├── auth/           # 认证页面
│   ├── blog/           # 博客相关页面
│   ├── write/          # 写博客页面
│   └── admin/          # 后台管理页面
├── components/         # 可复用组件
│   ├── ui/            # 基础UI组件
│   ├── layout/        # 布局组件
│   └── blog/          # 博客相关组件
├── lib/               # 工具函数和配置
├── store/             # 状态管理
├── types/             # TypeScript类型定义
├── hooks/             # 自定义Hooks
├── styles/            # 样式文件
└── utils/             # 工具类
```

## 🔐 默认账户

种子数据会创建以下测试账户：

- **管理员账户**: admin@blog.com / admin123
- **用户账户**: user@blog.com / user123

## 📚 API文档

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/me` - 获取当前用户信息

### 博客相关
- `GET /api/blogs` - 获取博客列表
- `POST /api/blogs` - 创建博客
- `GET /api/blogs/[id]` - 获取博客详情
- `PUT /api/blogs/[id]` - 更新博客
- `DELETE /api/blogs/[id]` - 删除博客
- `POST /api/blogs/[id]/like` - 点赞博客
- `DELETE /api/blogs/[id]/like` - 取消点赞

### 评论相关
- `GET /api/blogs/[id]/comments` - 获取博客评论
- `POST /api/blogs/[id]/comments` - 发表评论
- `PUT /api/comments/[id]` - 更新评论
- `DELETE /api/comments/[id]` - 删除评论

### 标签相关
- `GET /api/tags` - 获取标签列表
- `POST /api/tags` - 创建标签（管理员）

## 🎯 开发计划

- [x] 用户认证系统
- [x] 博客CRUD功能
- [x] 富文本编辑器
- [x] 点赞系统
- [x] 评论系统
- [x] 暗色模式支持
- [ ] 后台管理界面
- [ ] 数据统计图表
- [ ] 社交分享功能
- [ ] 邮件通知
- [ ] 文件上传优化
- [ ] 搜索功能
- [ ] SEO优化

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 📄 许可证

MIT License