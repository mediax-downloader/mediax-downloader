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
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const platforms = [
      { name: 'Instagram', domains: ['instagram.com'] },
      { name: 'Facebook', domains: ['facebook.com', 'fb.watch'] },
      { name: 'TikTok', domains: ['tiktok.com'] },
      { name: 'Twitter / X', domains: ['x.com', 'twitter.com'] },
      { name: 'Snapchat', domains: ['snapchat.com'] },
      { name: 'YouTube', domains: ['youtube.com', 'youtu.be'] }
    ];
    const platform = platforms.find(p =>
      p.domains.some(domain => host === domain || host.endsWith('.' + domain))
    );
    res.json({
      ok: true,
      host,
      platform: platform?.name || 'Direct link / Unknown platform',
      message: platform
        ? platform.name + ' link detected. Download support will depend on available authorized access.'
        : 'Direct link detected. Media availability must be checked.'
    });
  } catch {
    res.status(400).json({ ok: false, message: 'Please provide a valid http or https link.' });
  }
});

app.listen(PORT, '0.0.0.0', () => console.log(`MediaX API running on port ${PORT}`));