'use client'

import { useState, useEffect, Suspense } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Play, Shield, Eye, EyeOff } from 'lucide-react'
import Link from "next/link"
import { useRouter, useSearchParams } from 'next/navigation'

function LoginContent() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [adminUsername, setAdminUsername] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showAdminPassword, setShowAdminPassword] = useState(false)
  const [error, setError] = useState('')
  const [adminError, setAdminError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Check for success message from URL params
    const message = searchParams.get('message')
    if (message) {
      setSuccessMessage(message)
      // Clear the URL parameter
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [searchParams])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Basic validation
    if (!username || !password) {
      setError('Please enter both username and password')
      return
    }

    if (password.length < 8) {
      setError('Invalid password format')
      return
    }

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    // Find user
    const user = users.find((u: any) => u.username === username && u.password === password)
    
    if (user) {
      // Ensure user has a plan set
      if (!user.plan) {
        user.plan = 'free'
        // Update the user in the users array
        const userIndex = users.findIndex((u: any) => u.username === username)
        if (userIndex !== -1) {
          users[userIndex] = user
          localStorage.setItem('users', JSON.stringify(users))
        }
      }
      
      // Set current user
      localStorage.setItem('currentUser', JSON.stringify(user))
      router.push('/dashboard')
    } else {
      setError('Invalid username or password')
    }
  }

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setAdminError('')

    // Validate inputs
    if (!adminUsername || !adminPassword) {
      setAdminError('Please enter both username and password')
      return
    }

    if (adminPassword.length < 8) {
      setAdminError('Invalid password format')
      return
    }

    // Check admin credentials
    if (adminUsername === 'Shrushti.vachhani' && adminPassword === 'Shrushti@000') {
      // Set admin session
      localStorage.setItem('adminUser', JSON.stringify({ 
        username: 'Shrushti.vachhani', 
        role: 'admin',
        loginTime: new Date().toISOString()
      }))
      router.push('/admin')
    } else {
      setAdminError('Invalid admin credentials')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <Link href="/" className="inline-flex items-center flex-wrap justify-center">
            <Play className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 mr-2" />
            <span className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
              YouTube Transcript Analyzer
            </span>
          </Link>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center px-4 sm:px-6 py-4 sm:py-6">
            <CardTitle className="text-xl sm:text-2xl">Welcome back</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Sign in to your account or admin panel
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            <Tabs defaultValue="user" className="w-full">
              <TabsList className="grid w-full grid-cols-2 h-9 sm:h-10">
                <TabsTrigger 
                  value="user" 
                  className="text-xs sm:text-sm transition-all duration-200 hover:bg-blue-100 hover:scale-[1.03] focus:bg-blue-200 focus:scale-[1.03]"
                  style={{ minWidth: '0', flex: 1 }}
                >
                  User Login
                </TabsTrigger>
                <TabsTrigger 
                  value="admin" 
                  className="text-xs sm:text-sm transition-all duration-200 hover:bg-blue-100 hover:scale-[1.03] focus:bg-blue-200 focus:scale-[1.03]"
                  style={{ minWidth: '0', flex: 1 }}
                >
                  <Shield className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  Admin
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="user">
                <form onSubmit={handleLogin} className="space-y-3 sm:space-y-4">
                  {successMessage && (
                    <Alert className="border-green-200 bg-green-50">
                      <AlertDescription className="text-green-800">
                        {successMessage}
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your username"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  
                  <Button type="submit" className="w-full">
                    Sign In
                  </Button>
                  
                  {/* Forgot Password Link */}
                  <div className="text-center mt-3">
                    <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                      Forgot your password?
                    </Link>
                  </div>
                </form>
                
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    Don't have an account?{' '}
                    <Link href="/register" className="text-blue-600 hover:underline">
                      Sign up
                    </Link>
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="admin">
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  {adminError && (
                    <Alert variant="destructive">
                      <AlertDescription>{adminError}</AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="adminUsername">Admin Username</Label>
                    <Input
                      id="adminUsername"
                      type="text"
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      placeholder="Enter admin username"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="adminPassword">Admin Password</Label>
                    <div className="relative">
                      <Input
                        id="adminPassword"
                        type={showAdminPassword ? "text" : "password"}
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Enter admin password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  
                  <Button type="submit" className="w-full">
                    <Shield className="w-4 h-4 mr-2" />
                    Admin Login
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginContent />
    </Suspense>
  )
}