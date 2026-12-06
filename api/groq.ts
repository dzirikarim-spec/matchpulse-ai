export default async function handler(req: any, res: any) {
  const apiKey = (process.env.VITE_GROQ_API_KEY || process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing VITE_GROQ_API_KEY in Vercel Environment Variables.' });
  }

  const topic =
    (typeof req.query?.q === 'string' && req.query.q.trim()) ||
    'marketing, data analysis, banking, business, and tech';

  const endpoint = ['https://', 'api.', 'groq.com', '/openai/v1/chat/completions'].join('');

  try {
    const groqRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content:
              'Output ONLY a raw JSON object with a "jobs" array of 15 realistic job postings matching the user search query. Each item must have: "title", "company_name", "location", "job_type", "category", and "description" (3-4 detailed sentences with responsibilities and required skills). Do not wrap in markdown.',
          },
          {
            role: 'user',
            content: `Generate 15 realistic job postings for: "${topic}"`,
          },
        ],
      }),
    });

    const rawText = await groqRes.text();
    res.setHeader('Content-Type', 'application/json');
    return res.status(groqRes.status).send(
      rawText || JSON.stringify({ error: `Groq status ${groqRes.status} at ${groqRes.url}` })
    );
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Proxy error' });
  }
}
