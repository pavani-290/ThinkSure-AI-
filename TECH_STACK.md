# ThinkSure AI - Tech Stack

This document outlines the modern technology stack used to build the ThinkSure AI platform.

## 🎨 Frontend
- **Framework**: [React 18+](https://react.dev/) - For building a dynamic and responsive user interface.
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Ensuring type safety and robust code quality.
- **Build Tool**: [Vite](https://vitejs.dev/) - Fast development server and optimized production builds.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework for modern, high-performance styling.
- **Animations**: [Motion (Framer Motion)](https://motion.dev/) - For smooth transitions and interactive UI elements.
- **Icons**: [Lucide React](https://lucide.dev/) - Consistent and clean SVG icon set.

## 🧠 Artificial Intelligence
- **Model**: [Google Gemini 3 Flash/Pro](https://ai.google.dev/) - Powering the multi-agent analysis and multimodal chatbot.
- **SDK**: `@google/genai` - Official SDK for seamless integration with Google's generative models.
- **Capabilities**:
  - Multimodal (Text + Image) processing.
  - Natural Language Processing (NLP) for sentiment analysis.
  - Computer Vision for visual forensics.

## 🧱 Backend & Infrastructure
- **Platform**: [Firebase](https://firebase.google.com/) - Serverless infrastructure.
- **Database**: [Cloud Firestore](https://firebase.google.com/docs/firestore) - Real-time NoSQL database for storing analysis history and price alerts.
- **Authentication**: [Firebase Auth](https://firebase.google.com/docs/auth) - Secure Google Login integration.
- **Hosting**: [Google Cloud Run](https://cloud.google.com/run) - Containerized deployment for high scalability.

## 🔊 Specialized APIs
- **Voice**: [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) - Enabling real-time speech-to-text for the chatbot.
- **Storage**: [FileReader API](https://developer.mozilla.org/en-US/docs/Web/API/FileReader) - Handling client-side image processing for AI analysis.

## 📊 Data Visualization
- **Charts**: [Recharts](https://recharts.org/) - For rendering interactive price history graphs.
- **Gauges**: Custom SVG-based components for trust score visualization.

---
*Last Updated: March 2026*
