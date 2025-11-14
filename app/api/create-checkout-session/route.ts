import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

// Check if Stripe secret key exists
const stripeSecretKey = process.env.STRIPE_SECRET_KEY

if (!stripeSecretKey) {
  console.warn('Stripe secret key not found. Payment functionality will be disabled.')
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2025-07-30.basil',
}) : null

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!stripe) {
      return NextResponse.json({ 
        error: 'Payment service not configured. Please contact support.' 
      }, { status: 503 })
    }

    const { plan, userId, userEmail } = await request.json()

    if (!plan || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Define pricing based on plan
    let priceData
    if (plan === 'pro') {
      priceData = {
        currency: 'inr',
        product: process.env.STRIPE_PRO_PRODUCT_ID,
        unit_amount: 9900, // ₹99.00 in paise
        recurring: {
          interval: 'month' as const,
        },
      }
    } else if (plan === 'enterprise') {
      priceData = {
        currency: 'inr',
        product: process.env.STRIPE_ENTERPRISE_PRODUCT_ID,
        unit_amount: 99900, // ₹999.00 in paise
        recurring: {
          interval: 'month' as const,
        },
      }
    } else {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: priceData,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}&plan=${plan}&user_id=${userId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/?canceled=true`,
      customer_email: userEmail,
      metadata: {
        userId: userId.toString(),
        plan: plan,
      },
      allow_promotion_codes: true,
    })

    return NextResponse.json({ 
      url: session.url 
    })
  } catch (error: any) {
    console.error('Stripe error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
