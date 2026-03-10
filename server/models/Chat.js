const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  model: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  title: { type: String, default: 'New Chat' },
  messages: [messageSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

chatSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  // Auto title from first user message
  if (this.messages.length > 0 && this.title === 'New Chat') {
    const firstUser = this.messages.find(m => m.role === 'user');
    if (firstUser) {
      this.title = firstUser.content.slice(0, 40) + (firstUser.content.length > 40 ? '...' : '');
    }
  }
  next();
});

module.exports = mongoose.model('Chat', chatSchema);
