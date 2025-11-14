'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Play, BarChart3, MessageSquare, Clock, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import PricingCard from "@/components/pricing-card"

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [showCancelAlert, setShowCancelAlert] = useState(false)
  const [showDemo, setShowDemo] = useState(false)

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (currentUser) {
      setIsLoggedIn(true)
      setUser(JSON.parse(currentUser))
    }

    // Add YouTube symbol to URL/title
    document.title = 'YouTube Transcript Analyzer - AI-Powered Video Analysis'
    
    // Update favicon
    const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement
    if (favicon) {
      favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🎥</text></svg>'
    }

    // Check for canceled payment
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('canceled') === 'true') {
      setShowCancelAlert(true)
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('section') === 'pricing') {
      const pricingSection = document.getElementById('pricing-section')
      if (pricingSection) {
        pricingSection.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, [])

  const features = [
    {
      icon: <Play className="w-6 h-6" />,
      title: "YouTube Integration",
      description: "Extract transcripts from any YouTube video with just a URL",
      hoverDescription: "🎯 Simply paste any YouTube URL and get instant transcript extraction with precise timestamps"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "AI Analysis",
      description: "Get insights, summaries, and key points using advanced AI",
      hoverDescription: "🧠 Powered by Google Gemini AI to provide deep content analysis, sentiment detection, and key insights"
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Interactive Chat",
      description: "Ask questions about the transcript and get instant answers",
      hoverDescription: "💬 Chat in Hindi or English! Ask specific questions and get contextual answers from video content"
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Time-stamped",
      description: "Navigate through content with precise timestamps",
      hoverDescription: "⏰ Every transcript line includes precise timestamps for easy video navigation and reference"
    }
  ]

  const demoSteps = [
    {
      step: 1,
      title: "Paste YouTube URL",
      description: "Copy any YouTube video URL and paste it in our analyzer",
      example: "https://youtube.com/watch?v=example"
    },
    {
      step: 2,
      title: "Get Instant Transcript",
      description: "Our AI extracts complete transcript with timestamps",
      example: "[0:15] Welcome to this tutorial..."
    },
    {
      step: 3,
      title: "AI Analysis",
      description: "Get summaries, key points, and insights automatically",
      example: "📝 Main topics: React, JavaScript, Web Development"
    },
    {
      step: 4,
      title: "Interactive Chat",
      description: "Ask questions in Hindi or English about the content",
      example: "Q: इस video में क्या सिखाया गया है?"
    }
  ]

  const pricingTiers = [
    {
      name: "Free",
      price: "₹0",
      period: "/month",
      attempts: "10 daily attempts",
      features: [
        "10 daily transcript extractions",
        "Basic AI analysis",
        "Chat interface",
        "Standard support"
      ],
      popular: false,
      plan: "free"
    },
    {
      name: "Pro",
      price: "₹99",
      period: "/month",
      attempts: "100 daily attempts",
      features: [
        "100 daily transcript extractions",
        "Advanced AI analysis",
        "Priority chat interface",
        "Export transcripts",
        "Priority support"
      ],
      popular: true,
      plan: "pro"
    },
    {
      name: "Enterprise",
      price: "₹999",
      period: "/month",
      attempts: "Unlimited attempts",
      features: [
        "Unlimited daily extractions",
        "Custom AI models",
        "API access",
        "Bulk processing",
        "24/7 support"
      ],
      popular: false,
      plan: "enterprise"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4 sm:py-6">
            <div className="flex items-center">
              <Play className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 mr-2" />
              <span className="text-lg sm:text-2xl font-bold text-gray-900 leading-tight">
                <span className="hidden sm:inline">YouTube Transcript Analyzer</span>
                <span className="sm:hidden">YT Analyzer</span>
              </span>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              {isLoggedIn ? (
                <Link href="/dashboard">
                  <Button className="text-xs sm:text-sm px-3 sm:px-4 py-2">Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="outline" className="text-xs sm:text-sm px-3 sm:px-4 py-2">Sign In</Button>
                  </Link>
                  <Link href="/register">
                    <Button className="text-xs sm:text-sm px-3 sm:px-4 py-2">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Cancel Alert */}
      {showCancelAlert && (
        <div className="bg-yellow-50 border-b border-yellow-200">
          <Alert className="max-w-7xl mx-auto">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Payment was canceled. You can try again anytime or continue with the free plan.
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
            Unlock the Power of
            <span className="text-blue-600"> YouTube Transcripts</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed">
            Extract, analyze, and chat with YouTube video transcripts using advanced AI. 
            Get insights, summaries, and answers from any video content in seconds.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4">
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto px-6 sm:px-8 py-3 text-sm sm:text-base">
                Start Free Trial
              </Button>
            </Link>
            <Button 
              size="lg" 
              variant="outline" 
              className="w-full sm:w-auto px-6 sm:px-8 py-3 text-sm sm:text-base" 
              onClick={() => setShowDemo(true)}
            >
              🎬 Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Everything you need to analyze video content
            </h3>
            <p className="text-lg text-gray-600">
              Powerful features to help you extract maximum value from YouTube videos
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="text-center group hover:shadow-lg hover:scale-102 transition-all duration-300 cursor-pointer border hover:border-blue-300"
              >
                <CardHeader>
                  <div className="mx-auto w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-200 group-hover:scale-105 transition-all duration-300">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl group-hover:text-blue-600 transition-colors duration-300">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="group-hover:hidden transition-all duration-300">
                    {feature.description}
                  </CardDescription>
                  <CardDescription className="hidden group-hover:block text-blue-600 font-medium transition-all duration-300">
                    {feature.hoverDescription}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing-section" className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16">
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-4">
              Choose your plan
            </h3>
            <p className="text-base sm:text-lg text-gray-600 px-4 sm:px-0">
              Start free and upgrade as you grow. All prices in Indian Rupees (₹)
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-6xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <div key={index} className="w-full">
                <PricingCard
                  name={tier.name}
                  price={tier.price}
                  period={tier.period}
                  attempts={tier.attempts}
                  features={tier.features}
                  popular={tier.popular}
                  plan={tier.plan}
                  user={user}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-white mb-4">
            Ready to get started?
          </h3>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of users who are already analyzing YouTube content with AI
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="px-8 py-3">
              Start Your Free Trial
            </Button>
          </Link>
        </div>
      </section>

      {/* Demo Modal */}
      {showDemo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center">
                  🎬 How It Works - Live Demo
                </h2>
                <button 
                  onClick={() => setShowDemo(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-8">
                {demoSteps.map((demo, index) => (
                  <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
                      {demo.step}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{demo.title}</h3>
                      <p className="text-gray-600 mb-2">{demo.description}</p>
                      <div className="bg-white p-3 rounded border-l-4 border-blue-600">
                        <code className="text-sm text-blue-800">{demo.example}</code>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 text-center">
                <h3 className="text-xl font-semibold mb-4">🎯 Ready to Try?</h3>
                <div className="flex justify-center space-x-4">
                  <Link href="/register">
                    <Button size="lg" onClick={() => setShowDemo(false)}>
                      Start Free Trial
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline" onClick={() => setShowDemo(false)}>
                    Close Demo
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Play className="w-6 h-6 text-blue-400 mr-2" />
              <span className="text-lg font-semibold">🎬 YouTube Transcript Analyzer</span>
            </div>
            <p className="text-gray-400">
              © 2025 YouTube Transcript Analyzer. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}