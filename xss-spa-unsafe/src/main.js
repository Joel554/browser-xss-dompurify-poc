import './styles.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="app-shell">
    <section class="hero">
      <h1>Browser SPA XSS PoC - Unsafe Version</h1>
      <p>This version intentionally renders untrusted values with <code>innerHTML</code>. It is designed to produce SAST findings and show how DOM XSS happens.</p>
      <span class="badge">INTENTIONALLY VULNERABLE</span>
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

function renderUnsafePreview() {
  const displayName = document.querySelector('#displayName').value;
  const noteTitle = document.querySelector('#noteTitle').value;
  const noteBody = document.querySelector('#noteBody').value;
  const actionUrl = document.querySelector('#actionUrl').value;

  // VULNERABLE: untrusted input is rendered as HTML.
  document.querySelector('#userBadge').innerHTML = `Signed in as: ${displayName}`;

  // VULNERABLE: title and body are concatenated into an HTML string.
  document.querySelector('#notePreview').innerHTML = `
    <article class="card">
      <h3>${noteTitle}</h3>
      <div>${noteBody}</div>
    </article>
  `;

  // VULNERABLE: untrusted URL is placed into href through HTML string interpolation.
  document.querySelector('#linkPreview').innerHTML = `
    <a href="${actionUrl}" target="_blank">Open customer record</a>
  `;
}

document.querySelector('#demoForm').addEventListener('submit', function (event) {
  event.preventDefault();
  renderUnsafePreview();
});

document.querySelector('#loadPayloads').addEventListener('click', function () {
  document.querySelector('#displayName').value = `<img src=x onerror=alert('XSS from name')>`;
  document.querySelector('#noteTitle').value = `<img src=x onerror=alert('XSS from title')>`;
  document.querySelector('#noteBody').value = `<p>Normal paragraph</p><svg onload=alert('XSS from note')></svg>`;
  document.querySelector('#actionUrl').value = `javascript:alert('XSS from URL')`;
  renderUnsafePreview();
});

renderUnsafePreview();
