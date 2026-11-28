# GMeta AI — Free Cloud Edition

This edition hosts the website and AI inference on Cloudflare. It does **not** use your PC's 8 GB RAM for model inference and does not require Ollama or a paid AI API key.

## Free services used

- Cloudflare Workers + static assets for the website and API.
- Cloudflare Workers AI for inference using `@cf/google/gemma-4-26b-a4b-it`.
- Workers AI currently includes 10,000 free Neurons per day. The free allocation resets daily at 00:00 UTC; when it is exhausted, inference requests stop until reset. Worker Free also has 100,000 requests/day and a 10 ms CPU-time limit per invocation. AI inference itself runs on Cloudflare's AI service.

Free plans and model availability can change. Check the current Cloudflare pricing and model pages before relying on a quota.

## Deploy from Windows

1. Create a free Cloudflare account: https://dash.cloudflare.com/sign-up
2. Install Node.js LTS: https://nodejs.org/
3. Extract this ZIP into a folder.
4. Double-click `deploy-gmeta-cloud.bat`.
5. A browser opens for Cloudflare login. Sign in and authorize Wrangler.
6. The script deploys the app. Copy the `https://gmeta-ai-free.<your-subdomain>.workers.dev` URL printed at the end.
7. Open that URL on your PC or phone.

Alternative command-line deployment from this folder:

```bash
npm install
npx wrangler login
npx wrangler deploy
```

The `wrangler.toml` already configures the Workers AI binding and static assets. No API key is needed for the binding.

## Included agents

- GMeta Brain
- Writer
- Coder
- Planner
- Reviewer
- AI Council (three sequential stages using one cloud model)

These are specialist prompts orchestrated by one cloud model, not separate copies of ChatGPT, Gemini, Claude, or Grok.

## Important limitations

- This package is deployment-ready, but it is **not live on the internet until you deploy it to your own Cloudflare account**. I cannot sign in or deploy into your account from this chat.
- No built-in live web search, image generation, video generation, user accounts, or permanent chat database yet.
- Conversation history is kept in the browser tab only; export chats you want to keep.
- AI requests are sent to Cloudflare's cloud model. Do not submit passwords, private keys, or sensitive personal information.
- The deployed endpoint is public by default. If you plan to share the URL, add Cloudflare Access or another authentication layer to prevent strangers from consuming your daily AI quota.
- Free quota is limited; long answers and AI Council use more than a single short answer. When the daily quota is used, requests may fail until it resets.

## Official references

- Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Workers AI model: https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/
- Deploy with Wrangler: https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/
