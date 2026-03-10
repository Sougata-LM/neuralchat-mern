export function renderMarkdown(text) {
  // Extract <think> blocks
  let thinking = '';
  text = text.replace(/<think>([\s\S]*?)<\/think>/gi, (_, t) => {
    thinking = t.trim();
    return '';
  });

  let html = '';

  if (thinking) {
    html += `<div class="thinking-block">
      <div class="thinking-label">🧠 Reasoning</div>
      ${escapeHtml(thinking).replace(/\n/g, '<br>')}
    </div>`;
  }

  // Code blocks
  text = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const id = 'code-' + Math.random().toString(36).slice(2, 8);
    const displayLang = lang || 'plaintext';
    return `<div class="code-block">
      <div class="code-header">
        <span class="code-lang">${displayLang}</span>
        <button class="copy-btn" data-code-id="${id}">Copy</button>
      </div>
      <pre><code id="${id}" class="language-${displayLang}">${escapeHtml(code.trim())}</code></pre>
    </div>`;
  });

  // Inline code
  text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Italic
  text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Headers
  text = text.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  text = text.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  text = text.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Unordered lists
  text = text.replace(/((?:^\s*[-*] .+\n?)+)/gm, (match) => {
    const items = match.trim().replace(/^\s*[-*] (.+)$/gm, '<li>$1</li>');
    return `<ul>${items}</ul>`;
  });

  // Numbered lists
  text = text.replace(/((?:^\d+\. .+\n?)+)/gm, (match) => {
    const items = match.trim().replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
    return `<ol>${items}</ol>`;
  });

  // Paragraphs
  text = text.split('\n\n').map(para => {
    para = para.trim();
    if (!para) return '';
    if (para.startsWith('<')) return para;
    return `<p>${para.replace(/\n/g, '<br>')}</p>`;
  }).join('');

  return html + text;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
