import { useEffect } from 'react';
import { listSessions, deleteSession } from '../hooks/useApi';

export default function Sidebar({ sessionId, sessions, setSessions, onNewChat, onSelectSession, messageCount, sessionStart }) {
  useEffect(() => {
    listSessions().then(setSessions).catch(() => {});
  }, [messageCount]);

  const mins = Math.floor((Date.now() - sessionStart) / 60000);

  const handleDelete = async (e, sid) => {
    e.stopPropagation();
    await deleteSession(sid);
    setSessions(prev => prev.filter(s => s.sessionId !== sid));
    if (sid === sessionId) onNewChat();
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="logo">
          <div className="logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#00FFA3" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="#00FFA3" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="#00FFA3" strokeWidth="2" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="logo-text">NeuralChat</span>
        </div>
        <button className="new-chat-btn" onClick={onNewChat}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Chat
        </button>
      </div>

      <div className="sidebar-section-label">Model</div>
      <div className="model-badge">
        <span className="model-dot"></span>
        <span className="model-name" id="sidebarModel">OpenRouter Free</span>
        <span className="model-free">FREE</span>
      </div>

      <div className="sidebar-section-label">History</div>
      <div className="session-list">
        {sessions.length === 0 && <p className="no-sessions">No chats yet</p>}
        {sessions.map(s => (
          <div
            key={s.sessionId}
            className={`session-item ${s.sessionId === sessionId ? 'active' : ''}`}
            onClick={() => onSelectSession(s.sessionId)}
          >
            <span className="session-title">{s.title}</span>
            <button className="delete-session" onClick={(e) => handleDelete(e, s.sessionId)} title="Delete">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ))}
      </div>

      <div className="sidebar-section-label" style={{marginTop: 'auto'}}>Stats</div>
      <div className="stats-box">
        <div className="stat"><span className="stat-label">Messages</span><span className="stat-val">{messageCount}</span></div>
        <div className="stat"><span className="stat-label">Session</span><span className="stat-val">{mins}m</span></div>
      </div>
    </aside>
  );
}
