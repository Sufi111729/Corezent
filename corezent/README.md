# Corezent Corporate Website (Vite + Tailwind CDN)

## Local Setup

```bash
cd corezent
npm install
npm run dev
```

## Notes
- Tailwind is loaded via CDN in `index.html`.
- Sections are HTML partials in `src/partials` and are loaded by `src/main.js`.
- `main.js` initializes navigation, scrollspy, FAQ accordion, counters, testimonials carousel, and form validation.
