import { useState, useRef, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Sidebar from './components/Sidebar';
import MessageBubble from './components/MessageBubble';
import { sendMessage, loadHistory } from './hooks/useApi';
import './App.css';

const SUGGESTIONS = [
  'Explain quantum computing simply',
  'Write a Python web scraper',
  'Debug my JavaScript code',
  'Best practices for REST APIs',
];

function getOrCreateSession() {
  let sid = sessionStorage.getItem('neuralchat-session');
  if (!sid) {
    sid = uuidv4();
    sessionStorage.setItem('neuralchat-session', sid);
  }
  return sid;
}

export default function App() {
  const [sessionId, setSessionId] = useState(getOrCreateSession);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentModel, setCurrentModel] = useState('');
  const [sessions, setSessions] = useState([]);
  const [messageCount, setMessageCount] = useState(0);
  const [sessionStart] = useState(Date.now());

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  // Update model name everywhere
  useEffect(() => {
    if (!currentModel) return;
    const short = currentModel.split('/').slice(1).join('/').replace(':free', '') || currentModel;
    const el = document.getElementById('sidebarModel');
    if (el) el.textContent = short;
    const header = document.getElementById('headerModel');
    if (header) header.textContent = short.toUpperCase() + ' — Free Tier';
  }, [currentModel]);

  const handleNewChat = useCallback(() => {
    const sid = uuidv4();
    sessionStorage.setItem('neuralchat-session', sid);
    setSessionId(sid);
    setMessages([]);
    setInput('');
    setCurrentModel('');
    setMessageCount(0);
  }, []);

  const handleSelectSession = useCallback(async (sid) => {
    setSessionId(sid);
    sessionStorage.setItem('neuralchat-session', sid);
    try {
      const { messages: hist } = await loadHistory(sid);
      setMessages(hist || []);
      setMessageCount((hist || []).length);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleSend = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg || isLoading) return;

    const userMsg = { role: 'user', content: msg };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const data = await sendMessage(sessionId, newMessages);
      const aiMsg = { role: 'assistant', content: data.content, model: data.model };
      setMessages(prev => [...prev, aiMsg]);
      setCurrentModel(data.model || '');
      setMessageCount(prev => prev + 2);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Error: ${err.response?.data?.error || err.message}`,
        model: '',
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, messages, isLoading, sessionId]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const shortModel = currentModel
    ? currentModel.split('/').slice(1).join('/').replace(':free', '') || currentModel
    : 'OpenRouter';

  return (
    <div className="app">
      <Sidebar
        sessionId={sessionId}
        sessions={sessions}
        setSessions={setSessions}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        messageCount={messageCount}
        sessionStart={sessionStart}
      />

      <main className="main">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <div className="status-dot"></div>
            <span className="header-title" id="headerModel">
              {currentModel ? shortModel.toUpperCase() + ' — Free Tier' : 'OpenRouter — Free Tier'}
            </span>
          </div>
          <div className="header-right">
            <button className="icon-btn" onClick={handleNewChat} title="Clear chat">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="messages">
          {messages.length === 0 && (
            <div className="welcome">
              <div className="welcome-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#00FFA3" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M2 17L12 22L22 17" stroke="#00FFA3" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M2 12L12 17L22 12" stroke="#00FFA3" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 className="welcome-title">NeuralChat</h2>
              <p className="welcome-sub">OpenRouter Free · Best Available Model · Always On</p>
              <div className="suggestions">
                {SUGGESTIONS.map(s => (
                  <button key={s} className="suggestion" onClick={() => handleSend(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble key={i} role={msg.role} content={msg.content} model={msg.model} />
          ))}

          {isLoading && (
            <div className="message ai">
              <div className="msg-label"><span>THINKING...</span></div>
              <div className="msg-bubble">
                <div className="loading-dots">
                  <span/><span/><span/>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="input-area">
          <div className="input-box">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Ask anything... (Enter to send, Shift+Enter for new line)"
              value={input}
              rows={1}
              onChange={e => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px';
              }}
              onKeyDown={handleKeyDown}
            />
            <button className="send-btn" disabled={isLoading || !input.trim()} onClick={() => handleSend()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
          <p className="input-hint">
            OpenRouter · Free tier · {input.length} chars
            {currentModel && <> · <span style={{color: 'var(--accent)'}}>Last: {shortModel}</span></>}
          </p>
        </div>
      </main>
    </div>
  );
}
