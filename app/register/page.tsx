'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Play, Eye, EyeOff } from 'lucide-react'
import Link from "next/link"
import { useRouter } from 'next/navigation'
import { validatePassword, getPasswordStrengthColor, getPasswordStrengthLabel, passwordsMatch } from '@/lib/password-validator'

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [passwordTouched, setPasswordTouched] = useState(false)
  const router = useRouter()

  // Get password validation results
  const passwordValidation = validatePassword(password)
  const doPasswordsMatch = passwordsMatch(password, confirmPassword)

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validate password using utility
    if (!passwordValidation.isValid) {
      setError(passwordValidation.errors[0])
      return
    }

    // Check if passwords match
    if (!doPasswordsMatch) {
      setError('Passwords do not match')
      return
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters long')
      return
    }

    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address')
      return
    }

    // Get existing users
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    // Check if username already exists
    if (users.find((u: any) => u.username === username)) {
      setError('Username already exists')
      return
    }

    // Check if email already exists
    if (users.find((u: any) => u.email === email)) {
      setError('Email already exists')
      return
    }

    // Create new user with 10 free attempts and free plan
    const newUser = {
      id: Date.now(),
      username,
      email,
      password,
      attemptsRemaining: 10,
      plan: 'free', // Explicitly set to free plan
      createdAt: new Date().toISOString(),
      lastUsedDate: new Date().toDateString()
    }

    // Add to users array
    users.push(newUser)
    localStorage.setItem('users', JSON.stringify(users))
    
    // Set as current user
    localStorage.setItem('currentUser', JSON.stringify(newUser))
    
    setSuccess('Account created successfully! Redirecting...')
    
    setTimeout(() => {
      router.push('/dashboard')
    }, 1500)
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
            <CardTitle className="text-xl sm:text-2xl">Create your account</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Get started with 10 free daily transcript analyses
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            <form onSubmit={handleRegister} className="space-y-3 sm:space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              {success && (
                <Alert>
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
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
                    onBlur={() => setPasswordTouched(true)}
                    placeholder="Create a password"
                    required
                    className={passwordTouched && !passwordValidation.isValid ? 'border-red-500' : ''}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                
                {/* Password strength indicator */}
                {password && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-600">Password Strength:</span>
                      <span className={`text-xs font-medium ${getPasswordStrengthColor(passwordValidation.strength)}`}>
                        {getPasswordStrengthLabel(passwordValidation.strength)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          passwordValidation.strength === 'weak' ? 'w-1/3 bg-red-500' :
                          passwordValidation.strength === 'medium' ? 'w-2/3 bg-yellow-500' :
                          'w-full bg-green-500'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Password requirements */}
                {passwordTouched && !passwordValidation.isValid && (
                  <div className="mt-2 space-y-1">
                    <p className="text-xs font-medium text-gray-700">Password must contain:</p>
                    <ul className="text-xs space-y-0.5 ml-4">
                      {passwordValidation.errors.map((error, index) => (
                        <li key={index} className="text-red-600">• {error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    className={confirmPassword && !doPasswordsMatch ? 'border-red-500' : ''}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && !doPasswordsMatch && (
                  <p className="text-xs text-red-600">Passwords do not match</p>
                )}
                {confirmPassword && doPasswordsMatch && (
                  <p className="text-xs text-green-600">✓ Passwords match</p>
                )}
              </div>
              
              <Button type="submit" className="w-full">
                Create Account
              </Button>
            </form>
            
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link href="/login" className="text-blue-600 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
