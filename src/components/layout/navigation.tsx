'use client'

import Link from 'next/link'
import { useAuth } from '@/store/auth-context'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { usePathname } from 'next/navigation'

export default function Navigation() {
  const { user, logout } = useAuth()
  const pathname = usePathname()

  const handleLogout = async () => {
    await logout()
  }

  return (
    <nav className="bg-background border-b shadow-sm backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
              博客系统
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <ThemeToggle />

            {user ? (
              <>
                <Link href="/write">
                  <Button
                    variant={pathname === '/write' ? 'default' : 'ghost'}
                    className="font-medium"
                  >
                    写博客
                  </Button>
                </Link>
                {user.role === 'ADMIN' && (
                  <Link href="/admin">
                    <Button
                      variant={pathname.startsWith('/admin') ? 'default' : 'outline'}
                      className="font-medium"
                    >
                      后台管理
                    </Button>
                  </Link>
                )}
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    欢迎, {user.username}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="font-medium"
                  >
                    退出
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" className="font-medium">登录</Button>
                </Link>
                <Link href="/auth/register">
                  <Button className="font-medium">注册</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}