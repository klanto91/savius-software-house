# Savius Software House — website

Static three-page site (Home, Services, Contact) for Savius Software House, custom trading software development.

Plain HTML, CSS and a little JavaScript. No build step, no dependencies, no backend.

## Files

```
index.html        Home
services.html     Services, platforms, process, FAQ
contact.html      Project form (opens the visitor's email app) + contact details
assets/
  styles.css      All styles
  main.js         Hero spec animation, process rail, contact form, copy button
  logo-*.svg      Savius 2026 logo (positive / negative)
  favicon.svg
  fonts/          Archivo variable font (self-hosted, SIL Open Font License)
```

## Put it on a domain

Upload every file and folder above, as they are, to the web root of the domain (via FTP, the hosting file manager, Netlify, Vercel, Cloudflare Pages or similar). All links are relative, so the site also works inside a subfolder.

## Before going live

- The contact form and every email link point to **dev@savius.com**. Create that mailbox, or replace the address in `index.html`, `services.html`, `contact.html` (search for `dev@savius.com`).
- The form does not send anything by itself: it opens the visitor's email app with the message ready. Nothing is stored on the site, so no cookie banner is needed for the form.
- Fonts are served from the site itself (no Google Fonts request).

## Preview

https://klanto91.github.io/savius-software-house/
