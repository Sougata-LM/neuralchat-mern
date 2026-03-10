const express = require('express');
const fetch = require('node-fetch');
const Chat = require('../models/Chat');
const router = express.Router();

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// POST /api/chat — send message, get AI response, save to DB
router.post('/', async (req, res) => {
  const { sessionId, messages } = req.body;

  if (!sessionId || !messages?.length) {
    return res.status(400).json({ error: 'sessionId and messages are required' });
  }

  try {
    // Call OpenRouter API
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.CLIENT_URL || 'http://localhost:3000',
        'X-Title': 'NeuralChat',
      },
      body: JSON.stringify({
        model: 'openrouter/auto',
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: err.error?.message || 'OpenRouter error' });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'No response received.';
    const modelUsed = data.model || 'openrouter/auto';

    // Save to MongoDB
    let chat = await Chat.findOne({ sessionId });
    if (!chat) {
      chat = new Chat({ sessionId, messages: [] });
    }

    // Add all new user messages that aren't saved yet
    const savedCount = chat.messages.filter(m => m.role === 'user').length;
    const newUserMessages = messages.filter(m => m.role === 'user').slice(savedCount);
    newUserMessages.forEach(m => chat.messages.push({ role: 'user', content: m.content }));

    // Add assistant response
    chat.messages.push({ role: 'assistant', content, model: modelUsed });
    await chat.save();

    res.json({ content, model: modelUsed, sessionId });

  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/chat/:sessionId — load chat history
router.get('/:sessionId', async (req, res) => {
  try {
    const chat = await Chat.findOne({ sessionId: req.params.sessionId });
    if (!chat) return res.json({ messages: [] });
    res.json({ messages: chat.messages, title: chat.title });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/chat — list all sessions
router.get('/', async (req, res) => {
  try {
    const chats = await Chat.find({}, 'sessionId title updatedAt')
      .sort({ updatedAt: -1 })
      .limit(20);
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/chat/:sessionId — delete a chat
router.delete('/:sessionId', async (req, res) => {
  try {
    await Chat.deleteOne({ sessionId: req.params.sessionId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
