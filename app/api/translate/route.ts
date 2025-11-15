import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GOOGLE_AI_API_KEY || 'AIzaSyBwWJlPfhvo9gb6R4nW2KHFS01N1tvYVdQ'
const genAI = new GoogleGenerativeAI(apiKey)

export async function POST(request: NextRequest) {
  try {
    const { text, targetLanguage } = await request.json()

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      )
    }

    const languageName = targetLanguage === 'en' ? 'English' : 'Hindi (हिंदी)'
    
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-pro-latest',
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 500,
      }
    })

    const prompt = `Translate this text to ${languageName}. Return ONLY the translation, no explanations or extra text:\n\n${text}`
    
    const result = await model.generateContent(prompt)
    const response = await result.response
    const translatedText = response.text().trim().replace(/^["']|["']$/g, '')

    return NextResponse.json({ 
      translatedText,
      success: true 
    })

  } catch (error: any) {
    console.error('Translation API Error:', error)
    return NextResponse.json(
      { 
        error: 'Translation failed',
        details: error.message 
      },
      { status: 500 }
    )
  }
}
