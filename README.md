🚀 MatchPulse AI — CV & Job Match Analyzer

A fast, privacy-first web application that analyzes any CV against a target job description in seconds—calculating an instant match score, identifying missing keywords, rewriting high-impact resume bullet points, and generating tailored interview questions.
🔗 Live Demo: matchpulse-ai-rose.vercel.app

✨ Key Features

• 📄 In-Browser PDF CV Parser: Upload a .pdf resume directly in the browser using pdfjs-dist with zero server file storage.
• 🔍 Dynamic Role Discovery: Search across industries (Marketing, Data, Banking, Sales, Operations, Tech) or paste any custom job description.
• 📊 Instant Match Score (0–100%): Visual match gauge comparing your experience against target job requirements.
• 🎯 Skill Gap Detection: Highlights Matched Skills vs. Missing Keywords to optimize ATS compatibility.
• ✍️ AI Resume Bullet Rewriter: Generates tailored, metric-ready bullet points with 1-click copy.
• 🎤 Role-Specific Interview Prep: Produces likely interview questions with strategic answering tips.

🛠️ Tech Stack

• Frontend: React, TypeScript, Tailwind CSS, Lucide Icons, Vite
• PDF Extraction: pdfjs-dist (client-side)
• Backend / Proxy: Vercel Serverless Functions (/api/groq)
• AI Engine: Groq Cloud API (openai/gpt-oss-120b)

💻 Run Locally

bash
# 1. Clone the repository
git clone https://github.com/dzirikarim-spec/matchpulse-ai.git
cd matchpulse-ai

# 2. Install dependencies
npm install

# 3. Add your Groq API key
echo "VITE_GROQ_API_KEY=your_groq_api_key_here" > .env

# 4. Start the dev server
npm run dev
Use code with caution.

🤝 Contributing & Support

If you find MatchPulse AI useful for your job search or open-source learning, please consider giving this repository a ⭐ Star on GitHub!
