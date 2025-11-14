# 🎥 YT.AI - YouTube Transcript Analyzer

AI-powered YouTube transcript analyzer with intelligent Q&A capabilities using Google Gemini.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- 🤖 **AI-Powered Analysis** - Google Gemini 1.5 Pro integration for intelligent transcript analysis
- 🔐 **Secure Authentication** - Advanced password validation with strength indicator
- 📊 **Usage Limits** - 10 free daily analyses with upgrade options
- 🗑️ **Transcript Management** - Save and delete transcript collections
- 💬 **Smart Chat** - Point-by-point & step-by-step answers in Hindi & English
- 🌐 **Bilingual Support** - Full Hindi and English language support
- 📱 **Responsive Design** - Modern, mobile-friendly UI with Tailwind CSS
- 🎯 **Real-time Validation** - Live password strength meter and validation feedback

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- pnpm (recommended) or npm/yarn
- Google AI API Key

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/kavy-borad/YT.AI.git
cd YT.AI
```

2. **Install dependencies:**
```bash
pnpm install
# or
npm install
```

3. **Set up environment variables:**

Create a `.env` file in the root directory:
```env
GOOGLE_AI_API_KEY=your_google_ai_api_key_here
```

Get your API key from: https://makersuite.google.com/app/apikey

4. **Run the development server:**
```bash
pnpm dev
# or
npm run dev
```

5. **Open your browser:**
```
http://localhost:3000
```

## 🛠️ Tech Stack

- **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/)
- **AI Model:** [Google Gemini 1.5 Pro](https://deepmind.google/technologies/gemini/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Package Manager:** pnpm

## 📦 Project Structure

```
YT.AI/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── chat/         # AI chat endpoints
│   │   └── transcript/   # Transcript processing
│   ├── dashboard/        # User dashboard
│   ├── login/           # Login page
│   └── register/        # Registration page
├── components/           # React components
│   ├── ui/              # shadcn/ui components
│   └── ...              # Custom components
├── lib/                 # Utility functions
│   ├── password-validator.ts  # Password validation
│   └── utils.ts         # Helper utilities
├── public/              # Static assets 
└── ...
```

## 🔑 Key Features

### 🔐 Password Validation
- Minimum 8 characters
- Uppercase & lowercase letters required
- Numbers & special characters required
- Real-time strength indicator (Weak/Medium/Strong)
- Color-coded feedback (Red/Yellow/Green)
- Show/hide password toggle

### 🤖 AI Chat Capabilities
- **Point-by-Point Explanations** - Detailed numbered points
- **Step-by-Step Instructions** - Sequential guides
- **Smart Fallback** - Context-aware responses
- **Bilingual Answers** - Hindi & English support
- **Topic Detection** - Automatic theme identification

### 📊 Usage Plans

| Plan | Daily Limit | Features |
|------|------------|----------|
| **Free** | 10 analyses | Basic AI chat, Transcript analysis |
| **Pro** | 100 analyses | Priority support, Advanced features |
| **Enterprise** | Unlimited | Custom solutions, API access |

### 💬 Chat Examples

**Hindi:**
- "मुख्य बिंदु बताओ"
- "step by step समझाओ"
- "points में बताओ"
- "instructions दो"

**English:**
- "Explain in points"
- "Give step by step guide"
- "List the main points"
- "Show instructions"

## 🎯 Usage

1. **Register/Login** - Create an account or sign in
2. **Paste YouTube URL** - Enter any YouTube video URL
3. **Get Transcript** - AI automatically extracts transcript
4. **Ask Questions** - Chat with AI about video content
5. **Save/Delete** - Manage your transcript collections

## 🔒 Security Features

- ✅ Environment variables protected (.gitignore)
- ✅ Secure password hashing
- ✅ Input validation & sanitization
- ✅ API key protection
- ✅ Session management
- ✅ XSS & CSRF protection

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Or connect your GitHub repository to [Vercel](https://vercel.com/) for automatic deployments.

### Environment Variables on Vercel

Add these in your Vercel project settings:
```
GOOGLE_AI_API_KEY=your_api_key
```

## 📝 Scripts

```bash
# Development
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint

# Type check
pnpm type-check
```

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Kavy Patel**
- GitHub: [@kavy-borad](https://github.com/kavy-borad)

  
## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Google Gemini](https://deepmind.google/technologies/gemini/) - AI model
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework

## 📞 Support

If you have any questions or need help, please open an issue on GitHub.

---

⭐ **Star this repo if you find it helpful!**
