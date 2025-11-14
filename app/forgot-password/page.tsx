'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Play, Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import Link from "next/link"
import { useRouter } from 'next/navigation'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState(1) // 1: Enter details, 2: Success message
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    // Find user by email or username
    const user = users.find((u: any) => 
      (email && u.email === email) || (username && u.username === username)
    )
    
    if (!user) {
      setError('No account found with this email or username')
      setIsLoading(false)
      return
    }

    // Simulate sending reset email
    setTimeout(() => {
      // Generate reset token and store it
      const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
      const resetData = {
        userId: user.id,
        token: resetToken,
        email: user.email || 'No email provided',
        username: user.username,
        expiresAt: Date.now() + (60 * 60 * 1000) // 1 hour expiry
      }
      
      // Store reset token in localStorage (in real app, this would be sent via email)
      const resetTokens = JSON.parse(localStorage.getItem('passwordResetTokens') || '[]')
      resetTokens.push(resetData)
      localStorage.setItem('passwordResetTokens', JSON.stringify(resetTokens))
      
      setIsLoading(false)
      setStep(2)
      setSuccess(`Password reset instructions have been sent to ${user.email || 'your registered email'}`)
    }, 2000)
  }

  const handleBackToLogin = () => {
    router.push('/login')
  }

  if (step === 2) {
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
              <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-xl sm:text-2xl text-green-600">Email Sent!</CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Check your email for password reset instructions
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
              <Alert className="border-green-200 bg-green-50">
                <Mail className="w-4 h-4" />
                <AlertDescription className="text-green-800">
                  {success}
                </AlertDescription>
              </Alert>
              
              <div className="mt-6 space-y-4">
                <p className="text-sm text-gray-600 text-center">
                  Didn't receive the email? Check your spam folder or try again.
                </p>
                
                {/* For demo purposes, show reset link */}
                <Alert className="border-blue-200 bg-blue-50">
                  <AlertDescription className="text-blue-800">
                    <strong>Demo Mode:</strong> Click the button below to reset your password directly
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-3">
                  <Button 
                    onClick={() => {
                      const resetTokens = JSON.parse(localStorage.getItem('passwordResetTokens') || '[]')
                      const latestToken = resetTokens[resetTokens.length - 1]
                      if (latestToken) {
                        router.push(`/reset-password?token=${latestToken.token}`)
                      }
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Reset Password Now (Demo)
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={handleBackToLogin}
                    className="w-full"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Login
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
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
            <CardTitle className="text-xl sm:text-2xl">Forgot Password</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Enter your email or username to reset your password
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                />
              </div>
              
              <div className="text-center py-2">
                <span className="text-sm text-gray-500">OR</span>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full"
                disabled={isLoading || (!email && !username)}
              >
                {isLoading ? (
                  <>
                    <Mail className="w-4 h-4 mr-2 animate-pulse" />
                    Sending Reset Email...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Send Reset Email
                  </>
                )}
              </Button>
            </form>
            
            <div className="mt-6 text-center space-y-3">
              <p className="text-sm text-gray-600">
                Remember your password?{' '}
                <Link href="/login" className="text-blue-600 hover:underline">
                  Back to Login
                </Link>
              </p>
              
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link href="/register" className="text-blue-600 hover:underline">
                  Sign up
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}