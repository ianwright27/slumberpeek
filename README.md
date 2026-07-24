# 🌙 SlumberPeek
![SlumberPeek](public/screenshot.png)
> **Peek into your dreams.**

SlumberPeek is an AI-powered dream visualization platform that transforms your dream descriptions into stunning AI-generated imagery. Whether you type your dream or narrate it through your microphone, SlumberPeek analyzes the narrative using an intelligent AI workflow before generating a visual interpretation of what you experienced while sleeping.

---

## ✨ Features

- 🌙 Dream visualization from natural language
- 🎙️ Voice-to-text dream recording
- 🧠 AI Agent-powered dream interpretation
- 🎨 AI-generated featured image for every dream
- 📖 Dream history (planned)
- 🔍 Semantic search across dreams (planned)
- 🏷️ Automatic dream tagging and categorization
- 😊 Emotion detection
- 👥 Character & object extraction
- 🌍 Environment and setting identification
- 💾 Save and revisit previous dreams

---

## 🏗️ Architecture

```text
User
 │
 ├── Text Input
 └── Voice Input
        │
        ▼
 Speech-to-Text
        │
        ▼
     n8n Workflow
        │
        ▼
     AI Agent
        │
 ┌──────────────┬──────────────┐
 │ Dream        │ Image Prompt │
 │ Analysis     │ Generation   │
 └──────────────┴──────────────┘
        │
        ▼
 Image Generation Model
        │
        ▼
 Dream Visualization
        │
        ▼
     Frontend
```

---

## 🤖 AI Workflow

The application uses an **n8n automation workflow** as its orchestration engine.

The workflow is responsible for:

- Receiving dream descriptions
- Processing speech-to-text input
- Cleaning and structuring the dream narrative
- Running AI reasoning
- Extracting:
  - emotions
  - important symbols
  - people
  - places
  - objects
  - dream themes
- Generating an optimized image prompt
- Sending the prompt to an image generation model
- Returning both the structured analysis and generated artwork to the frontend

Depending on availability, the AI Agent can leverage models from providers such as:

- Google Gemini
- Hugging Face
- OpenAI
- Ollama (local models)
- Other compatible LLM providers

---

## 🖼️ Dream Generation Pipeline

```text
Dream
      ↓
Text / Voice
      ↓
Speech Recognition
      ↓
AI Agent
      ↓
Dream Analysis
      ↓
Prompt Engineering
      ↓
Image Generation
      ↓
Featured Dream Image
```

---

## 🛠️ Tech Stack

### Frontend

- TanStack Start
- React
- TypeScript
- Tailwind CSS

### Backend

- n8n
- AI Agent Workflow
- REST API / Webhooks

### AI

- Google Gemini
- Hugging Face Models
- OpenAI Models
- Ollama (optional local models)

### Image Generation

Compatible with any image generation provider, including:

- FLUX
- Stable Diffusion XL
- DALL·E
- Other API-compatible image models

<!-- ---

## 🚀 Future Roadmap

- Dream journal
- Timeline view
- Weekly dream insights
- Dream pattern recognition
- Lucid dream tracking
- Sleep quality integration
- Dream sharing
- Community gallery
- AI dream companion
- Export dreams as PDF
- Mobile application
- Dream analytics dashboard -->

---

## 📦 Getting Started

Install dependencies:

```bash
bun install
```

Run the development server:

```bash
bun run dev
```

---

## 💡 Vision

Dreams are often forgotten within minutes of waking.

SlumberPeek aims to preserve those fleeting moments by combining conversational AI, intelligent workflow automation, and generative image models into an experience that lets users revisit and visualize their subconscious in a way that feels tangible, memorable, and inspiring.

---

## 📄 License

MIT