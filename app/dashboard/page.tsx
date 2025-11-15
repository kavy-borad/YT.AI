'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Play, LogOut, User, Send, MessageSquare, Youtube, Loader2, Crown, Download, Trash2, Languages } from 'lucide-react'
import Link from "next/link"
import { useRouter } from 'next/navigation'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface TranscriptItem {
  text: string
  start?: number
  duration?: number
  translatedText?: string
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [transcript, setTranscript] = useState<TranscriptItem[] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showChat, setShowChat] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isChatLoading, setIsChatLoading] = useState(false)
  const router = useRouter()
  const [collections, setCollections] = useState<any[]>([])
  const [showCollections, setShowCollections] = useState(false)
  const [selectedCollection, setSelectedCollection] = useState<any>(null)
  const [showTranslation, setShowTranslation] = useState(false)
  const [isTranslating, setIsTranslating] = useState(false)
  const [translationLanguage, setTranslationLanguage] = useState<'en' | 'hi'>('en')

  useEffect(() => {
    // Check if user is logged in
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) {
      router.push('/login')
      return
    }
    
    const userData = JSON.parse(currentUser)
    
    if (!userData.plan) {
      userData.plan = 'free'
      localStorage.setItem('currentUser', JSON.stringify(userData))
    }
    
    // Check for successful payment
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('success') === 'true') {
      const plan = urlParams.get('plan')
      if (plan) {
        // Update user plan
        userData.plan = plan
        userData.attemptsRemaining = plan === 'pro' ? 100 : plan === 'enterprise' ? 999 : userData.attemptsRemaining
        localStorage.setItem('currentUser', JSON.stringify(userData))
        
        // Update users array
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const userIndex = users.findIndex((u: any) => u.id === userData.id)
        if (userIndex !== -1) {
          users[userIndex] = userData
          localStorage.setItem('users', JSON.stringify(users))
        }
        
        // Clear URL params
        window.history.replaceState({}, document.title, window.location.pathname)
      }
    }
    
    // Check if it's a new day and reset attempts (only for free users)
    const today = new Date().toDateString()
    const lastUsedDate = userData.lastUsedDate || ''
    
    if (lastUsedDate !== today && userData.plan === 'free') {
      // Reset attempts for new day (free users only)
      userData.attemptsRemaining = 10
      userData.lastUsedDate = today
      localStorage.setItem('currentUser', JSON.stringify(userData))
      
      // Update users array
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const userIndex = users.findIndex((u: any) => u.id === userData.id)
      if (userIndex !== -1) {
        users[userIndex] = userData
        localStorage.setItem('users', JSON.stringify(users))
      }
    }
    
    setUser(userData)
    
    // Load user's collections
    const userCollections = JSON.parse(localStorage.getItem(`collections_${userData.id}`) || '[]')
    setCollections(userCollections)
  }, [router])

  const isValidYouTubeUrl = (url: string) => {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/
    return youtubeRegex.test(url)
  }

  const canUseService = () => {
    if (user.plan === 'enterprise') return true
    if (user.plan === 'pro' && user.attemptsRemaining > 0) return true
    if (user.plan === 'free' && user.attemptsRemaining > 0) return true
    return false
  }

  const fetchTranscript = async () => {
    if (!isValidYouTubeUrl(youtubeUrl)) {
      setError('Please enter a valid YouTube URL')
      return
    }

    if (!canUseService()) {
      setError('You have used all your attempts. Upgrade to Pro for more access!')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/transcript', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: youtubeUrl }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch transcript')
      }

      setTranscript(data.transcript)
      
      // Create collection entry
      const collection = {
        id: Date.now().toString(),
        url: youtubeUrl,
        title: data.title || 'YouTube Video',
        transcript: data.transcript,
        createdAt: new Date().toISOString(),
        chatHistory: []
      }
      
      // Save to collections
      const updatedCollections = [...collections, collection]
      setCollections(updatedCollections)
      localStorage.setItem(`collections_${user.id}`, JSON.stringify(updatedCollections))
      
      // Decrease attempts (except for enterprise users)
      if (user.plan !== 'enterprise') {
        const updatedUser = { ...user, attemptsRemaining: user.attemptsRemaining - 1 }
        setUser(updatedUser)
        
        // Update localStorage
        localStorage.setItem('currentUser', JSON.stringify(updatedUser))
        
        // Update users array
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const userIndex = users.findIndex((u: any) => u.id === user.id)
        if (userIndex !== -1) {
          users[userIndex] = updatedUser
          localStorage.setItem('users', JSON.stringify(users))
        }
      }

      // Store current transcript
      localStorage.setItem('currentTranscript', JSON.stringify(data.transcript))
      
    } catch (err: any) {
      setError(err.message || 'Failed to fetch transcript')
    } finally {
      setIsLoading(false)
    }
  }

  const loadCollection = (collection: any) => {
    setSelectedCollection(collection)
    setTranscript(collection.transcript)
    setMessages(collection.chatHistory || [
      {
        id: '1',
        role: 'assistant',
        content: 'Hello! I\'m ready to help you analyze this transcript. You can ask me questions about the content, request summaries, key points, or any specific information from the video.',
        timestamp: new Date()
      }
    ])
    setShowCollections(false)
    setShowChat(true)
    localStorage.setItem('currentTranscript', JSON.stringify(collection.transcript))
  }

  const saveMessageToCollection = (newMessages: Message[]) => {
    if (selectedCollection) {
      const updatedCollections = collections.map(col => 
        col.id === selectedCollection.id 
          ? { ...col, chatHistory: newMessages }
          : col
      )
      setCollections(updatedCollections)
      localStorage.setItem(`collections_${user.id}`, JSON.stringify(updatedCollections))
    }
  }

  const deleteCollection = (collectionId: string, collectionTitle: string) => {
    if (confirm(`Are you sure you want to delete "${collectionTitle}"? This action cannot be undone.`)) {
      const updatedCollections = collections.filter(col => col.id !== collectionId)
      setCollections(updatedCollections)
      localStorage.setItem(`collections_${user.id}`, JSON.stringify(updatedCollections))
      
      // If current selected collection is deleted, reset
      if (selectedCollection && selectedCollection.id === collectionId) {
        setSelectedCollection(null)
        setShowChat(false)
        setMessages([])
      }
    }
  }

  const redirectToPricing = () => {
    router.push('/?section=pricing')
  }

  const downloadTranscript = () => {
    if (!transcript) return
    
    // Format transcript for download
    let content = `YouTube Transcript\n`
    content += `Generated on: ${new Date().toLocaleString()}\n`
    content += `User: ${user.username}\n\n`
    content += `===========================================\n\n`
    
    transcript.forEach((item, index) => {
      if (item.start) {
        const minutes = Math.floor(item.start / 60)
        const seconds = (item.start % 60).toFixed(0).padStart(2, '0')
        content += `[${minutes}:${seconds}] ${item.text}\n\n`
      } else {
        content += `${item.text}\n\n`
      }
    })
    
    // Create and download file
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `transcript-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const downloadTranscriptJSON = () => {
    if (!transcript) return
    
    const data = {
      transcript,
      metadata: {
        generatedAt: new Date().toISOString(),
        user: user.username,
        totalItems: transcript.length,
        format: 'JSON'
      }
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `transcript-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const translateTranscript = async (targetLang: 'en' | 'hi') => {
    if (!transcript || isTranslating) return
    
    setIsTranslating(true)
    setError('')
    setTranslationLanguage(targetLang)

    try {
      const translatedTranscript = [...transcript]
      
      // Translate items one by one
      for (let i = 0; i < transcript.length; i++) {
        const item = transcript[i]
        
        try {
          const response = await fetch('/api/translate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              text: item.text,
              targetLanguage: targetLang
            }),
          })

          if (response.ok) {
            const data = await response.json()
            translatedTranscript[i] = {
              ...item,
              translatedText: data.translatedText || item.text
            }
          } else {
            translatedTranscript[i] = {
              ...item,
              translatedText: item.text
            }
          }
        } catch (err) {
          console.error(`Translation error for item ${i}:`, err)
          translatedTranscript[i] = {
            ...item,
            translatedText: item.text
          }
        }
        
        // Update UI every 3 items for progress feedback
        if (i % 3 === 0 || i === transcript.length - 1) {
          setTranscript([...translatedTranscript])
        }
        
        // Small delay to avoid rate limiting
        if (i < transcript.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 300))
        }
      }
      
      setShowTranslation(true)
    } catch (error) {
      console.error('Translation error:', error)
      setError('Translation failed. Please try again.')
    } finally {
      setIsTranslating(false)
    }
  }

  const startChat = () => {
    setShowChat(true)
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: '🤖 Hello! / नमस्ते!\n\n✨ I\'m your YouTube Transcript AI Assistant! I can help you:\n\n🔍 **English:**\n• Summarize the video\n• Find key points\n• Answer questions about content\n• Explain concepts\n\n🇮🇳 **हिंदी:**\n• वीडियो का सारांश\n• मुख्य बिंदु बताना\n• सामग्री के बारे में सवालों के जवाब\n• concepts की व्याख्या\n\n💬 Just type your question in Hindi or English!',
        timestamp: new Date()
      }
    ])
  }

  const sendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date()
    }

    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setChatInput('')
    setIsChatLoading(true)

    try {
      console.log('Sending message to API:', chatInput)
      console.log('Transcript length:', transcript?.length)

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: chatInput,
          transcript: transcript
        }),
      })

      console.log('API Response status:', response.status)
      const data = await response.json()
      console.log('API Response data:', data)

      if (!response.ok) {
        throw new Error(data.error || `API Error: ${response.status}`)
      }

      if (!data.response || data.response.trim().length === 0) {
        throw new Error('Empty response from AI')
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      }

      const finalMessages = [...newMessages, assistantMessage]
      setMessages(finalMessages)
      saveMessageToCollection(finalMessages)
    } catch (err: any) {
      console.error('Chat error details:', err)
      
      let errorContent = '❌ क्षमा करें, कुछ त्रुटि हुई है। / Sorry, there was an error.'
      
      if (err.message?.includes('API_KEY')) {
        errorContent = '🔑 API key की समस्या है। / API key issue detected.'
      } else if (err.message?.includes('quota')) {
        errorContent = '⏰ API limit पहुंच गई है। बाद में कोशिश करें। / API limit reached. Please try later.'
      } else if (err.message?.includes('SAFETY')) {
        errorContent = '🛡️ कृपया अपना सवाल दूसरे शब्दों में पूछें। / Please rephrase your question.'
      } else if (err.message?.includes('Empty response')) {
        errorContent = '📭 AI से कोई जवाब नहीं मिला। फिर कोशिश करें। / No response from AI. Please try again.'
      }
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorContent + `\n\nDebug: ${err.message}`,
        timestamp: new Date()
      }
      const finalMessages = [...newMessages, errorMessage]
      setMessages(finalMessages)
      saveMessageToCollection(finalMessages)
    } finally {
      setIsChatLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    localStorage.removeItem('currentTranscript')
    router.push('/')
  }

  const getPlanBadgeColor = (plan: string) => {
    switch (plan) {
      case 'pro': return 'bg-blue-500'
      case 'enterprise': return 'bg-purple-500'
      case 'free':
      default: return 'bg-gray-500'
    }
  }

  const getAttemptsDisplay = () => {
    if (user.plan === 'enterprise') return 'Unlimited'
    if (user.plan === 'pro') return `${user.attemptsRemaining}/100`
    return `${user.attemptsRemaining}/10 daily`
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4 sm:py-6">
            <Link href="/" className="flex items-center">
              <Play className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 mr-2" />
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900 leading-tight">
                <span className="hidden sm:inline">YouTube Transcript Analyzer</span>
                <span className="sm:hidden">YT Analyzer</span>
              </h1>
            </Link>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Button 
                variant="outline" 
                onClick={() => setShowCollections(!showCollections)}
                className="hidden md:flex text-sm"
                size="sm"
              >
                My Collections ({collections.length})
              </Button>
              <div className="flex items-center space-x-1 sm:space-x-2">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                <span className="text-sm sm:text-base text-gray-700 max-w-20 sm:max-w-none truncate">{user.username}</span>
                <Badge className={`${getPlanBadgeColor(user.plan || 'free')} text-white text-xs`}>
                  {user.plan === 'enterprise' && <Crown className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />}
                  {(user.plan || 'free').toUpperCase()}
                </Badge>
                <Badge variant={canUseService() ? "default" : "destructive"} className="text-xs">
                  <span className="hidden sm:inline">{getAttemptsDisplay()} attempts</span>
                  <span className="sm:hidden">{getAttemptsDisplay()}</span>
                </Badge>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {showCollections ? (
          /* Collections View */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">My Collections</h2>
              <Button variant="outline" onClick={() => setShowCollections(false)} size="sm">
                Back to Dashboard
              </Button>
            </div>
            
            {collections.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Youtube className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Collections Yet</h3>
                  <p className="text-gray-600 mb-4">
                    Start analyzing YouTube videos to build your collection
                  </p>
                  <Button onClick={() => setShowCollections(false)}>
                    Analyze Your First Video
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {collections.map((collection) => (
                  <Card key={collection.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg truncate">{collection.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {new Date(collection.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                        {collection.transcript.slice(0, 3).map((item: any) => item.text).join(' ')}...
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => loadCollection(collection)}>
                          Open Chat
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => {
                          setTranscript(collection.transcript)
                          setShowCollections(false)
                          setShowChat(false)
                        }}>
                          View Transcript
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteCollection(collection.id, collection.title)
                          }}
                          className="ml-auto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : !showChat ? (
          <div className="space-y-6 sm:space-y-8">
            {/* Plan Status Card */}
            {(user.plan === 'pro' || user.plan === 'enterprise') && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-3 sm:gap-0">
                  <div className="flex items-center space-x-2">
                    <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                    <span className="font-semibold text-green-800 text-sm sm:text-base">
                      {user.plan === 'pro' ? 'Pro Plan Active' : 'Enterprise Plan Active'}
                    </span>
                  </div>
                  <Badge className="bg-green-600 text-white text-xs sm:text-sm">
                    {user.plan === 'enterprise' ? 'Unlimited' : `${user.attemptsRemaining} attempts left`}
                  </Badge>
                </CardContent>
              </Card>
            )}

            {user.plan === 'free' && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center space-x-2">
                    <Play className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-blue-800">Free Plan</span>
                    <span className="text-sm text-blue-600">
                      - Upgrade to unlock more features
                    </span>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={redirectToPricing}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Upgrade to Pro ₹99/month
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* YouTube URL Input Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Youtube className="w-6 h-6 mr-2 text-red-600" />
                  Analyze YouTube Video
                </CardTitle>
                <CardDescription>
                  Enter a YouTube URL to extract and analyze its transcript with AI
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>
                      {error}
                      {!canUseService() && (
                        <Button 
                          variant="link" 
                          className="p-0 h-auto ml-2 text-red-600 underline"
                          onClick={redirectToPricing}
                        >
                          Upgrade Now
                        </Button>
                      )}
                    </AlertDescription>
                  </Alert>
                )}
                
                <div className="flex space-x-2">
                  <Input
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="flex-1"
                    disabled={isLoading}
                  />
                  <Button 
                    onClick={fetchTranscript} 
                    disabled={isLoading || !canUseService()}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Fetching...
                      </>
                    ) : (
                      'Get Transcript'
                    )}
                  </Button>
                </div>
                
                {!canUseService() && (
                  <Alert>
                    <AlertDescription>
                      You've used all your attempts. 
                      <Button 
                        variant="link" 
                        className="p-0 h-auto ml-1 text-blue-600 underline"
                        onClick={redirectToPricing}
                      >
                        Upgrade to Pro (₹99/month)
                      </Button> 
                      for 100 daily attempts, or wait until tomorrow for 10 new attempts.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Usage Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {user.plan === 'free' ? 'Daily Usage' : 'Plan Usage'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">
                      {user.plan === 'enterprise' ? (
                        <span>Unlimited attempts available</span>
                      ) : user.plan === 'pro' ? (
                        <span>Attempts used: <strong>{100 - user.attemptsRemaining}/100</strong></span>
                      ) : (
                        <span>Attempts used today: <strong>{10 - user.attemptsRemaining}/10</strong></span>
                      )}
                    </p>
                    {user.plan === 'free' && (
                      <p className="text-xs text-gray-500 mt-1">
                        Resets daily at midnight
                      </p>
                    )}
                  </div>
                  {user.plan !== 'enterprise' && (
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: user.plan === 'pro' 
                            ? `${((100 - user.attemptsRemaining) / 100) * 100}%`
                            : `${((10 - user.attemptsRemaining) / 10) * 100}%`
                        }}
                      ></div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Transcript Display */}
            {transcript && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Transcript</CardTitle>
                    <CardDescription>
                      Video transcript extracted successfully
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowTranslation(!showTranslation)}
                      disabled={isTranslating || !transcript[0]?.translatedText}
                    >
                      <Languages className="w-4 h-4 mr-2" />
                      {showTranslation ? 'Show Original' : 'Show Translation'}
                    </Button>
                    {!transcript[0]?.translatedText ? (
                      <>
                        <Button 
                          variant="outline" 
                          onClick={() => translateTranscript('en')}
                          disabled={isTranslating}
                          className="bg-blue-50"
                        >
                          {isTranslating && translationLanguage === 'en' ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Translating to English...
                            </>
                          ) : (
                            <>
                              <Languages className="w-4 h-4 mr-2" />
                              Translate to English
                            </>
                          )}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => translateTranscript('hi')}
                          disabled={isTranslating}
                          className="bg-orange-50"
                        >
                          {isTranslating && translationLanguage === 'hi' ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              हिंदी में अनुवाद...
                            </>
                          ) : (
                            <>
                              <Languages className="w-4 h-4 mr-2" />
                              हिंदी में अनुवाद करें
                            </>
                          )}
                        </Button>
                      </>
                    ) : (
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setTranscript(transcript.map(item => ({ 
                            text: item.text, 
                            start: item.start, 
                            duration: item.duration 
                          })))
                          setShowTranslation(false)
                        }}
                        className="bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear Translation
                      </Button>
                    )}
                    <Button variant="outline" onClick={downloadTranscript}>
                      <Download className="w-4 h-4 mr-2" />
                      Download Text
                    </Button>
                    <Button variant="outline" onClick={downloadTranscriptJSON}>
                      <Download className="w-4 h-4 mr-2" />
                      Download JSON
                    </Button>
                    <Button onClick={startChat}>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Chat with Transcript
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96 w-full border rounded-md p-4 bg-gray-50">
                    <div className="space-y-3 font-sans leading-relaxed">
                      {transcript.map((item, index) => (
                        <div 
                          key={index} 
                          className="group hover:bg-blue-50 p-2 rounded transition-colors duration-150"
                        >
                          <div className="flex items-start gap-3">
                            {item.start !== undefined && (
                              <span className="text-blue-600 font-mono text-xs font-semibold mt-0.5 min-w-[50px] shrink-0">
                                [{Math.floor(item.start / 60)}:{String(Math.floor(item.start % 60)).padStart(2, '0')}]
                              </span>
                            )}
                            <div className="flex-1 space-y-1">
                              <p className="text-sm text-gray-800 leading-relaxed">
                                {showTranslation && item.translatedText ? item.translatedText : item.text}
                              </p>
                              {showTranslation && item.translatedText && (
                                <p className="text-xs text-gray-500 italic border-l-2 border-gray-300 pl-2">
                                  Original: {item.text}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          /* Chat Interface - keep existing chat interface code */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Transcript Panel */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-lg">Transcript Reference</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowChat(false)}
                >
                  Back to Transcript
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96 bg-gray-50 rounded-md p-3">
                  <div className="space-y-2">
                    {transcript?.slice(0, 20).map((item, index) => (
                      <div 
                        key={index} 
                        className="hover:bg-blue-50 p-2 rounded transition-colors"
                      >
                        <div className="flex items-start gap-2">
                          {item.start !== undefined && (
                            <span className="text-blue-600 font-mono text-xs font-semibold min-w-[45px] shrink-0">
                              [{Math.floor(item.start / 60)}:{String(Math.floor(item.start % 60)).padStart(2, '0')}]
                            </span>
                          )}
                          <p className="text-xs text-gray-800 leading-relaxed">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    ))}
                    {transcript && transcript.length > 20 && (
                      <p className="text-gray-500 italic text-xs text-center mt-3">
                        ... and {transcript.length - 20} more lines
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Chat Panel */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2" />
                  AI Chat
                </CardTitle>
                <CardDescription>
                  Ask questions about the transcript content
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Messages */}
                <ScrollArea className="h-96 border rounded-md p-4">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-2 ${
                            message.role === 'user'
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {isChatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 rounded-lg px-4 py-2">
                          <div className="flex items-center space-x-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm">AI is thinking...</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                {/* Chat Input */}
                <div className="flex space-x-2">
                  <Input
                    placeholder="Ask a question about the transcript... / ट्रांसक्रिप्ट के बारे में प्रश्न पूछें..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    disabled={isChatLoading}
                    className="flex-1"
                  />
                  <Button onClick={sendMessage} disabled={isChatLoading || !chatInput.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>

                {/* Quick Questions */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Quick Questions:</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChatInput("Summarize the main points of this video")}
                      disabled={isChatLoading}
                    >
                      Summarize
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChatInput("What are the key takeaways?")}
                      disabled={isChatLoading}
                    >
                      Key Points
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChatInput("Analyze the sentiment of this content")}
                      disabled={isChatLoading}
                    >
                      Sentiment
                    </Button>
                  </div>
                  <p className="text-sm font-medium text-gray-700">हिंदी प्रश्न:</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChatInput("इस वीडियो के मुख्य बिंदुओं का सारांश दें")}
                      disabled={isChatLoading}
                    >
                      सारांश
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChatInput("मुख्य बातें क्या हैं?")}
                      disabled={isChatLoading}
                    >
                      मुख्य बिंदु
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChatInput("इस सामग्री की भावना का विश्लेषण करें")}
                      disabled={isChatLoading}
                    >
                      भावना विश्लेषण
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChatInput("क्या सीखा जा सकता है इस वीडियो से?")}
                      disabled={isChatLoading}
                    >
                      सीख
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
