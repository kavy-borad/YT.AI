import { NextRequest, NextResponse } from 'next/server'

// Smart fallback AI response function
function generateFallbackResponse(message: string, transcriptText: string) {
  const lowerMessage = message.toLowerCase()
  const isHindi = /[\u0900-\u097F]/.test(message)
  
  // Clean transcript lines - remove timestamps and empty lines
  const allLines = transcriptText.split('\n')
    .map(line => line.replace(/\[\d+:\d+\]/g, '').trim())
    .filter(line => line.length > 20)
  
  console.log('Processing question:', message)
  console.log('Available transcript lines:', allLines.length)
  
  // Greeting responses
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('नमस्ते') || lowerMessage.includes('हैलो')) {
    return isHindi
      ? `🙏 नमस्ते! मैं आपकी इस YouTube transcript को समझने में मदद कर सकता हूं। आप मुझसे वीडियो के बारे में कोई भी सवाल पूछ सकते हैं।\n\n📝 कुछ सुझाव:\n• "इस वीडियो का सारांश दें"\n• "मुख्य बातें क्या हैं?"\n• "step by step बताओ"\n• "points में समझाओ"\n• "instructions दो"`
      : `👋 Hello! I'm here to help you understand this YouTube transcript. Feel free to ask me anything about the video content.\n\n📝 Some suggestions:\n• "Summarize this video"\n• "What are the key points?"\n• "Explain step by step"\n• "Give me points"\n• "Show instructions"`
  }
  
  // Step-by-step / Instructions / Guide requests
  if (lowerMessage.includes('step') || lowerMessage.includes('instruction') || lowerMessage.includes('guide') || 
      lowerMessage.includes('how to') || lowerMessage.includes('कैसे') || lowerMessage.includes('तरीका') || 
      lowerMessage.includes('स्टेप') || lowerMessage.includes('निर्देश') || lowerMessage.includes('गाइड')) {
    
    const instructionLines = allLines.filter(line => 
      line.toLowerCase().includes('first') || line.toLowerCase().includes('second') || 
      line.toLowerCase().includes('third') || line.toLowerCase().includes('next') ||
      line.toLowerCase().includes('then') || line.toLowerCase().includes('now') ||
      line.toLowerCase().includes('पहले') || line.toLowerCase().includes('फिर') ||
      line.toLowerCase().includes('अब') || line.toLowerCase().includes('बाद') ||
      line.toLowerCase().includes('go to') || line.toLowerCase().includes('open') ||
      line.toLowerCase().includes('click') || line.toLowerCase().includes('select') ||
      line.includes('1.') || line.includes('2.') || line.includes('3.') ||
      line.length > 50
    ).slice(0, 8)
    
    if (instructionLines.length > 0) {
      const numberedSteps = instructionLines.map((line, index) => `📌 Step ${index + 1}: ${line}`)
      return isHindi
        ? `📋 Step-by-Step निर्देश:\n\n${numberedSteps.join('\n\n')}\n\n✅ इन steps को follow करें। क्या किसी specific step के बारे में और जानकारी चाहिए?`
        : `📋 Step-by-Step Instructions:\n\n${numberedSteps.join('\n\n')}\n\n✅ Follow these steps carefully. Need more details about any specific step?`
    }
  }
  
  // Point-based / List requests
  if (lowerMessage.includes('points') || lowerMessage.includes('list') || lowerMessage.includes('बिंदु') || 
      lowerMessage.includes('सूची') || lowerMessage.includes('explain in points') || 
      lowerMessage.includes('point by point') || lowerMessage.includes('बताओ')) {
    
    const meaningfulLines = allLines.filter(line => line.length > 40).slice(0, 6)
    const bulletPoints = meaningfulLines.map((line, index) => {
      const emoji = ['🔹', '🔸', '💡', '⭐', '📌', '✨'][index % 6]
      return `${emoji} ${line}`
    })
    
    return isHindi
      ? `📝 मुख्य बिंदु (Point-by-Point):\n\n${bulletPoints.join('\n\n')}\n\n🎯 क्या इनमें से किसी point को detail में समझना है?`
      : `📝 Key Points (Point-by-Point):\n\n${bulletPoints.join('\n\n')}\n\n🎯 Would you like detailed explanation of any point?`
  }
  
  // Summary requests
  if (lowerMessage.includes('summary') || lowerMessage.includes('सारांश') || lowerMessage.includes('summarize') || lowerMessage.includes('about') || lowerMessage.includes('के बारे में')) {
    const summaryLines = allLines.slice(0, 6).join('\n\n')
    return isHindi 
      ? `📝 वीडियो का सारांश:\n\n${summaryLines}\n\n🎯 यह वीडियो के मुख्य बिंदु हैं। क्या आप किसी specific topic के बारे में और जानना चाहेंगे?`
      : `📝 Video Summary:\n\n${summaryLines}\n\n🎯 These are the main points from the video. Would you like to know more about any specific topic?`
  }
  
  // Key points requests
  if (lowerMessage.includes('key points') || lowerMessage.includes('मुख्य बिंदु') || lowerMessage.includes('main points') || lowerMessage.includes('मुख्य बातें')) {
    const keyLines = allLines.filter(line => line.length > 60).slice(0, 4)
    return isHindi
      ? `🔑 मुख्य बिंदु:\n\n${keyLines.map((line, i) => `${i+1}. ${line}`).join('\n\n')}\n\n💡 क्या इनमें से किसी point के बारे में detail में जानना चाहते हैं?`
      : `🔑 Key Points:\n\n${keyLines.map((line, i) => `${i+1}. ${line}`).join('\n\n')}\n\n💡 Would you like more details about any of these points?`
  }
  
  // Who is speaker questions
  if (lowerMessage.includes('who') || lowerMessage.includes('कौन') || lowerMessage.includes('speaker') || lowerMessage.includes('person')) {
    // Look for introduction lines
    const introLines = allLines.filter(line => 
      line.toLowerCase().includes('i am') || 
      line.toLowerCase().includes('my name') || 
      line.toLowerCase().includes('मैं हूं') || 
      line.toLowerCase().includes('मेरा नाम') ||
      line.toLowerCase().includes('hi everyone') ||
      line.toLowerCase().includes('hello everyone')
    ).slice(0, 3)
    
    const contextLines = introLines.length > 0 ? introLines : allLines.slice(0, 3)
    return isHindi
      ? `👤 व्यक्ति की जानकारी:\n\n${contextLines.join('\n\n')}\n\n🤔 क्या आप इस व्यक्ति के बारे में कुछ और जानना चाहते हैं?`
      : `👤 Speaker Information:\n\n${contextLines.join('\n\n')}\n\n🤔 Would you like to know more about this person?`
  }
  
  // Enhanced keyword search with better Hindi support
  const searchWords = lowerMessage.split(' ').filter(word => 
    word.length > 2 && 
    !['what', 'how', 'why', 'when', 'where', 'this', 'that', 'about', 'from', 'with', 'have', 'will', 'been', 'were', 'they', 'them', 'their', 'कैसे', 'क्या', 'कब', 'कहां', 'यह', 'वह', 'इस', 'उस', 'है', 'हैं', 'का', 'की', 'के', 'में', 'को', 'से', 'पर', 'और', 'भी', 'तो', 'ही', 'for', 'the', 'and', 'but', 'not', 'you', 'are', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'use', 'man', 'new', 'now', 'way', 'may', 'say'].includes(word)
  )
  
  console.log('Processing question:', message)
  console.log('Searching for keywords:', searchWords)
  console.log('Available transcript lines:', allLines.length)
  
  // Enhanced search for any content match
  if (searchWords.length > 0) {
    // Find lines that contain any of the search words with better matching
    const relevantLines = allLines.filter(line => {
      const lineLower = line.toLowerCase()
      return searchWords.some(word => {
        // More flexible matching including partial words and variations
        return lineLower.includes(word) || 
               lineLower.includes(word.slice(0, -1)) || // remove last character
               lineLower.includes(word + 's') || // plural
               lineLower.includes(word + 'ing') || // -ing form
               lineLower.includes(word.slice(1)) || // remove first character
               word.includes(lineLower) || // reverse check
               // Check for similar sounding words or root words
               (word.length > 4 && lineLower.includes(word.slice(0, 4)))
      })
    })
    
    console.log('Found relevant lines:', relevantLines.length)
    
    if (relevantLines.length > 0) {
      const bestMatches = relevantLines.slice(0, 3)
      return isHindi
        ? `🔍 "${message}" के बारे में transcript में यह जानकारी मिली:\n\n${bestMatches.join('\n\n')}\n\n💭 क्या यह helpful था? कुछ और specific पूछना चाहेंगे?`
        : `🔍 Regarding "${message}", here's what I found in the transcript:\n\n${bestMatches.join('\n\n')}\n\n💭 Was this helpful? Would you like to ask something more specific?`
    }
  }
  
  // If no keywords found, try broader context search
  const allWords = message.toLowerCase().split(' ').filter(w => w.length > 2)
  console.log('Trying broader search with all words:', allWords)
  
  const contextMatches = allLines.filter(line => {
    const lineLower = line.toLowerCase()
    return allWords.some(word => lineLower.includes(word))
  }).slice(0, 3)
  
  if (contextMatches.length > 0) {
    return isHindi
      ? `📋 आपके सवाल से related content:\n\n${contextMatches.join('\n\n')}\n\n🤔 यह जानकारी helpful है? और कुछ पूछना चाहेंगे?`
      : `📋 Content related to your question:\n\n${contextMatches.join('\n\n')}\n\n🤔 Is this information helpful? Would you like to ask something else?`
  }
  
  // Thank you responses
  if (lowerMessage.includes('thank') || lowerMessage.includes('thanks') || lowerMessage.includes('धन्यवाद') || lowerMessage.includes('शुक्रिया')) {
    return isHindi
      ? `🙏 आपका स्वागत है! मुझे आपकी मदद करके खुशी हुई। अगर आपके transcript के बारे में और कोई सवाल हो तो बेझिझक पूछें।`
      : `🙏 You're welcome! I'm happy to help. Feel free to ask if you have any more questions about the transcript.`
  }
  
  // If no specific content found, try intelligent analysis
  const contextLines = allLines.slice(0, 5)
  
  // Try to find any related content by checking transcript themes
  const transcriptThemes = []
  if (transcriptText.toLowerCase().includes('ios') || transcriptText.toLowerCase().includes('iphone') || transcriptText.toLowerCase().includes('apple')) {
    transcriptThemes.push('📱 iOS/iPhone updates')
  }
  if (transcriptText.toLowerCase().includes('update') || transcriptText.toLowerCase().includes('अपडेट')) {
    transcriptThemes.push('🔄 Software updates')
  }
  if (transcriptText.toLowerCase().includes('problem') || transcriptText.toLowerCase().includes('issue') || transcriptText.toLowerCase().includes('समस्या') || transcriptText.toLowerCase().includes('तकलीफ')) {
    transcriptThemes.push('⚠️ Technical issues')
  }
  
  return isHindi
    ? `🤖 मैं आपके सवाल "${message}" का analysis कर रहा हूं।\n\n📋 Video की मुख्य content:\n\n${contextLines.join('\n\n')}\n\n${transcriptThemes.length > 0 ? `🎯 Video के main topics: ${transcriptThemes.join(', ')}\n\n` : ''} 💡 आप कुछ इस तरह पूछ सकते हैं:\n• "मुख्य बातें बताओ"\n• "step by step समझाओ"\n• "points में बताओ"\n• "instructions दो"\n• "यह किस बारे में है?"`
    : `🤖 Analyzing your question "${message}" based on the transcript.\n\n📋 Main video content:\n\n${contextLines.join('\n\n')}\n\n${transcriptThemes.length > 0 ? `🎯 Main topics in video: ${transcriptThemes.join(', ')}\n\n` : ''} 💡 You might want to try asking:\n• "What are the main points?"\n• "Explain step by step"\n• "Give me instructions"\n• "List the key points"\n• "What is this about?"`
}

export async function POST(request: NextRequest) {
  try {
    const { message, transcript } = await request.json()

    console.log('Chat API called with:', { messageLength: message?.length, transcriptLength: transcript?.length })

    if (!message || !transcript) {
      return NextResponse.json({ error: 'Message and transcript are required' }, { status: 400 })
    }

    if (!Array.isArray(transcript) || transcript.length === 0) {
      return NextResponse.json({ error: 'Invalid transcript format' }, { status: 400 })
    }

    // Convert transcript to text
    const transcriptText = transcript.map((item: any) => {
      if (typeof item === 'string') return item
      const timestamp = item.start ? `[${Math.floor(item.start / 60)}:${(item.start % 60).toFixed(0).padStart(2, '0')}]` : ''
      return `${timestamp} ${item.text || item}`
    }).join('\n').slice(0, 8000) // Limit to 8000 chars

    console.log('Transcript text preview:', transcriptText.slice(0, 200))

    // Try Google AI API first with better error handling
    try {
      const { GoogleGenerativeAI } = require('@google/generative-ai')
      const API_KEY = process.env.GOOGLE_AI_API_KEY || 'AIzaSyBwWJlPfhvo9gb6R4nW2KHFS01N1tvYVdQ'
      
      if (API_KEY && API_KEY !== 'YOUR_API_KEY_HERE') {
        const genAI = new GoogleGenerativeAI(API_KEY)
        const isHindi = /[\u0900-\u097F]/.test(message) || /[\u0900-\u097F]/.test(transcriptText)
        
        const enhancedPrompt = `आप एक YouTube transcript analyzer हैं। User के question का जवाब ONLY इस transcript के content से दें।

${isHindi ? 'जवाब हिंदी में दें और transcript के specific parts को quote करें।' : 'Answer in English and quote specific parts from the transcript.'}

TRANSCRIPT CONTENT:
${transcriptText}

USER QUESTION: ${message}

Instructions:
1. Transcript में से relevant information ढूंढें
2. User के question का direct answer दें
3. Specific lines या quotes include करें
4. अगर exact answer नहीं मिला तो related content बताएं
5.If the user asks about a specific topic, search that topic within the transcript
and provide only that portion’s explanation with timestamps and quotes.

Answer:`

        const model = genAI.getGenerativeModel({ 
          model: 'gemini-1.5-pro',
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 800,
          }
        })

        console.log('Trying Google AI API with enhanced prompt...')
        
        const result = await model.generateContent(enhancedPrompt)
        const response = await result.response
        const text = response.text()

        if (text && text.trim().length > 0) {
          console.log('Google AI success!')
          return NextResponse.json({ response: text })
        }
      }
    } catch (apiError: any) {
      console.log('Google AI API failed, using enhanced fallback:', apiError?.message || 'Unknown API error')
    }

    // Fallback response
    console.log('Using fallback response system')
    const fallbackResponse = generateFallbackResponse(message, transcriptText)
    
    return NextResponse.json({ response: fallbackResponse })

  } catch (error: any) {
    console.error('Chat API Error:', error)
    
    return NextResponse.json(
      { error: `Chat service error: ${error.message}` },
      { status: 500 }
    )
  }
}