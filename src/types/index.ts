// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  code?: number;
  timestamp: string;
}

// User Types
export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'admin';
  status: 'active' | 'banned';
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'admin';
}

// Blog Types
export interface Blog {
  id: string;
  title: string;
  content: string;
  summary?: string;
  coverImage?: string;
  authorId: string;
  author: UserProfile;
  status: 'draft' | 'published';
  viewCount: number;
  likeCount: number;
  commentCount: number;
  tags: Tag[];
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface BlogListItem {
  id: string;
  title: string;
  summary: string;
  coverImage?: string;
  author: UserProfile;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  tags: Tag[];
  createdAt: Date;
  publishedAt: Date;
}

export interface CreateBlogRequest {
  title: string;
  content: string;
  summary?: string;
  coverImage?: string;
  status: 'draft' | 'published';
  tagIds: string[];
}

export interface UpdateBlogRequest extends Partial<CreateBlogRequest> {}

// Tag Types
export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}

// Comment Types
export interface Comment {
  id: string;
  content: string;
  authorId: string;
  author: UserProfile;
  blogId: string;
  parentId?: string;
  likeCount: number;
  status: 'normal' | 'deleted';
  createdAt: Date;
  updatedAt: Date;
  replies?: Comment[];
}

export interface CreateCommentRequest {
  content: string;
  blogId: string;
  parentId?: string;
}

// Like Types
export interface Like {
  id: string;
  userId: string;
  targetId: string;
  targetType: 'blog' | 'comment';
  createdAt: Date;
}

// Analytics Types
export interface PageView {
  id: string;
  pageUrl: string;
  userId?: string;
  ipAddress: string;
  userAgent: string;
  referrer?: string;
  createdAt: Date;
}

export interface BlogStats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
}

export interface ChartData {
  name: string;
  value: number;
  date?: string;
}

// Query and Pagination Types
export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Auth Context Types
export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

// Theme Types
export type Theme = 'light' | 'dark' | 'system';

// Error Types
export enum ErrorCode {
  SUCCESS = 200,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  INTERNAL_ERROR = 500,
  USER_NOT_FOUND = 1001,
  USER_ALREADY_EXISTS = 1002,
  INVALID_PASSWORD = 1003,
  TOKEN_EXPIRED = 1004,
  BLOG_NOT_FOUND = 2001,
  BLOG_ACCESS_DENIED = 2002,
  BLOG_ALREADY_LIKED = 2003,
  COMMENT_NOT_FOUND = 3001,
  COMMENT_ACCESS_DENIED = 3002,
}

export interface ApiError {
  code: ErrorCode;
  message: string;
  details?: any;
}