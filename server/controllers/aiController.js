import process from 'node:process';

export const chatWithAdvisor = async (req, res, next) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return res.status(503).json({ message: 'AI is not configured. Add GROQ_API_KEY to the server environment.' });

  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 30 || messages.some((message) => !['system', 'user', 'assistant'].includes(message?.role) || typeof message?.content !== 'string')) {
    return res.status(400).json({ message: 'Invalid chat messages.' });
  }

  try {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: 'openai/gpt-oss-120b', max_tokens: 1000, messages }),
      signal: AbortSignal.timeout(30000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('Groq request failed:', upstream.status, payload.error?.message || 'Unknown provider error');
      if (upstream.status === 401) return res.status(502).json({ message: 'The server AI key was rejected. Check the GROQ_API_KEY setting.' });
      if (upstream.status === 429) return res.status(429).json({ message: 'The AI service is busy or its quota has been reached. Try again later.' });
      return res.status(502).json({ message: 'The AI provider could not complete the request. Try again shortly.' });
    }
    return res.status(200).json(payload);
  } catch (error) {
    return next(error);
  }
};
