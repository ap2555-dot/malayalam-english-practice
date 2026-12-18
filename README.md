# ഇംഗ്ലീഷ് പഠിക്കാം · English practice in Malayalam

I built a place to practice everyday English with instructions in Malayalam. Start with a short dialogue, listen to the words, practice saying them, or read a story one sentence at a time. You can also try a conversation and ask for feedback.

## Try the lessons

With Node.js 20 or newer, run `node server.mjs`, then open [the local page](http://127.0.0.1:4177). No packages or account needed for the lesson library. The browser stores lesson progress locally.

## Optional features

- Speech recognition depends on your browser, microphone permission and available voices. Your browser may send audio to its speech service.
- Conversation and feedback use Groq. If you want these features, set the server environment variable `GROQ_API_KEY` in your shell before starting the server. Model access and provider charges depend on your account. Never put a key in the HTML.
- With a key enabled, prompts and recent conversation text are sent to the provider. Use fictional examples and avoid private information. Generated corrections can be wrong.

This edition pairs my original learning interface with a local-only Node adapter for the two model calls. The server binds to the loopback address and is intended for personal use.
