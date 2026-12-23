// Web Worker for Kokoro-82M TTS (WASM fp32/q8, noise-free WAV output)

let ttsInstance = null;
let loadedQuality = null;
let cancelled = false;

/**
 * Clean raw Float32 PCM samples:
 * 1. Replace NaN/Inf with 0
 * 2. Remove DC offset
 * 3. Soft-limit peaks above 0.90 to prevent 16-bit clipping static
 * 4. Apply 25ms cosine fade-in / fade-out
 * 5. Pad 40ms of trailing silence so browser audio decoders never clip the tail
 */
function processAudioSamples(rawSamples, sampleRate = 24000) {
  const len = rawSamples.length;
  const samples = new Float32Array(len);

  let sum = 0;
  for (let i = 0; i < len; i++) {
    const v = Number.isFinite(rawSamples[i]) ? rawSamples[i] : 0;
    samples[i] = v;
    sum += v;
  }

  const mean = len > 0 ? sum / len : 0;
  let maxAbs = 0;
  for (let i = 0; i < len; i++) {
    samples[i] -= mean;
    const abs = Math.abs(samples[i]);
    if (abs > maxAbs) maxAbs = abs;
  }

  if (maxAbs > 0.9) {
    const scale = 0.9 / maxAbs;
    for (let i = 0; i < len; i++) {
      samples[i] *= scale;
    }
  }

  const fadeSamples = Math.min(Math.floor(sampleRate * 0.025), Math.floor(len / 4));
  for (let i = 0; i < fadeSamples; i++) {
    const gain = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    samples[i] *= gain;
    samples[len - 1 - i] *= gain;
  }

  const tailPad = Math.floor(sampleRate * 0.04);
  const padded = new Float32Array(len + tailPad);
  padded.set(samples, 0);
  return padded;
}

/**
 * Encode Float32Array PCM directly to a clean 16-bit mono WAV Blob.
 */
function encodeWavBlob(samples, sampleRate = 24000) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 1, true);  // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

async function ensureModel(quality = 'fp32') {
  if (ttsInstance && loadedQuality === quality) return ttsInstance;

  const { KokoroTTS } = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');

  // Force WASM rather than WebGPU: WebGPU fp16/fp32 shaders on Windows often cause static noise
  const device = 'wasm';
  const dtype = quality;

  const fileProgress = new Map();
  const progress_callback = (info) => {
    if (info.status === 'progress' && info.total) {
      fileProgress.set(info.file || 'model', info.loaded / info.total);
      let totalRatio = 0;
      fileProgress.forEach((v) => { totalRatio += v; });
      const pct = Math.min(99, Math.round((totalRatio / Math.max(1, fileProgress.size)) * 100));
      self.postMessage({ type: 'model-progress', pct, dtype });
    }
  };

  ttsInstance = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
    dtype,
    device,
    progress_callback,
  });
  loadedQuality = quality;
  self.postMessage({ type: 'model-ready', dtype });
  return ttsInstance;
}

self.onmessage = async (event) => {
  const msg = event.data;

  if (msg.type === 'cancel') {
    cancelled = true;
    return;
  }

  if (msg.type === 'generate-batch') {
    cancelled = false;
    const { batchId, items, voice, speed, quality } = msg;

    try {
      const tts = await ensureModel(quality || 'fp32');
      if (cancelled) return;

      for (let i = 0; i < items.length; i++) {
        if (cancelled) return;
        const { index, text, cacheKey } = items[i];
        let audioObj;
        try {
          audioObj = await tts.generate(text, { voice, speed });
        } catch (itemErr) {
          // 单句失败不拖垮整批：报回主线程重试，其余句子继续生成
          self.postMessage({ type: 'item-error', batchId, index, item: items[i], error: itemErr?.message || String(itemErr) });
          continue;
        }
        if (cancelled) return;

        const sr = audioObj.sampling_rate || 24000;
        let blob;
        if (audioObj && audioObj.audio instanceof Float32Array) {
          const clean = processAudioSamples(audioObj.audio, sr);
          blob = encodeWavBlob(clean, sr);
        } else {
          blob = await audioObj.toBlob();
        }

        self.postMessage({
          type: 'item-ready',
          batchId,
          index,
          cacheKey,
          blob,
          doneCount: i + 1,
          totalCount: items.length,
        });
      }

      self.postMessage({ type: 'batch-done', batchId });
    } catch (err) {
      self.postMessage({
        type: 'error',
        batchId,
        error: err?.message || String(err),
      });
    }
  }
};
