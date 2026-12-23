import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fsSync from 'node:fs';
import os from 'node:os';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);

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

// & < > 会破坏 Neural 的 SSML 结构，导致合成卡住/超时，先转成可读文本
function sanitizeTtsText(text) {
  return text
    .replace(/\bQ&A\b/gi, 'Q and A')
    .replace(/&/g, ' and ')
    .replace(/[<>()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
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


// ---- One-click self update from GitHub ----
const REPO = 'loveanjian-dotcom/English-TTS-Reader';
const VERSION_FILE = path.join(__dirname, '.voxflow-version');

function currentVersion() {
  try { return fsSync.readFileSync(VERSION_FILE, 'utf-8').trim() || null; } catch { return null; }
}

async function latestCommit() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/commits/main`, {
    headers: { 'User-Agent': 'VoxFlow-Updater', Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub 查询失败 (${res.status})`);
  const data = await res.json();
  return { sha: data.sha, message: data.commit?.message?.split('\n')[0] || '' };
}

async function extractZip(zipPath, destDir) {
  if (process.platform === 'win32') {
    await execFileAsync('powershell', ['-NoProfile', '-Command',
      `Expand-Archive -LiteralPath '${zipPath}' -DestinationPath '${destDir}' -Force`]);
  } else {
    try { await execFileAsync('unzip', ['-o', '-q', zipPath, '-d', destDir]); }
    catch { await execFileAsync('python3', ['-m', 'zipfile', '-e', zipPath, destDir]); }
  }
}

function copyOver(srcDir, destDir) {
  for (const entry of fsSync.readdirSync(srcDir, { withFileTypes: true })) {
    if (['node_modules', '.git', '.voxflow-version'].includes(entry.name)) continue;
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) { fsSync.mkdirSync(dest, { recursive: true }); copyOver(src, dest); }
    else fsSync.copyFileSync(src, dest);
  }
}

async function selfUpdate() {
  const latest = await latestCommit();
  if (latest.sha === currentVersion()) return { updated: false, version: latest.sha, message: latest.message };

  const zipRes = await fetch(`https://codeload.github.com/${REPO}/zip/refs/heads/main`);
  if (!zipRes.ok) throw new Error(`下载更新失败 (${zipRes.status})`);
  const tmp = fsSync.mkdtempSync(path.join(os.tmpdir(), 'voxflow-update-'));
  const zipPath = path.join(tmp, 'update.zip');
  fsSync.writeFileSync(zipPath, Buffer.from(await zipRes.arrayBuffer()));
  const extractDir = path.join(tmp, 'extracted');
  fsSync.mkdirSync(extractDir);
  await extractZip(zipPath, extractDir);
  const inner = fsSync.readdirSync(extractDir).map(n => path.join(extractDir, n))
    .find(p => fsSync.statSync(p).isDirectory());
  if (!inner) throw new Error('更新包内容异常');

  const pkgBefore = (() => { try { return fsSync.readFileSync(path.join(__dirname, 'package.json'), 'utf-8'); } catch { return ''; } })();
  copyOver(inner, __dirname);
  fsSync.writeFileSync(VERSION_FILE, latest.sha);
  const pkgAfter = fsSync.readFileSync(path.join(__dirname, 'package.json'), 'utf-8');
  if (pkgBefore !== pkgAfter) {
    await execFileAsync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--omit=dev'], { cwd: __dirname });
  }
  fsSync.rmSync(tmp, { recursive: true, force: true });
  return { updated: true, version: latest.sha, message: latest.message };
}

function restartServer() {
  const child = spawn(process.execPath, ['-e',
    `setTimeout(()=>{const {spawn}=require('child_process');` +
    `spawn(process.execPath,['server.mjs'],{cwd:${JSON.stringify(__dirname)},detached:true,stdio:'ignore',env:process.env}).unref();},1200);`],
    { detached: true, stdio: 'ignore' });
  child.unref();
  setTimeout(() => process.exit(0), 400);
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

    if (req.method === 'GET' && reqUrl.pathname === '/api/version') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ version: currentVersion() }));
      return;
    }

    if (req.method === 'POST' && reqUrl.pathname === '/api/update') {
      const result = await selfUpdate();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(result));
      if (result.updated) restartServer();
      return;
    }

    // Neural TTS synthesis endpoint
    if (req.method === 'POST' && reqUrl.pathname === '/api/tts') {
      const body = await readJsonBody(req);
      const text = sanitizeTtsText(String(body.text || '').trim());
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
