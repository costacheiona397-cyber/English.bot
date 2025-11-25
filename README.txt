English Tutor — AI Chat (PWA)
===============================

What's inside:
- index.html — main page (chat UI)
- style.css — styles
- app.js — front-end logic (optional OpenAI integration)
- manifest.json — PWA manifest
- service-worker.js — simple cache for offline use

How to use:
1. Unzip the files and open index.html in a modern browser (Chrome, Edge, Firefox).
2. To enable the full AI assistant, paste your OpenAI API key into the Settings panel (the app will send requests directly from your browser to the OpenAI API).
   - This PWA does NOT store your key on any server; it is used locally by your browser only.
   - If you don't paste a key, a lightweight offline assistant will give simple tips.
3. Install the app as a PWA via the browser (if supported) or use it as a regular website.

Security & Notes:
- This sample uses the OpenAI REST endpoint from the browser. Some browsers or network environments may block cross-origin requests — if so, run it from a local server (e.g., `npx http-server` or `python -m http.server 8000`) to avoid CORS issues.
- For production use you should route requests through your own server to keep the API key secret.

Enjoy! If you want, I can:
- Add server code so you don't expose your API key
- Improve UI/UX or change styles (turquoise accents, different fonts)
- Include example prompts or lesson plans
