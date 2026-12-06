export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.VITE_GROQ_API_KEY || process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing VITE_GROQ_API_KEY in Vercel Environment Variables.' });
  }

  try {
    const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    const groqRes = await fetch('https://groq.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: payload,
    });

    const rawText = await groqRes.text();
    if (!rawText) {
      return res.status(groqRes.status || 502).json({ error: `Empty response from Groq (status ${groqRes.status})` });
    }

    res.setHeader('Content-Type', 'application/json');
    return res.status(groqRes.status).send(rawText);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Proxy error' });
  }
}
