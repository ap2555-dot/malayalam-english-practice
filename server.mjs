// Local development adapter for the two optional conversation endpoints.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const host = '127.0.0.1';
const port = 4177;
const origin = 'http://' + host + ':' + port;
const page = await readFile(new URL('./index.html', import.meta.url));

createServer(async (req, res) => {
  const send = (status, message) => {
    res.writeHead(status, {'Content-Type': 'application/json'});
    res.end(JSON.stringify(status === 200 ? {content: message} : {error: {message}}));
  };
  if (req.headers.host !== host + ':' + port) return send(403, 'Use ' + origin);
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
    return res.end(page);
  }
  if (req.method !== 'POST' || !['/api/chat', '/api/feedback'].includes(req.url))
    return send(404, 'Unknown route');
  if (req.headers.origin !== origin || !req.headers['content-type']?.startsWith('application/json'))
    return send(403, 'Use the local page');
  if (!process.env.GROQ_API_KEY)
    return send(503, 'Conversation and feedback need a GROQ_API_KEY on the local server.');
  const chat = req.url === '/api/chat';
  let messages;
  try {
    let body = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 32000) return send(413, 'Please send a shorter message.');
    }
    const data = JSON.parse(body);
    messages = chat ? data.messages : [{role:'user', content:data.prompt}];
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12 ||
        !messages.every(m => ['system','user','assistant'].includes(m?.role) && typeof m.content === 'string'))
      return send(400, 'Invalid messages');
  } catch {
    return send(400, 'Invalid request');
  }
  try {
    const reply = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {'Content-Type':'application/json', Authorization:'Bearer ' + process.env.GROQ_API_KEY},
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({messages, model:'llama-3.3-70b-versatile',
        temperature:chat ? 0.72 : 0.65, max_tokens:chat ? 280 : 400})
    });
    if (!reply.ok) throw new Error();
    const answer = (await reply.json()).choices[0].message.content;
    if (typeof answer !== 'string') throw new Error();
    send(200, answer);
  } catch {
    send(502, 'Conversation unavailable. Please check your model access and retry.');
  }
}).listen(port, host, () => console.log('Open ' + origin));
