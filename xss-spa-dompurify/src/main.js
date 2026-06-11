import DOMPurify from 'dompurify';
import './styles.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="app-shell">
    <section class="hero">
      <h1>Browser SPA XSS PoC - DOMPurify Version</h1>
      <p>This version uses safe DOM APIs for text, URL validation for links, and DOMPurify only where rich HTML is intentionally allowed.</p>
      <span class="badge" style="background:#e6f7ed;color:#116b35;">REMEDIATED WITH DOMPURIFY</span>
    </section>

    <section class="grid">
      <form class="panel" id="demoForm">
        <h2>Customer Note Composer</h2>
        <label for="displayName">Display name</label>
        <input id="displayName" value="Joel" />

        <label for="noteTitle">Note title</label>
        <input id="noteTitle" value="Follow-up required" />

        <label for="noteBody">Rich note body</label>
        <textarea id="noteBody"><b>Hello team</b>, please review the lead details.</textarea>

        <label for="actionUrl">Action URL</label>
        <input id="actionUrl" value="https://example.com/client/1001" />

        <button type="submit">Render Preview</button>
        <button type="button" class="secondary" id="loadPayloads">Load XSS Payloads</button>
      </form>

      <section class="panel">
        <h2>Rendered Preview</h2>
        <div class="preview-title">User badge</div>
        <div id="userBadge" class="preview-area"></div>

        <div class="preview-title">Note card</div>
        <div id="notePreview" class="preview-area"></div>

        <div class="preview-title">Action link</div>
        <div id="linkPreview" class="preview-area"></div>

        <div class="payloads">
          <strong>Try these payloads:</strong><br />
          <code>&lt;img src=x onerror=alert('XSS from name')&gt;</code><br />
          <code>&lt;svg onload=alert('XSS from note')&gt;&lt;/svg&gt;</code><br />
          <code>javascript:alert('XSS from URL')</code>
        </div>
      </section>
    </section>
  </main>
`;

const sanitizerConfig = {
  USE_PROFILES: { html: true },
  ALLOWED_TAGS: [
    'p', 'br', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li',
    'a', 'blockquote', 'code', 'pre', 'span'
  ],
  ALLOWED_ATTR: ['href', 'title', 'target', 'rel', 'class'],
  ALLOW_DATA_ATTR: false
};

function sanitizeHtml(dirtyHtml) {
  return DOMPurify.sanitize(dirtyHtml, sanitizerConfig);
}

function safeExternalUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    const allowedProtocols = ['http:', 'https:'];

    if (!allowedProtocols.includes(parsed.protocol)) {
      return null;
    }

    return parsed.href;
  } catch (error) {
    return null;
  }
}

function renderSafePreview() {
  const displayName = document.querySelector('#displayName').value;
  const noteTitle = document.querySelector('#noteTitle').value;
  const noteBody = document.querySelector('#noteBody').value;
  const actionUrl = document.querySelector('#actionUrl').value;

  const userBadge = document.querySelector('#userBadge');
  userBadge.textContent = `Signed in as: ${displayName}`;

  const notePreview = document.querySelector('#notePreview');
  notePreview.replaceChildren();

  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h3');
  title.textContent = noteTitle;

  const body = document.createElement('div');
  // Rich HTML is intentionally allowed here, so sanitize before using innerHTML.
  body.innerHTML = sanitizeHtml(noteBody);

  card.append(title, body);
  notePreview.appendChild(card);

  const linkPreview = document.querySelector('#linkPreview');
  linkPreview.replaceChildren();

  const safeUrl = safeExternalUrl(actionUrl);
  if (safeUrl) {
    const anchor = document.createElement('a');
    anchor.href = safeUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = 'Open customer record';
    linkPreview.appendChild(anchor);
  } else {
    const warning = document.createElement('span');
    warning.textContent = 'Blocked unsafe or invalid URL.';
    linkPreview.appendChild(warning);
  }
}

document.querySelector('#demoForm').addEventListener('submit', function (event) {
  event.preventDefault();
  renderSafePreview();
});

document.querySelector('#loadPayloads').addEventListener('click', function () {
  document.querySelector('#displayName').value = `<img src=x onerror=alert('XSS from name')>`;
  document.querySelector('#noteTitle').value = `<img src=x onerror=alert('XSS from title')>`;
  document.querySelector('#noteBody').value = `<p>Normal paragraph</p><svg onload=alert('XSS from note')></svg>`;
  document.querySelector('#actionUrl').value = `javascript:alert('XSS from URL')`;
  renderSafePreview();
});

renderSafePreview();
