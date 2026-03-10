# 🤖 NeuralChat

> Full-stack AI chatbot with persistent chat history — powered by OpenRouter's free model router.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![OpenRouter](https://img.shields.io/badge/OpenRouter-Free-00FFA3?style=flat-square)

---

## ✨ Features

- 🔀 **Auto model routing** — OpenRouter picks the best free LLM per request
- 💾 **Persistent chat history** — sessions saved to MongoDB Atlas
- 🧠 **Multi-turn memory** — full conversation context sent every request
- 💻 **Syntax highlighted code** — 30+ languages with one-click copy
- 📝 **Markdown rendering** — headers, lists, bold, italic, code blocks
- 🔍 **Live model attribution** — see which AI answered each message
- 🔑 **Secure** — API key lives on the backend, never exposed to client

---

## 🚀 Quick Start

**1. Clone**
```bash
git clone https://github.com/Sougata-LM/neuralchat.git
cd neuralchat
```

**2. Backend setup**
```bash
cd server
npm install
cp .env.example .env
# Fill in .env with your keys
npm run dev
```

**3. Frontend setup**
```bash
cd client
npm install
npm start
```

---

## 🔑 Environment Variables

Create `server/.env`:
```
OPENROUTER_API_KEY=your-openrouter-key
MONGO_URI=your-mongodb-atlas-uri
CLIENT_URL=http://localhost:3000
PORT=5000
```

---

## 📁 Project Structure

```
neuralchat/
├── server/
│   ├── index.js          # Express app
│   ├── models/Chat.js    # MongoDB schema
│   ├── routes/chat.js    # API routes
│   └── .env.example
└── client/
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── Sidebar.jsx
        │   └── MessageBubble.jsx
        └── hooks/
            ├── useApi.js
            └── markdown.js
```

---

## 🌐 Deployment

- **Backend** → Render (set env vars in dashboard)
- **Frontend** → Vercel (set `REACT_APP_API_URL` to your Render URL)

---

Made by [Sougata](https://github.com/Sougata-LM)
