export default async function handler(req: any, res: any) {
  const apiKey = (process.env.VITE_GROQ_API_KEY || process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing VITE_GROQ_API_KEY in Vercel Environment Variables.' });
  }

  const topic =
    (typeof req.query?.q === 'string' && req.query.q.trim()) ||
    'marketing, data analysis, banking, business, and tech';

  try {
    const groqRes = await fetch('https://groq.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Output ONLY a JSON object with a "jobs" array of 15 realistic job postings matching the user search query. Each item must have: "title", "company_name", "location", "job_type", "category", and "description" (3-4 detailed sentences with responsibilities and required skills).',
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
    return res.status(groqRes.status).send(rawText || '{"error":"Empty Groq response"}');
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Proxy error' });
  }
}
