import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4000;
app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'MediaX backend is connected.' });
});

// Safe starter endpoint: validates URL format only. It does not fetch or download media.
app.post('/api/validate-link', (req, res) => {
  const { url } = req.body ?? {};
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid protocol');
    res.json({ ok: true, host: parsed.hostname, message: 'Link format looks valid. Permission and platform support must be checked before downloading.' });
  } catch {
    res.status(400).json({ ok: false, message: 'Please provide a valid http or https link.' });
  }
});

app.listen(PORT, '0.0.0.0', () => console.log(`MediaX API running on port ${PORT}`));