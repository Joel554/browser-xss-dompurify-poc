# XSS Browser SPA PoC - Unsafe Version

This is an intentionally vulnerable browser-only SPA used to demonstrate DOM-based XSS findings in SAST tools such as Checkmarx.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL in your browser.

## What is intentionally vulnerable?

The app renders untrusted values using `innerHTML` and HTML string interpolation:

- display name -> `innerHTML`
- note title -> HTML string
- rich note body -> `innerHTML`
- action URL -> interpolated into `<a href="...">`

These patterns simulate a frontend application that takes data from forms, APIs, local storage, or query parameters and injects it into the DOM without contextual encoding or sanitization.

## Test payloads

Try these values:

```html
<img src=x onerror=alert('XSS from name')>
```

```html
<svg onload=alert('XSS from note')></svg>
```

```text
javascript:alert('XSS from URL')
```

## Purpose

This repo is meant to produce XSS findings and demonstrate the risky patterns clearly. Do not use these patterns in production code.
