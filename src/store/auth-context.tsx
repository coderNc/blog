'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, LoginRequest, RegisterRequest, AuthContextType } from '@/types'
import { useRouter } from 'next/navigation'
import axios from 'axios'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('token')
        if (token) {
          // Verify token by fetching user data
          const response = await axios.get('/api/auth/me', {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })

          if (response.data.success) {
            setUser(response.data.data)
          } else {
            // Invalid token, clear it
            localStorage.removeItem('token')
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error)
        // Clear invalid token and continue
        localStorage.removeItem('token')
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await axios.post('/api/auth/login', credentials)

      if (response.data.success) {
        const { user: userData, token } = response.data.data
        setUser(userData)
        localStorage.setItem('token', token)
        router.push('/')
        return
      }

      throw new Error(response.data.message || 'Login failed')
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed'
      throw new Error(message)
    }
  }

  const register = async (data: RegisterRequest) => {
    try {
      const response = await axios.post('/api/auth/register', data)

      if (response.data.success) {
        // Auto login after successful registration
        await login({ email: data.email, password: data.password })
        return
      }

      throw new Error(response.data.message || 'Registration failed')
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Registration failed'
      throw new Error(message)
    }
  }

  const logout = async () => {
    try {
      // Call logout API to clear cookie
      await axios.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout API error:', error)
    } finally {
      // Always clear local state
      setUser(null)
      localStorage.removeItem('token')
      router.push('/auth/login')
    }
  }

  const updateProfile = async (data: Partial<User>) => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.put('/api/auth/profile', data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        setUser(response.data.data)
        return
      }

      throw new Error(response.data.message || 'Profile update failed')
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Profile update failed'
      throw new Error(message)
    }
  }

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function withAuth<P extends object>(
  Component: React.ComponentType<P>
) {
  return function AuthenticatedComponent(props: P) {
    const { user, isLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
      if (!isLoading && !user) {
        router.push('/auth/login')
      }
    }, [user, isLoading, router])

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      )
    }

    if (!user) {
      return null
    }

    return <Component {...props} />
  }
}

export function withAdminAuth<P extends object>(
  Component: React.ComponentType<P>
) {
  return function AdminAuthenticatedComponent(props: P) {
    const { user, isLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
      if (!isLoading && (!user || user.role !== 'ADMIN')) {
        router.push('/')
      }
    }, [user, isLoading, router])

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      )
    }

    if (!user || user.role !== 'ADMIN') {
      return null
    }

    return <Component {...props} />
  }
}