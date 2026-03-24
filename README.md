# 🌸 Maatrika — Deployment Guide

All AI chatbots (Dr. Pooja, Shilpi, Pregnancy Assistant) work for **every user** with zero setup on their end.  
Your Anthropic API key lives only on your server — users never see it, never need one.

---

## How it works

```
User's browser  →  POST /api/chat  →  Your server  →  Anthropic API
                   (no key needed)    (key is here)
```

The React app calls `/api/chat` — a simple proxy endpoint you deploy alongside it.  
You add your `ANTHROPIC_API_KEY` as a secret environment variable once, and it works for everyone forever.

---

## Option A — Netlify (recommended, free tier works)

### 1. Get your Anthropic API key
- Go to https://console.anthropic.com → sign up / log in
- Click **API Keys** → **Create Key** → copy it

### 2. Set up the project
```bash
# Put maatrika-app.jsx inside src/
cp maatrika-app.jsx src/

npm install
npm run build        # creates dist/
```

### 3. Deploy to Netlify
**Option 1 — Netlify CLI:**
```bash
npm install -g netlify-cli
netlify login
netlify init         # follow prompts, set build command: npm run build, publish dir: dist
netlify env:set ANTHROPIC_API_KEY sk-ant-api03-YOUR_KEY_HERE
netlify deploy --prod
```

**Option 2 — Netlify Dashboard (drag & drop):**
1. Go to https://app.netlify.com → **Add new site** → **Import from Git**  
   (or drag your `dist/` folder to deploy without Git)
2. Set **Build command:** `npm run build`  
   Set **Publish directory:** `dist`
3. Go to **Site Settings → Environment Variables → Add variable**  
   Name: `ANTHROPIC_API_KEY` · Value: your key
4. Trigger a redeploy — done!

The `netlify.toml` in this repo automatically routes `/api/chat` to `netlify/functions/chat.js`.

---

## Option B — Vercel (free tier works)

### 1. Set up the project
```bash
cp maatrika-app.jsx src/
npm install
```

### 2. Move the API file to the right place
```bash
mkdir -p api
cp vercel-api/chat.js api/chat.js
```

### 3. Deploy
```bash
npm install -g vercel
vercel login
vercel                          # follow prompts
vercel env add ANTHROPIC_API_KEY   # paste your key when prompted
vercel --prod
```

Or connect your GitHub repo on https://vercel.com and add the env var in  
**Project → Settings → Environment Variables**.

---

## Option C — Node/Express on any VPS (Railway, Render, DigitalOcean, etc.)

```bash
cp maatrika-app.jsx src/
npm install
npm run build

# Create .env from the template
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY=sk-ant-...

# Start the server (serves React app + proxy on the same port)
npm run server      # → http://localhost:3000
```

For Railway / Render, set `ANTHROPIC_API_KEY` in their environment variables dashboard  
and set start command to `node server.js`.

---

## Option D — Local development

```bash
cp maatrika-app.jsx src/
npm install

# Terminal 1 — Express proxy
cp .env.example .env && nano .env   # add your key
node server.js                       # runs on :3000

# Terminal 2 — Vite dev server (proxies /api/* to :3000)
npm run dev                          # runs on :5173
```

Open http://localhost:5173 — all chatbots work instantly.

---

## window.storage polyfill

Outside Claude.ai, `window.storage` doesn't exist natively.  
`src/main.jsx` automatically patches it with `localStorage` so user accounts,  
appointments, chat history, and sessions all persist in the browser exactly as before.

---

## Cost estimate

Maatrika uses `claude-sonnet-4-20250514`.  
At current pricing (~$3 / 1M input tokens, ~$15 / 1M output tokens):

| Usage | Est. monthly cost |
|---|---|
| 100 users, 20 messages/day each | ~$9–18 |
| 500 users, 20 messages/day each | ~$45–90 |
| 1,000 users, 20 messages/day each | ~$90–180 |

Anthropic free tier gives $5 credit to start.  
You can add rate limiting in `netlify/functions/chat.js` if needed.

---

## Security notes

- Never commit `.env` to git (it's in `.gitignore`)
- The proxy never logs or stores message content
- To restrict to your domain only, change the CORS header in the function:
  ```js
  "Access-Control-Allow-Origin": "https://yourapp.netlify.app"
  ```

---

## File structure

```
maatrika/
├── src/
│   ├── main.jsx              ← React entry point + window.storage polyfill
│   └── maatrika-app.jsx      ← Your entire app
├── netlify/
│   └── functions/
│       └── chat.js           ← Netlify serverless proxy
├── vercel-api/
│   └── chat.js               ← Vercel serverless proxy (move to /api/chat.js)
├── server.js                 ← Express proxy for Node/VPS
├── vite.config.js
├── package.json
├── netlify.toml              ← Netlify routing config
├── vercel.json               ← Vercel routing config
├── index.html
├── .env.example
└── .gitignore
```
