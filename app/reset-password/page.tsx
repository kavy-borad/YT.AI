'use client'

import { useState, useEffect, Suspense } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Play, Lock, CheckCircle, Eye, EyeOff } from 'lucide-react'
import Link from "next/link"
import { useRouter, useSearchParams } from 'next/navigation'

function ResetPasswordContent() {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [tokenValid, setTokenValid] = useState(false)
  const [userInfo, setUserInfo] = useState<any>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing reset token')
      return
    }

    // Verify token
    const resetTokens = JSON.parse(localStorage.getItem('passwordResetTokens') || '[]')
    const resetData = resetTokens.find((rt: any) => rt.token === token)
    
    if (!resetData) {
      setError('Invalid reset token')
      return
    }
    
    if (Date.now() > resetData.expiresAt) {
      setError('Reset token has expired. Please request a new one.')
      return
    }
    
    setTokenValid(true)
    setUserInfo(resetData)
  }, [token])

  const validatePassword = (password: string) => {
    if (password.length < 6) {
      return 'Password must be at least 6 characters long'
    }
    return null
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validate passwords
    const passwordError = validatePassword(newPassword)
    if (passwordError) {
      setError(passwordError)
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (!tokenValid || !userInfo) {
      setError('Invalid session. Please try again.')
      return
    }

    setIsLoading(true)

    // Update user password
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex((u: any) => u.id === userInfo.userId)
    
    if (userIndex === -1) {
      setError('User not found')
      setIsLoading(false)
      return
    }

    // Update password
    users[userIndex].password = newPassword
    localStorage.setItem('users', JSON.stringify(users))

    // Remove used token
    const resetTokens = JSON.parse(localStorage.getItem('passwordResetTokens') || '[]')
    const updatedTokens = resetTokens.filter((rt: any) => rt.token !== token)
    localStorage.setItem('passwordResetTokens', JSON.stringify(updatedTokens))

    setIsLoading(false)
    setSuccess('Password has been reset successfully!')
    
    // Redirect to login after 3 seconds
    setTimeout(() => {
      router.push('/login?message=Password reset successful. Please login with your new password.')
    }, 3000)
  }

  if (!tokenValid && !error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md mx-auto">
          <Card className="shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Verifying reset token...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (success) {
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
              <CardTitle className="text-xl sm:text-2xl text-green-600">Password Reset Complete!</CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Your password has been successfully updated
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="w-4 h-4" />
                <AlertDescription className="text-green-800">
                  {success}
                </AlertDescription>
              </Alert>
              
              <div className="mt-6">
                <p className="text-sm text-gray-600 text-center mb-4">
                  Redirecting to login page in 3 seconds...
                </p>
                
                <Button 
                  onClick={() => router.push('/login')}
                  className="w-full"
                >
                  Go to Login Now
                </Button>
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
            <CardTitle className="text-xl sm:text-2xl">Reset Password</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              {userInfo ? `Reset password for ${userInfo.username}` : 'Enter your new password'}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!tokenValid ? (
              <div className="text-center space-y-4">
                <p className="text-gray-600">
                  Invalid or expired reset link. Please request a new password reset.
                </p>
                <Button 
                  onClick={() => router.push('/forgot-password')}
                  className="w-full"
                >
                  Request New Reset Link
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min 6 characters)"
                      required
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your new password"
                      required
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Password strength indicator */}
                {newPassword && (
                  <div className="space-y-1">
                    <div className="text-xs text-gray-600">Password strength:</div>
                    <div className="flex space-x-1">
                      <div className={`h-1 w-1/4 rounded ${newPassword.length >= 6 ? 'bg-green-500' : 'bg-gray-200'}`} />
                      <div className={`h-1 w-1/4 rounded ${newPassword.length >= 8 ? 'bg-green-500' : 'bg-gray-200'}`} />
                      <div className={`h-1 w-1/4 rounded ${/[A-Z]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-200'}`} />
                      <div className={`h-1 w-1/4 rounded ${/[0-9]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-200'}`} />
                    </div>
                    <div className="text-xs text-gray-500">
                      Include: 6+ characters, uppercase, numbers for stronger security
                    </div>
                  </div>
                )}
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoading || !newPassword || !confirmPassword}
                >
                  {isLoading ? (
                    <>
                      <Lock className="w-4 h-4 mr-2 animate-pulse" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Update Password
                    </>
                  )}
                </Button>
              </form>
            )}
            
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Remember your password?{' '}
                <Link href="/login" className="text-blue-600 hover:underline">
                  Back to Login
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md mx-auto">
          <Card className="shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  )
}