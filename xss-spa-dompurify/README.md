# XSS Browser SPA PoC - DOMPurify Version

This is the remediated version of the same browser-only SPA.

It demonstrates three safer rendering strategies:

1. Use `textContent` for plain text.
2. Use `DOMPurify.sanitize()` only where rich HTML is intentionally allowed.
3. Validate URLs before assigning them to links.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL in your browser.

## What changed compared to the unsafe version?

### Plain text

Unsafe:

```js
element.innerHTML = userInput;
```

Safe:

```js
element.textContent = userInput;
```

### Rich HTML

Unsafe:

```js
body.innerHTML = noteBody;
```

Safe:

```js
body.innerHTML = DOMPurify.sanitize(noteBody, sanitizerConfig);
```

### URL rendering

Unsafe:

```js
linkPreview.innerHTML = `<a href="${actionUrl}">Open</a>`;
```

Safe:

```js
const parsed = new URL(actionUrl, window.location.origin);
if (['http:', 'https:'].includes(parsed.protocol)) {
  anchor.href = parsed.href;
}
```

## SAST note

Some SAST tools recognize `DOMPurify.sanitize()` directly. If your sanitizer call is hidden behind many wrapper functions, a scanner may still raise a finding. Keep sanitizer usage clear and centralized.
