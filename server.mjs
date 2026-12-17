import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3456;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

// Simple in-memory LRU cache for synthesized sentences
const audioCache = new Map();
const MAX_CACHE_ITEMS = 120;

function getCacheKey(text, voice, rate, pitch) {
  return `${voice}|${rate}|${pitch}|${text}`;
}

function setCache(key, buffer) {
  if (audioCache.size >= MAX_CACHE_ITEMS) {
    const firstKey = audioCache.keys().next().value;
    audioCache.delete(firstKey);
  }
  audioCache.set(key, buffer);
}

function formatRate(rateNum) {
  const pct = Math.round((Number(rateNum) - 1) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

function formatPitch(pitchNum) {
  const hz = Math.round((Number(pitchNum) - 1) * 50);
  return `${hz >= 0 ? '+' : ''}${hz}Hz`;
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf-8') || '{}');
}

async function synthesizeEdgeTtsOnce({ text, voice, rate, pitch }) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);

  const { audioStream } = tts.toStream(text, {
    rate: formatRate(rate),
    pitch: formatPitch(pitch),
  });

  const chunks = [];
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('TTS synthesis timed out'));
    }, 12000);

    audioStream.on('data', (chunk) => chunks.push(chunk));
    audioStream.on('end', () => {
      clearTimeout(timer);
      resolve();
    });
    audioStream.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  return Buffer.concat(chunks);
}

async function synthesizeEdgeTts({ text, voice, rate, pitch }) {
  const cacheKey = getCacheKey(text, voice, rate, pitch);
  if (audioCache.has(cacheKey)) {
    return audioCache.get(cacheKey);
  }

  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const buffer = await synthesizeEdgeTtsOnce({ text, voice, rate, pitch });
      if (buffer.length > 0) {
        setCache(cacheKey, buffer);
        return buffer;
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Empty audio buffer');
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);

    // Neural TTS synthesis endpoint
    if (req.method === 'POST' && reqUrl.pathname === '/api/tts') {
      const body = await readJsonBody(req);
      const text = String(body.text || '').trim();
      const voice = String(body.voice || 'en-US-EmmaMultilingualNeural').trim();
      const rate = Number(body.rate) || 1.0;
      const pitch = Number(body.pitch) || 1.0;

      if (!text) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Text is required' }));
        return;
      }

      const audioBuffer = await synthesizeEdgeTts({ text, voice, rate, pitch });
      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length,
        'Cache-Control': 'no-store',
      });
      res.end(audioBuffer);
      return;
    }

    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/') relPath = '/index.html';

    const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(__dirname, safePath);

    if (!filePath.startsWith(__dirname)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    console.error('Server error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
  }
});

server.listen(PORT, () => {
  console.log(`English TTS Reader running at http://localhost:${PORT} (and http://127.0.0.1:${PORT})`);
});
