'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Loader2 } from 'lucide-react'

interface PricingCardProps {
  name: string
  price: string
  period: string
  attempts: string
  features: string[]
  popular: boolean
  plan?: string
  user?: any
}

export default function PricingCard({ 
  name, 
  price, 
  period, 
  attempts, 
  features, 
  popular, 
  plan,
  user 
}: PricingCardProps) {
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    if (!plan || !user) return

    setLoading(true)

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: plan,
          userId: user.id,
          userEmail: user.email || `${user.username}@example.com`,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create checkout session')
      }

      const { url } = await response.json()

      // Open in new tab to avoid iframe restrictions
      window.open(url, '_blank')

    } catch (error) {
      console.error('Subscription error:', error)
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const isFree = name === 'Free'
  const isCurrentPlan = user?.plan === name.toLowerCase()

  return (
    <Card className={`relative h-full cursor-pointer group ${popular ? 'border-blue-500 border-2 shadow-lg scale-105' : 'hover:shadow-xl hover:shadow-blue-100 hover:border-blue-300'} transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1`}>
      {popular && (
        <Badge className="absolute -top-2 sm:-top-3 left-1/2 transform -translate-x-1/2 bg-blue-500 text-xs sm:text-sm px-2 sm:px-3 py-1 group-hover:bg-blue-600 transition-colors duration-300">
          Most Popular
        </Badge>
      )}
      <CardHeader className="text-center px-3 sm:px-6 py-4 sm:py-6">
        <CardTitle className="text-xl sm:text-2xl font-bold group-hover:text-blue-600 transition-colors duration-300">{name}</CardTitle>
        <div className="mt-3 sm:mt-4">
          <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors duration-300">{price}</span>
          <span className="text-sm sm:text-base text-gray-600 ml-1 group-hover:text-blue-500 transition-colors duration-300">{period}</span>
        </div>
        <CardDescription className="text-base sm:text-lg font-medium text-blue-600 mt-2 group-hover:text-blue-700 transition-colors duration-300">
          {attempts}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-3 sm:px-6 pb-4 sm:pb-6">
        <ul className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
          {features.map((feature, featureIndex) => (
            <li key={featureIndex} className="flex items-start sm:items-center group-hover:translate-x-1 transition-transform duration-300" style={{transitionDelay: `${featureIndex * 50}ms`}}>
              <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mr-2 mt-0.5 sm:mt-0 flex-shrink-0 group-hover:text-green-600 group-hover:scale-110 transition-all duration-300" />
              <span className="text-sm sm:text-base text-gray-700 leading-relaxed group-hover:text-gray-900 transition-colors duration-300">{feature}</span>
            </li>
          ))}
        </ul>
        
        {isCurrentPlan ? (
          <Button className="w-full py-2 sm:py-3 text-sm sm:text-base" disabled>
            Current Plan
          </Button>
        ) : isFree ? (
          <Button className="w-full py-2 sm:py-3 text-sm sm:text-base" variant="outline" disabled>
            Free Plan
          </Button>
        ) : (
          <Button 
            className="w-full py-2 sm:py-3 text-sm sm:text-base font-semibold group-hover:scale-105 group-hover:shadow-lg transition-all duration-300" 
            variant={popular ? "default" : "outline"}
            onClick={handleSubscribe}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                <span className="hidden sm:inline">Processing...</span>
                <span className="sm:hidden">Loading...</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">Subscribe Now</span>
                <span className="sm:hidden">Subscribe</span>
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
