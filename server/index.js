import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';

const app = express();
const downloadProgress = {};
const PORT = process.env.PORT || 4001;

const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || path.join(
  process.cwd(),
  'downloads'
);

fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.use('/api/', rateLimit({
  windowMs: 60 * 1000,
  max: 200
}));

const platforms = {
  'instagram.com': 'Instagram',
  'facebook.com': 'Facebook',
  'fb.watch': 'Facebook',
  'youtube.com': 'YouTube',
  'youtu.be': 'YouTube',
  'x.com': 'X',
  'twitter.com': 'X',
  'pinterest.com': 'Pinterest',
  'pin.it': 'Pinterest',
};

function validateUrl(value) {
  try {
    const parsed = new URL(value);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

    const found = Object.entries(platforms).find(
      ([domain]) => host === domain || host.endsWith('.' + domain)
    );

    if (!found) return null;

    return {
      url: parsed.href,
      platform: found[1]
    };
  } catch {
    return null;
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    message: 'MediaX backend is connected.'
  });
});

app.post('/api/validate-link', (req, res) => {
  const result = validateUrl(req.body?.url);

  if (!result) {
    return res.status(400).json({
      ok: false,
      message: 'Invalid or unsupported link.'
    });
  }

  res.json({
    ok: true,
    platform: result.platform,
    message: 'Platform detected successfully.'
  });
});


app.get('/api/progress/:id', (req, res) => {
  const progress = downloadProgress[req.params.id];

  if (!progress) {
    return res.status(404).json({
      ok: false,
      message: 'Progress not found.'
    });
  }

  res.json({
    ok: true,
    ...progress
  });
});
app.post('/api/download', (req, res) => {
  const result = validateUrl(req.body?.url);

  if (!result) {
    return res.status(400).json({
      ok: false,
      message: 'Invalid or unsupported link.'
    });
  }

  const quality = req.body?.quality || 'best';
  const formats = {
    best: 'bestvideo+bestaudio/best',
    '360': 'best[height<=360][ext=mp4]/best[height<=360]/best',
    '480': 'best[height<=480][ext=mp4]/best[height<=480]/best',
    '720': 'best[height<=720][ext=mp4]/best[height<=720]/best',
    '1080': 'best[height<=1080][ext=mp4]/best[height<=1080]/best'
  };
const format = result.platform === 'Pinterest'
  ? 'bestvideo+bestaudio/best'
  : (formats[quality] || formats.best);
  const id = randomUUID();
  const output = path.join(DOWNLOAD_DIR, `${id}.%(ext)s`);
downloadProgress[id] = {
  percent: 0,
  speed: '0 B/s',
  eta: 'Calculating...',
  done: false,
  filename: null,
  error: null
};
  const args = [
    '--no-playlist',
    '--newline',
'--progress',
    '--restrict-filenames',
    '--js-runtimes', 'node',
    '--remote-components', 'ejs:github',
    '-f', format,
    '-o', output,
    result.url
  ];

  const downloadProcess = spawn(
process.env.YT_DLP_PATH || 'yt-dlp',
    args
  );

  let errorOutput = '';
  downloadProcess.stdout.on('data', () => {});

  downloadProcess.stderr.on('data', data => {
  const outputText = data.toString();
  errorOutput += outputText;

  const percentMatch = outputText.match(/(\d+\.?\d*)%/);
  const speedMatch = outputText.match(/ at\s+([\d.]+\s*\S+\/s)/);
  const etaMatch = outputText.match(/ETA\s+(\S+)/);

  if (downloadProgress[id]) {
    if (percentMatch) {
      downloadProgress[id].percent = Math.floor(Number(percentMatch[1]));
    }

    if (speedMatch) {
      downloadProgress[id].speed = speedMatch[1];
    }

    if (etaMatch) {
      downloadProgress[id].eta = etaMatch[1];
    }
  }
});

  downloadProcess.on('error', () => {
    downloadProgress[id].done = true;
    downloadProgress[id].error = 'Download tool could not start.';
  });

  downloadProcess.on('close', code => {
    console.log('YT-DLP PROCESS CLOSED:', code);

    if (code !== 0) {
      console.error('yt-dlp error:', errorOutput);
      downloadProgress[id].error = errorOutput.slice(-500);
      downloadProgress[id].done = true;
      return;
    }

    const file = fs.readdirSync(DOWNLOAD_DIR)
      .find(name => name.startsWith(id + '.'));

    if (!file) {
      downloadProgress[id].done = true;
      downloadProgress[id].error = 'Downloaded file not found.';
      return;
    }

    downloadProgress[id].percent = 100;
    downloadProgress[id].done = true;
    downloadProgress[id].filename = file;
  });


  res.json({
    ok: true,
    id,
    platform: result.platform,
    message: 'Download started.'
  });
});
app.get('/api/diagnostics/youtube', async (_req, res) => {
  try {
    const response = await fetch('https://www.youtube.com/', {
      signal: AbortSignal.timeout(10000)
    });

    await response.body?.cancel();

    res.json({ ok: true, status: response.status });
  } catch (error) {
    res.status(502).json({
      ok: false,
      error: error.name === 'TimeoutError' ? 'timeout' : error.message
    });
  }
});
app.get("/api/downloads/:filename", (req, res) => {
  const filename = path.basename(req.params.filename);
  const filePath = path.join(DOWNLOAD_DIR, filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ ok: false, message: "File not found." });
  res.download(filePath);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MediaX API running on port ${PORT}`);
  console.log('NODE VERSION:', process.version);
  const v = spawn(process.env.YT_DLP_PATH || 'yt-dlp', ['--version']);
  v.stdout.on('data', d => console.log('YT-DLP VERSION:', d.toString().trim()));
});
