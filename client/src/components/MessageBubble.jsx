import { useEffect, useRef } from 'react';
import { renderMarkdown } from '../hooks/markdown';

export default function MessageBubble({ role, content, model }) {
  const bubbleRef = useRef(null);

  const shortModel = model
    ? model.split('/').slice(1).join('/').replace(':free', '') || model
    : '';

  useEffect(() => {
    if (role === 'assistant' && bubbleRef.current && window.hljs) {
      bubbleRef.current.querySelectorAll('pre code').forEach(block => {
        window.hljs.highlightElement(block);
      });

      // Copy button logic
      bubbleRef.current.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-code-id');
          const code = document.getElementById(id)?.textContent || '';
          navigator.clipboard.writeText(code).then(() => {
            btn.textContent = 'Copied!';
            btn.classList.add('copied');
            setTimeout(() => {
              btn.textContent = 'Copy';
              btn.classList.remove('copied');
            }, 2000);
          });
        });
      });
    }
  }, [content, role]);

  return (
    <div className={`message ${role === 'user' ? 'user' : 'ai'}`}>
      <div className="msg-label">
        {role === 'user' ? (
          <span>YOU</span>
        ) : (
          <>
            <span className="label-model">{shortModel.toUpperCase() || 'AI'}</span>
            <span className="label-free-tag">FREE</span>
          </>
        )}
      </div>
      <div
        className="msg-bubble"
        ref={bubbleRef}
        {...(role === 'assistant'
          ? { dangerouslySetInnerHTML: { __html: renderMarkdown(content) } }
          : {})}
      >
        {role === 'user' ? content : null}
      </div>
    </div>
  );
}
