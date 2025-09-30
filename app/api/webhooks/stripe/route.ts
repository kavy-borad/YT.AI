import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

// Check if Stripe configuration exists
const stripeSecretKey = process.env.STRIPE_SECRET_KEY
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

if (!stripeSecretKey || !webhookSecret) {
  console.warn('Stripe configuration not found. Webhook functionality will be disabled.')
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2025-07-30.basil',
}) : null

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!stripe || !webhookSecret) {
      return NextResponse.json({ 
        error: 'Webhook service not configured' 
      }, { status: 503 })
    }

    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing stripe signature' }, { status: 400 })
    }

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId

        if (userId) {
          // Update user to Pro status
          const users = JSON.parse(localStorage.getItem('users') || '[]')
          const userIndex = users.findIndex((u: any) => u.id === parseInt(userId))
          
          if (userIndex !== -1) {
            users[userIndex].plan = 'pro'
            users[userIndex].attemptsRemaining = 100
            users[userIndex].stripeCustomerId = session.customer
            localStorage.setItem('users', JSON.stringify(users))
          }
        }
        break

      case 'customer.subscription.updated':
        // Handle subscription updates
        break

      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}
