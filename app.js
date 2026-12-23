// VoxFlow · AI 本地模型 (无杂音版) + 微软 Neural · 全文加载完成后统一播放

const PRESETS = {
  story: `The morning rain tapped softly against the café window as Elena opened her notebook. Across the street, commuters hurried beneath dark umbrellas, yet inside, time seemed to slow down.

She took a sip of warm espresso and wrote down a single question: What would today look like if I focused on just one meaningful thing? Sometimes, clarity doesn't come from doing more—it comes from pausing long enough to hear yourself think.`,
  tech: `Artificial intelligence is shifting from a tool we occasionally consult into a quiet collaborator woven into everyday workflows. Instead of replacing human judgment, the best systems amplify curiosity and remove tedious friction.

When software adapts to natural language and human pacing, technology finally begins to feel effortless. The real breakthrough isn't raw speed; it's thoughtful design that respects our attention.`,
  speech: `Good afternoon, everyone. Have you ever noticed how the moments that change our lives rarely arrive with a loud announcement? More often, they begin with a small, uncomfortable decision to try something before we feel completely ready.

Confidence is not the prerequisite for action. In fact, it's the other way around: action is what quietly builds confidence, one imperfect step at a time.`,
  business: `Hi Sarah,

Thank you for sending over the updated project timeline. I've reviewed the milestones with the engineering team, and everything looks well aligned for next Tuesday's launch.

Could we schedule a brief fifteen-minute sync tomorrow morning to finalize the release checklist? Please let me know what time works best for you.

Best regards,
Alex`,
};

const KOKORO_VOICES = [
  { id: 'af_heart', lang: 'en-US', label: 'Heart (美音女声) · 顶级自然度 · 温暖生动' },
  { id: 'af_bella', lang: 'en-US', label: 'Bella (美音女声) · 柔和甜美 · 适合故事/播客' },
  { id: 'af_sarah', lang: 'en-US', label: 'Sarah (美音女声) · 知性清晰 · 资讯/学习' },
  { id: 'af_nicole', lang: 'en-US', label: 'Nicole (美音女声) · 轻柔沉浸 · 助眠/旁白' },
  { id: 'am_adam', lang: 'en-US', label: 'Adam (美音男声) · 磁性深沉 · 纪录片/叙事' },
  { id: 'am_michael', lang: 'en-US', label: 'Michael (美音男声) · 沉稳亲和 · 商务/演讲' },
  { id: 'bf_emma', lang: 'en-GB', label: 'Emma (英音女声) · 优雅纯正英伦腔' },
  { id: 'bm_george', lang: 'en-GB', label: 'George (英音男声) · 绅士英伦腔' },
];

const NEURAL_VOICES = [
  { id: 'en-US-EmmaMultilingualNeural', lang: 'en-US', label: 'Emma (美音女声) · 温暖自然 · 推荐叙事/播客' },
  { id: 'en-US-AndrewMultilingualNeural', lang: 'en-US', label: 'Andrew (美音男声) · 沉稳亲和 · 推荐深度阅读' },
  { id: 'en-US-AvaMultilingualNeural', lang: 'en-US', label: 'Ava (美音女声) · 清亮有表现力 · 对话/演讲' },
  { id: 'en-US-BrianMultilingualNeural', lang: 'en-US', label: 'Brian (美音男声) · 磁性温和 · 有声书/资讯' },
  { id: 'en-US-AriaNeural', lang: 'en-US', label: 'Aria (美音女声) · 清晰标准 · 新闻/学习' },
  { id: 'en-US-JennyNeural', lang: 'en-US', label: 'Jenny (美音女声) · 柔和日常 · 口语跟读' },
  { id: 'en-US-GuyNeural', lang: 'en-US', label: 'Guy (美音男声) · 饱满稳重 · 商务/演讲' },
  { id: 'en-GB-SoniaNeural', lang: 'en-GB', label: 'Sonia (英音女声) · 优雅英伦 · 文学/职场' },
  { id: 'en-GB-RyanNeural', lang: 'en-GB', label: 'Ryan (英音男声) · 纯正英伦 · 纪录片/新闻' },
  { id: 'en-GB-LibbyNeural', lang: 'en-GB', label: 'Libby (英音女声) · 轻快自然 · 日常对话' },
  { id: 'en-AU-NatashaNeural', lang: 'en-AU', label: 'Natasha (澳音女声) · 阳光自然' },
  { id: 'en-AU-WilliamNeural', lang: 'en-AU', label: 'William (澳音男声) · 沉稳清晰' },
];

const STORAGE_KEY = 'voxflow_tts_v8';

const state = {
  sentences: [],
  currentIndex: 0,
  isPlaying: false,
  isPaused: false,
  isPreloading: false,
  mode: 'edit',
  engine: 'kokoro', // 'kokoro' | 'neural'
  kokoroQuality: 'fp32', // 'fp32' | 'q8'
  kokoroModelReady: false,
  accentFilter: 'all',
  selectedKokoroVoice: 'af_heart',
  selectedNeuralVoice: 'en-US-EmmaMultilingualNeural',
  rate: 1.0,
  pitch: 1.0,
  pauseMs: 0,
  loop: false,
  theme: 'light',
  audioCache: new Map(),
  kokoroWorkers: [],
  batchId: 0,
  pauseTimer: null,
  currentAudio: null,
  runId: 0,
};

const el = {
  textInput: document.getElementById('textInput'),
  tabEdit: document.getElementById('tabEdit'),
  tabRead: document.getElementById('tabRead'),
  editView: document.getElementById('editView'),
  readView: document.getElementById('readView'),
  sentencesContainer: document.getElementById('sentencesContainer'),
  presetSelect: document.getElementById('presetSelect'),
  fileInput: document.getElementById('fileInput'),
  clearTextBtn: document.getElementById('clearTextBtn'),
  wordCount: document.getElementById('wordCount'),
  sentenceCount: document.getElementById('sentenceCount'),
  estTime: document.getElementById('estTime'),
  progressBar: document.getElementById('progressBar'),
  progressLabel: document.getElementById('progressLabel'),
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  visualizer: document.getElementById('visualizer'),
  playPauseBtn: document.getElementById('playPauseBtn'),
  playIcon: document.getElementById('playIcon'),
  pauseIcon: document.getElementById('pauseIcon'),
  playBtnText: document.getElementById('playBtnText'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  stopBtn: document.getElementById('stopBtn'),
  downloadAudioBtn: document.getElementById('downloadAudioBtn'),
  batchProgressBox: document.getElementById('batchProgressBox'),
  batchProgressText: document.getElementById('batchProgressText'),
  batchProgressPct: document.getElementById('batchProgressPct'),
  batchProgressBar: document.getElementById('batchProgressBar'),
  engineKokoroBtn: document.getElementById('engineKokoroBtn'),
  engineNeuralBtn: document.getElementById('engineNeuralBtn'),
  kokoroQualityRow: document.getElementById('kokoroQualityRow'),
  kokoroQualitySelect: document.getElementById('kokoroQualitySelect'),
  engineBadge: document.getElementById('engineBadge'),
  accentFilter: document.getElementById('accentFilter'),
  voiceSelectLabel: document.getElementById('voiceSelectLabel'),
  voiceSelect: document.getElementById('voiceSelect'),
  voiceHint: document.getElementById('voiceHint'),
  previewVoiceBtn: document.getElementById('previewVoiceBtn'),
  rateSlider: document.getElementById('rateSlider'),
  rateValue: document.getElementById('rateValue'),
  pitchSlider: document.getElementById('pitchSlider'),
  pitchValue: document.getElementById('pitchValue'),
  pauseSlider: document.getElementById('pauseSlider'),
  pauseValue: document.getElementById('pauseValue'),
  loopToggle: document.getElementById('loopToggle'),
  resetProsodyBtn: document.getElementById('resetProsodyBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  updateBtn: document.getElementById('updateBtn'),
  themeIconSun: document.getElementById('themeIconSun'),
  themeIconMoon: document.getElementById('themeIconMoon'),
  editorPanel: document.querySelector('.editor-panel'),
};

// ---- Helpers ----

function normalizeTextForKokoro(text) {
  return text
    .replace(/\bQ&A\b/gi, 'Q and A')
    .replace(/&/g, ' and ')
    .replace(/(\d)\.(\d)/g, '$1 point $2')
    .replace(/(\d)x\b/g, '$1 times')
    .replace(/[—–]/g, ', ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\.{3,}/g, ', ')
    .replace(/[*_`#<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/([^.!?])$/, '$1.');
}

function cacheKey(text) {
  if (state.engine === 'kokoro') {
    return `kokoro|${state.kokoroQuality}|${state.selectedKokoroVoice}|${state.rate}|${text}`;
  }
  return `neural|${state.selectedNeuralVoice}|${state.rate}|${state.pitch}|${text}`;
}

function setCached(key, blob) {
  // 上限要够大：长文章生成时若把前面的句子挤出缓存，播放到那里就会缺音频被跳过
  while (state.audioCache.size >= 2000 && !state.audioCache.has(key)) {
    const first = state.audioCache.keys().next().value;
    state.audioCache.delete(first);
  }
  state.audioCache.set(key, blob);
}

function splitIntoSentences(text) {
  // 单个换行多半是复制时断的行，不是句子结束，先拼回去，避免半句被切成一句
  const cleaned = text.replace(/([^.!?。！？])\n(?=[a-z])/g, '$1 ').trim();
  if (!cleaned) return [];
  let raw = [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const seg = new Intl.Segmenter('en', { granularity: 'sentence' });
    for (const s of seg.segment(cleaned)) {
      const t = s.segment.trim();
      if (t) raw.push(t);
    }
  } else {
    raw = cleaned.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
  }

  // Split overly long sentences (>180 chars) at commas/semicolons so Kokoro never drifts into noise
  const out = [];
  for (const s of raw) {
    if (s.length <= 180) {
      out.push(s);
    } else {
      const parts = s.split(/(?<=[,;:])\s+/);
      let buf = '';
      for (const p of parts) {
        if (buf && (buf.length + p.length + 1) > 180) {
          out.push(buf.trim());
          buf = p;
        } else {
          buf = buf ? `${buf} ${p}` : p;
        }
      }
      if (buf.trim()) out.push(buf.trim());
    }
  }
  return out;
}

// ---- Voice & Engine UI ----

function syncEngineUI() {
  const isKokoro = state.engine === 'kokoro';
  el.engineKokoroBtn.classList.toggle('active', isKokoro);
  el.engineNeuralBtn.classList.toggle('active', !isKokoro);
  el.engineKokoroBtn.setAttribute('aria-selected', String(isKokoro));
  el.engineNeuralBtn.setAttribute('aria-selected', String(!isKokoro));
  el.kokoroQualityRow.classList.toggle('hidden', !isKokoro);
  el.engineBadge.textContent = isKokoro ? 'AI 本地模型 (无损纯净)' : '微软 Neural 真人音色';
  renderVoiceOptions();
}

function renderVoiceOptions() {
  el.voiceSelect.innerHTML = '';
  const list = state.engine === 'kokoro' ? KOKORO_VOICES : NEURAL_VOICES;
  const filtered = list.filter(v => {
    if (state.accentFilter === 'all') return true;
    if (state.accentFilter === 'other') return v.lang !== 'en-US' && v.lang !== 'en-GB';
    return v.lang === state.accentFilter;
  });

  if (filtered.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = '当前筛选下暂无音色';
    el.voiceSelect.appendChild(opt);
    return;
  }

  filtered.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = v.label;
    el.voiceSelect.appendChild(opt);
  });

  if (state.engine === 'kokoro') {
    el.voiceSelectLabel.textContent = 'Kokoro-82M AI 音色（全部加载完成后统一播放）';
    const exists = filtered.some(v => v.id === state.selectedKokoroVoice);
    if (!exists) state.selectedKokoroVoice = filtered[0].id;
    el.voiceSelect.value = state.selectedKokoroVoice;
    el.voiceHint.textContent = state.kokoroModelReady
      ? 'AI 模型已就绪（WASM 纯净模式 + 25ms 淡入淡出降噪），点击播放将统一生成全文后再流畅朗读。'
      : '已禁用易出杂音的 WebGPU 着色器，默认使用 fp32 无损精度 + 淡入淡出降噪；首次需下载模型并自动缓存。';
  } else {
    el.voiceSelectLabel.textContent = '微软 Edge Neural 音色（全部加载完成后统一播放）';
    const exists = filtered.some(v => v.id === state.selectedNeuralVoice);
    if (!exists) state.selectedNeuralVoice = filtered[0].id;
    el.voiceSelect.value = state.selectedNeuralVoice;
    el.voiceHint.textContent = '使用微软 Neural 在线音色，点击播放后将并发预加载全文语音再统一朗读。';
  }
}

// ---- Stats & Sentences ----

function updateStatsAndSentences() {
  const text = el.textInput.value;
  state.sentences = splitIntoSentences(text);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const estSec = Math.round((words / (150 * state.rate)) * 60);
  const mins = Math.floor(estSec / 60);
  const secs = estSec % 60;
  el.wordCount.textContent = `${words} 词`;
  el.sentenceCount.textContent = `${state.sentences.length} 句`;
  el.estTime.textContent = mins > 0 ? `预计 ${mins} 分 ${secs} 秒` : `预计 ${secs} 秒`;
  if (state.currentIndex >= state.sentences.length) state.currentIndex = 0;
  renderSentences();
  updateProgress();
}

function renderSentences() {
  el.sentencesContainer.innerHTML = '';
  if (state.sentences.length === 0) {
    const p = document.createElement('p');
    p.className = 'helper-text';
    p.textContent = '请先在"编辑文本"中输入英文内容或加载示例文章。';
    el.sentencesContainer.appendChild(p);
    return;
  }
  state.sentences.forEach((sentence, idx) => {
    const div = document.createElement('div');
    div.className = 'sentence-item' + (idx === state.currentIndex ? ' active' : '');
    div.dataset.index = String(idx);
    div.textContent = sentence;
    div.title = '点击从这一句开始朗读';
    div.addEventListener('click', () => jumpToSentence(idx));
    el.sentencesContainer.appendChild(div);
  });
}

function setActiveSentenceUI(index) {
  el.sentencesContainer.querySelectorAll('.sentence-item').forEach((item, i) => {
    item.classList.toggle('active', i === index);
    if (i === index) item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  updateProgress();
}

function updateProgress() {
  const total = state.sentences.length;
  const cur = total === 0 ? 0 : Math.min(state.currentIndex + 1, total);
  el.progressBar.style.width = total ? `${Math.round((cur / total) * 100)}%` : '0%';
  el.progressLabel.textContent = `${cur} / ${total}`;
}

function updatePlaybackUI(msg = '') {
  if (msg) {
    el.statusDot.className = 'status-dot playing';
    el.statusText.textContent = msg;
    el.visualizer.classList.remove('active');
    el.playIcon.classList.add('hidden');
    el.pauseIcon.classList.remove('hidden');
    el.playBtnText.textContent = '取消';
  } else if (state.isPlaying && !state.isPaused) {
    el.statusDot.className = 'status-dot playing';
    el.statusText.textContent = `正在朗读 (${state.currentIndex + 1}/${state.sentences.length})`;
    el.visualizer.classList.add('active');
    el.playIcon.classList.add('hidden');
    el.pauseIcon.classList.remove('hidden');
    el.playBtnText.textContent = '暂停朗读';
  } else if (state.isPaused) {
    el.statusDot.className = 'status-dot paused';
    el.statusText.textContent = '已暂停';
    el.visualizer.classList.remove('active');
    el.playIcon.classList.remove('hidden');
    el.pauseIcon.classList.add('hidden');
    el.playBtnText.textContent = '继续朗读';
  } else {
    el.statusDot.className = 'status-dot idle';
    el.statusText.textContent = '准备就绪';
    el.visualizer.classList.remove('active');
    el.playIcon.classList.remove('hidden');
    el.pauseIcon.classList.add('hidden');
    el.playBtnText.textContent = '开始朗读';
  }
}

function switchMode(mode) {
  state.mode = mode;
  const isRead = mode === 'read';
  if (isRead) updateStatsAndSentences();
  el.tabRead.classList.toggle('active', isRead);
  el.tabEdit.classList.toggle('active', !isRead);
  el.tabRead.setAttribute('aria-selected', String(isRead));
  el.tabEdit.setAttribute('aria-selected', String(!isRead));
  el.editView.classList.toggle('hidden', isRead);
  el.readView.classList.toggle('hidden', !isRead);
}

// ---- Kokoro Worker Batch Preload ----

function getKokoroWorker(i = 0) {
  if (!state.kokoroWorkers[i]) {
    state.kokoroWorkers[i] = new Worker('kokoro.worker.js', { type: 'module' });
  }
  return state.kokoroWorkers[i];
}

// 多线程并行生成：把句子按长度均衡分给 2-3 个 Worker 同时生成，
// 音质不变（仍是所选精度），全文等待时间大幅缩短。
function runKokoroParallel(items, { onModelProgress, onModelReady, onItem } = {}) {
  return new Promise((resolve, reject) => {
    const cores = navigator.hardwareConcurrency || 4;
    const laneCount = Math.max(1, Math.min(cores >= 8 ? 3 : 2, items.length));
    const batchId = ++state.batchId;
    // 按文本长度从长到短贪心分配，避免某个线程分到全是长句
    const lanes = Array.from({ length: laneCount }, () => ({ items: [], load: 0 }));
    [...items].sort((a, b) => b.text.length - a.text.length).forEach((it) => {
      const lane = lanes.reduce((m, l) => (l.load < m.load ? l : m), lanes[0]);
      lane.items.push(it); lane.load += it.text.length;
    });
    let doneTotal = 0, lanesDone = 0, settled = false;
    const failedItems = [];
    lanes.forEach((lane, i) => {
      if (lane.items.length === 0) { lanesDone++; return; }
      const worker = getKokoroWorker(i);
      worker.onmessage = (event) => {
        const msg = event.data;
        if (msg.batchId && msg.batchId !== batchId) return;
        if (settled) return;
        if (msg.type === 'model-progress') { if (onModelProgress) onModelProgress(msg); }
        else if (msg.type === 'model-ready') { if (onModelReady) onModelReady(msg); }
        else if (msg.type === 'item-ready') {
          setCached(msg.cacheKey, msg.blob);
          doneTotal++;
          if (onItem) onItem(doneTotal, items.length);
        } else if (msg.type === 'batch-done') {
          lanesDone++;
          if (lanesDone >= laneCount && !settled) {
            if (failedItems.length && !items._retried) {
              // 失败的句子单独重试一次，仍失败才报错，绝不静默跳过
              const retry = failedItems.splice(0);
              retry._retried = true;
              runKokoroParallel(retry, { onModelProgress, onModelReady })
                .then(() => { settled = true; resolve(); })
                .catch((e) => { settled = true; reject(e); });
            } else if (failedItems.length) {
              settled = true;
              reject(new Error(`第 ${failedItems[0].index + 1} 句生成失败，请检查该句内容后重试`));
            } else { settled = true; resolve(); }
          }
        } else if (msg.type === 'item-error') {
          failedItems.push(msg.item);
          doneTotal++;
          if (onItem) onItem(doneTotal, items.length);
        } else if (msg.type === 'error') {
          settled = true; reject(new Error(msg.error));
        }
      };
      worker.postMessage({
        type: 'generate-batch', batchId, items: lane.items,
        voice: state.selectedKokoroVoice, speed: state.rate, quality: state.kokoroQuality,
      });
    });
    if (lanesDone >= laneCount && !settled) { settled = true; resolve(); }
  });
}

function preloadKokoroAllThenPlay(startIndex = 0) {
  const myRunId = ++state.runId;
  const uncached = [];
  for (let i = startIndex; i < state.sentences.length; i++) {
    const raw = state.sentences[i];
    const key = cacheKey(raw);
    if (!state.audioCache.has(key)) {
      uncached.push({ index: i, text: normalizeTextForKokoro(raw), cacheKey: key });
    }
  }

  if (uncached.length === 0) {
    state.isPreloading = false;
    el.batchProgressBox.classList.add('hidden');
    playFromCache(myRunId);
    return;
  }

  state.isPreloading = true;

  el.batchProgressBox.classList.remove('hidden');
  el.batchProgressText.textContent = state.kokoroModelReady
    ? `正在并行生成全文 AI 语音 (0 / ${uncached.length} 句)...`
    : '正在加载无损 AI 模型（首次下载后自动缓存）...';
  el.batchProgressPct.textContent = '0%';
  el.batchProgressBar.style.width = '0%';
  updatePlaybackUI(`准备 AI 语音 (0/${uncached.length})...`);

  runKokoroParallel(uncached, {
    onModelProgress: (msg) => {
      if (myRunId !== state.runId) return;
      el.batchProgressText.textContent = `首次下载 ${msg.dtype.toUpperCase()} 模型中（之后自动缓存）...`;
      el.batchProgressPct.textContent = `${msg.pct}%`;
      el.batchProgressBar.style.width = `${msg.pct}%`;
    },
    onModelReady: () => {
      state.kokoroModelReady = true;
      renderVoiceOptions();
      if (myRunId !== state.runId) return;
      el.batchProgressText.textContent = `模型就绪，正在并行生成全文语音 (0 / ${uncached.length} 句)...`;
    },
    onItem: (done, total) => {
      if (myRunId !== state.runId) return;
      const pct = Math.round((done / total) * 100);
      el.batchProgressText.textContent = `正在并行生成全文语音 (${done} / ${total} 句)...`;
      el.batchProgressPct.textContent = `${pct}%`;
      el.batchProgressBar.style.width = `${pct}%`;
      updatePlaybackUI(`生成全文语音 (${done}/${total})...`);
    },
  }).then(() => {
    if (myRunId !== state.runId) return;
    state.isPreloading = false;
    el.batchProgressText.textContent = '全部语音已就绪，开始统一朗读！';
    el.batchProgressPct.textContent = '100%';
    el.batchProgressBar.style.width = '100%';
    setTimeout(() => el.batchProgressBox.classList.add('hidden'), 600);
    playFromCache(myRunId);
  }).catch((err) => {
    if (myRunId !== state.runId) return;
    state.isPreloading = false;
    el.batchProgressBox.classList.add('hidden');
    alert(`AI 语音生成失败：${err.message}`);
    stopPlayback();
  });
}

// ---- Edge Neural Batch Preload ----

async function fetchNeuralBlob(text) {
  const key = cacheKey(text);
  if (state.audioCache.has(key)) return state.audioCache.get(key);

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      voice: state.selectedNeuralVoice,
      rate: state.rate,
      pitch: state.pitch,
    }),
  });
  if (!res.ok) throw new Error(`TTS 服务返回 ${res.status}`);
  const blob = await res.blob();
  setCached(key, blob);
  return blob;
}

async function preloadNeuralAllThenPlay(startIndex = 0) {
  const myRunId = ++state.runId;
  const toLoad = [];
  for (let i = startIndex; i < state.sentences.length; i++) {
    if (!state.audioCache.has(cacheKey(state.sentences[i]))) {
      toLoad.push(i);
    }
  }

  if (toLoad.length === 0) {
    state.isPreloading = false;
    el.batchProgressBox.classList.add('hidden');
    playFromCache(myRunId);
    return;
  }

  state.isPreloading = true;
  const total = toLoad.length;
  el.batchProgressBox.classList.remove('hidden');
  el.batchProgressText.textContent = `正在预加载全文语音 (0 / ${total} 句)...`;
  el.batchProgressPct.textContent = '0%';
  el.batchProgressBar.style.width = '0%';
  updatePlaybackUI(`预加载全文语音 (0/${total})...`);

  let doneCount = 0;
  let nextIdx = 0;
  const CONCURRENCY = 4;

  async function worker() {
    while (nextIdx < toLoad.length) {
      if (myRunId !== state.runId) return;
      const sIdx = toLoad[nextIdx++];
      try {
        await fetchNeuralBlob(state.sentences[sIdx]);
      } catch (err) {
        console.warn(`Sentence ${sIdx} failed:`, err);
      }
      doneCount++;
      const pct = Math.round((doneCount / total) * 100);
      el.batchProgressText.textContent = `正在预加载全文语音 (${doneCount} / ${total} 句)...`;
      el.batchProgressPct.textContent = `${pct}%`;
      el.batchProgressBar.style.width = `${pct}%`;
      updatePlaybackUI(`预加载全文语音 (${doneCount}/${total})...`);
    }
  }

  const workers = [];
  for (let w = 0; w < Math.min(CONCURRENCY, toLoad.length); w++) workers.push(worker());
  await Promise.all(workers);

  // 失败的句子重试一次，避免播放时缺音频被跳过
  for (const sIdx of toLoad) {
    if (myRunId !== state.runId) return;
    if (!state.audioCache.has(cacheKey(state.sentences[sIdx]))) {
      try { await fetchNeuralBlob(state.sentences[sIdx]); } catch (err) { console.warn(`Sentence ${sIdx} retry failed:`, err); }
    }
  }

  if (myRunId !== state.runId) return;
  state.isPreloading = false;
  el.batchProgressBox.classList.add('hidden');
  playFromCache(myRunId);
}

// ---- Unified Playback ----

function preloadAllThenPlay(startIndex = 0) {
  state.isPlaying = true;
  state.isPaused = false;
  state.currentIndex = startIndex;
  switchMode('read');

  if (state.engine === 'kokoro') {
    preloadKokoroAllThenPlay(startIndex);
  } else {
    preloadNeuralAllThenPlay(startIndex);
  }
}

function clearTimersAndAudio() {
  if (state.pauseTimer) { clearTimeout(state.pauseTimer); state.pauseTimer = null; }
  if (state.currentAudio) { state.currentAudio.onended = null; state.currentAudio.onerror = null; state.currentAudio.pause(); state.currentAudio = null; }
}

function playFromCache(myRunId) {
  if (myRunId !== state.runId || !state.isPlaying || state.isPaused) return;
  const text = state.sentences[state.currentIndex];
  if (!text) { stopPlayback(); return; }

  setActiveSentenceUI(state.currentIndex);
  updatePlaybackUI();

  const blob = state.audioCache.get(cacheKey(text));
  if (!blob || blob.size < 1000) {
    // 缺音频/音频损坏：重新生成这一句，绝不直接跳到下一句
    if (blob) state.audioCache.delete(cacheKey(text));
    if (state._regenIndex === state.currentIndex && state._regenCount >= 2) {
      state.isPlaying = false;
      updatePlaybackUI(`第 ${state.currentIndex + 1} 句语音生成失败，已暂停，请检查该句后重试`);
      return;
    }
    state._regenCount = state._regenIndex === state.currentIndex ? (state._regenCount || 0) + 1 : 1;
    state._regenIndex = state.currentIndex;
    preloadAllThenPlay(state.currentIndex);
    return;
  }
  state._regenIndex = -1;
  state._regenCount = 0;

  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  state.currentAudio = audio;
  let advanced = false;
  const advance = () => {
    if (advanced) return; // onended/onerror 可能都触发，只前进一次
    advanced = true;
    URL.revokeObjectURL(url);
    if (state.currentAudio === audio) state.currentAudio = null;
    handleSentenceFinished(myRunId);
  };
  audio.onended = advance;
  audio.onerror = () => {
    // 音频解码失败：删掉坏缓存重新生成，而不是跳过
    state.audioCache.delete(cacheKey(text));
    if (advanced) return;
    advanced = true;
    URL.revokeObjectURL(url);
    if (state.currentAudio === audio) state.currentAudio = null;
    if (myRunId === state.runId && state.isPlaying && !state.isPaused) preloadAllThenPlay(state.currentIndex);
  };
  audio.play().catch(() => { /* 被暂停/打断时忽略，等待用户操作 */ });
}

function handleSentenceFinished(myRunId) {
  if (myRunId !== state.runId || !state.isPlaying || state.isPaused) return;
  if (state.currentIndex < state.sentences.length - 1) {
    state.currentIndex++;
    state.pauseTimer = setTimeout(() => {
      if (myRunId === state.runId && state.isPlaying && !state.isPaused) playFromCache(myRunId);
    }, state.pauseMs);
  } else if (state.loop) {
    state.currentIndex = 0;
    state.pauseTimer = setTimeout(() => {
      if (myRunId === state.runId && state.isPlaying && !state.isPaused) playFromCache(myRunId);
    }, Math.max(state.pauseMs, 500));
  } else {
    state.isPlaying = false;
    state.isPaused = false;
    updatePlaybackUI();
  }
}

function stopPlayback() {
  state.runId++;
  state.batchId++;
  state.isPreloading = false;
  state.kokoroWorkers.forEach((w) => w && w.postMessage({ type: 'cancel' }));
  clearTimersAndAudio();
  state.isPlaying = false;
  state.isPaused = false;
  state.currentIndex = 0;
  el.batchProgressBox.classList.add('hidden');
  setActiveSentenceUI(0);
  updatePlaybackUI();
}

function togglePlayPause() {
  if (state.sentences.length === 0) updateStatsAndSentences();
  if (state.sentences.length === 0) return;

  if (state.isPreloading) { stopPlayback(); return; }
  if (!state.isPlaying) { preloadAllThenPlay(state.currentIndex); return; }

  if (state.isPaused) {
    state.isPaused = false;
    if (state.currentAudio && !state.currentAudio.ended) state.currentAudio.play();
    else playFromCache(state.runId);
    updatePlaybackUI();
  } else {
    state.isPaused = true;
    if (state.pauseTimer) { clearTimeout(state.pauseTimer); state.pauseTimer = null; }
    if (state.currentAudio) state.currentAudio.pause();
    updatePlaybackUI();
  }
}

function jumpToSentence(index) {
  if (index < 0 || index >= state.sentences.length) return;
  clearTimersAndAudio();
  state.currentIndex = index;
  state.isPlaying = true;
  state.isPaused = false;
  switchMode('read');

  if (state.audioCache.has(cacheKey(state.sentences[index]))) {
    state.runId++;
    playFromCache(state.runId);
  } else {
    preloadAllThenPlay(index);
  }
}


// ---- Download full audio (MP3) ----

function setDownloadProgress(text, pct) {
  el.batchProgressBox.classList.remove('hidden');
  el.batchProgressText.textContent = text;
  el.batchProgressPct.textContent = `${pct}%`;
  el.batchProgressBar.style.width = `${pct}%`;
}

function generateMissingKokoro(uncached) {
  return runKokoroParallel(uncached, {
    onModelProgress: (msg) => setDownloadProgress(
      `首次下载 ${msg.dtype.toUpperCase()} 模型中（之后自动缓存）...`, msg.pct),
    onModelReady: () => { state.kokoroModelReady = true; renderVoiceOptions(); },
    onItem: (done, total) => setDownloadProgress(
      `正在并行生成全文语音 (${done} / ${total} 句)...`, Math.round((done / total) * 100)),
  });
}
async function ensureAllAudioForDownload() {
  const missing = [];
  state.sentences.forEach((raw, i) => {
    const key = cacheKey(raw);
    if (!state.audioCache.has(key)) missing.push({ index: i, text: raw, cacheKey: key });
  });
  if (missing.length === 0) return;
  if (state.engine === 'kokoro') {
    await generateMissingKokoro(missing.map(m => ({
      index: m.index, text: normalizeTextForKokoro(m.text), cacheKey: m.cacheKey,
    })));
  } else {
    let done = 0, next = 0;
    async function worker() {
      while (next < missing.length) {
        const m = missing[next++];
        await fetchNeuralBlob(m.text);
        done++;
        setDownloadProgress(`正在生成全文语音 (${done} / ${missing.length} 句)...`,
          Math.round((done / missing.length) * 100));
      }
    }
    await Promise.all(Array.from({ length: Math.min(4, missing.length) }, worker));
  }
}

function encodeWavFromPcm(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
  writeStr(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE'); writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  writeStr(36, 'data'); view.setUint32(40, samples.length * 2, true);
  let off = 44;
  for (let i = 0; i < samples.length; i++, off += 2) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(off, v < 0 ? v * 0x8000 : v * 0x7FFF, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

function encodeMp3FromPcm(samples, sampleRate) {
  const encoder = new lamejs.Mp3Encoder(1, sampleRate, 128);
  const parts = [];
  const chunk = 1152;
  for (let i = 0; i < samples.length; i += chunk) {
    const slice = samples.subarray(i, i + chunk);
    const int16 = new Int16Array(slice.length);
    for (let j = 0; j < slice.length; j++) {
      const v = Math.max(-1, Math.min(1, slice[j]));
      int16[j] = v < 0 ? v * 0x8000 : v * 0x7FFF;
    }
    const data = encoder.encodeBuffer(int16);
    if (data.length) parts.push(new Uint8Array(data));
  }
  const end = encoder.flush();
  if (end.length) parts.push(new Uint8Array(end));
  return new Blob(parts, { type: 'audio/mpeg' });
}

async function downloadFullAudio() {
  if (state.sentences.length === 0) updateStatsAndSentences();
  if (state.sentences.length === 0) { alert('请先输入英文文本。'); return; }
  const btn = el.downloadAudioBtn;
  btn.disabled = true;
  const oldText = btn.textContent;
  btn.textContent = '正在准备音频...';
  try {
    await ensureAllAudioForDownload();
    setDownloadProgress('正在拼接全文音频...', 100);
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buffers = [];
    for (const raw of state.sentences) {
      const blob = state.audioCache.get(cacheKey(raw));
      if (!blob) continue;
      buffers.push(await ctx.decodeAudioData(await blob.arrayBuffer()));
    }
    if (buffers.length === 0) throw new Error('没有可下载的语音，请先点播放生成一次。');
    const sampleRate = buffers[0].sampleRate;
    const pauseSamples = Math.round(sampleRate * state.pauseMs / 1000);
    const total = buffers.reduce((sum, b) => sum + b.length, 0) + pauseSamples * (buffers.length - 1);
    const merged = new Float32Array(total);
    let offset = 0;
    buffers.forEach((b, idx) => {
      const ch0 = b.getChannelData(0);
      if (b.numberOfChannels > 1) {
        const ch1 = b.getChannelData(1);
        for (let i = 0; i < b.length; i++) merged[offset + i] = (ch0[i] + ch1[i]) / 2;
      } else {
        merged.set(ch0, offset);
      }
      offset += b.length + (idx < buffers.length - 1 ? pauseSamples : 0);
    });
    await ctx.close();
    const useMp3 = typeof lamejs !== 'undefined';
    const outBlob = useMp3 ? encodeMp3FromPcm(merged, sampleRate) : encodeWavFromPcm(merged, sampleRate);
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const name = `voxflow-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.${useMp3 ? 'mp3' : 'wav'}`;
    const url = URL.createObjectURL(outBlob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setDownloadProgress('全文音频已下载！', 100);
    setTimeout(() => el.batchProgressBox.classList.add('hidden'), 1200);
  } catch (err) {
    console.error(err);
    el.batchProgressBox.classList.add('hidden');
    alert(`下载音频失败：${err.message || err}`);
  } finally {
    btn.disabled = false;
    btn.textContent = oldText;
  }
}

// ---- Preview ----

async function previewSelectedVoice() {
  stopPlayback();
  const sample = 'Hello! This is a natural voice preview. Let us read English together with warmth and clarity.';
  const key = cacheKey(sample);

  if (state.audioCache.has(key)) {
    const url = URL.createObjectURL(state.audioCache.get(key));
    const audio = new Audio(url);
    state.currentAudio = audio;
    audio.onended = () => URL.revokeObjectURL(url);
    await audio.play();
    return;
  }

  if (state.engine === 'kokoro') {
    const worker = getKokoroWorker(0);
    const batchId = ++state.batchId;
    el.previewVoiceBtn.textContent = 'AI 生成中...';
    el.batchProgressBox.classList.remove('hidden');
    el.batchProgressText.textContent = state.kokoroModelReady ? '生成试听语音中...' : '首次加载 AI 模型中...';
    el.batchProgressPct.textContent = '0%';
    el.batchProgressBar.style.width = '0%';

    worker.onmessage = async (event) => {
      const msg = event.data;
      if (msg.batchId && msg.batchId !== state.batchId) return;
      if (msg.type === 'model-progress') {
        el.batchProgressText.textContent = `首次下载 ${msg.dtype.toUpperCase()} 模型中...`;
        el.batchProgressPct.textContent = `${msg.pct}%`;
        el.batchProgressBar.style.width = `${msg.pct}%`;
      } else if (msg.type === 'model-ready') {
        state.kokoroModelReady = true;
        renderVoiceOptions();
      } else if (msg.type === 'item-ready') {
        setCached(msg.cacheKey, msg.blob);
        el.batchProgressBox.classList.add('hidden');
        el.previewVoiceBtn.textContent = '试听当前音色';
        const url = URL.createObjectURL(msg.blob);
        const audio = new Audio(url);
        state.currentAudio = audio;
        audio.onended = () => URL.revokeObjectURL(url);
        await audio.play();
      } else if (msg.type === 'error') {
        el.batchProgressBox.classList.add('hidden');
        el.previewVoiceBtn.textContent = '试听当前音色';
        alert(`AI 试听失败：${msg.error}`);
      }
    };

    worker.postMessage({
      type: 'generate-batch',
      batchId,
      items: [{ index: 0, text: normalizeTextForKokoro(sample), cacheKey: key }],
      voice: state.selectedKokoroVoice,
      speed: state.rate,
      quality: state.kokoroQuality,
    });
    return;
  }

  try {
    el.previewVoiceBtn.textContent = '加载中...';
    const blob = await fetchNeuralBlob(sample);
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    state.currentAudio = audio;
    audio.onended = () => URL.revokeObjectURL(url);
    await audio.play();
  } catch (err) {
    alert(`试听失败：${err.message}`);
  } finally {
    el.previewVoiceBtn.textContent = '试听当前音色';
  }
}

// ---- Theme & Persistence ----

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  el.themeIconSun.classList.toggle('hidden', theme === 'dark');
  el.themeIconMoon.classList.toggle('hidden', theme !== 'dark');
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    engine: state.engine,
    kokoroQuality: state.kokoroQuality,
    selectedKokoroVoice: state.selectedKokoroVoice,
    selectedNeuralVoice: state.selectedNeuralVoice,
    rate: state.rate,
    pitch: state.pitch,
    pauseMs: state.pauseMs,
    loop: state.loop,
    theme: state.theme,
    lastText: el.textInput.value,
  }));
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) { el.textInput.value = PRESETS.story; } else {
      const s = JSON.parse(raw);
      if (s.engine === 'kokoro' || s.engine === 'neural') state.engine = s.engine;
      if (s.kokoroQuality === 'fp32' || s.kokoroQuality === 'q8') state.kokoroQuality = s.kokoroQuality;
      if (s.selectedKokoroVoice) state.selectedKokoroVoice = s.selectedKokoroVoice;
      if (s.selectedNeuralVoice) state.selectedNeuralVoice = s.selectedNeuralVoice;
      if (typeof s.rate === 'number') state.rate = s.rate;
      if (typeof s.pitch === 'number') state.pitch = s.pitch;
      if (typeof s.pauseMs === 'number') state.pauseMs = s.pauseMs;
      if (typeof s.loop === 'boolean') state.loop = s.loop;
      if (s.theme) applyTheme(s.theme);
      el.textInput.value = (typeof s.lastText === 'string' && s.lastText.trim()) ? s.lastText : PRESETS.story;
    }
  } catch { el.textInput.value = PRESETS.story; }

  el.kokoroQualitySelect.value = state.kokoroQuality;
  el.rateSlider.value = String(state.rate);
  el.rateValue.textContent = `${state.rate.toFixed(2)}x`;
  el.pitchSlider.value = String(state.pitch);
  el.pitchValue.textContent = state.pitch.toFixed(2);
  el.pauseSlider.value = String(state.pauseMs);
  el.pauseValue.textContent = `${state.pauseMs} ms`;
  el.loopToggle.checked = state.loop;
  syncEngineUI();
}

function bindEvents() {
  el.tabEdit.addEventListener('click', () => switchMode('edit'));
  el.tabRead.addEventListener('click', () => switchMode('read'));

  el.engineKokoroBtn.addEventListener('click', () => {
    stopPlayback(); state.engine = 'kokoro'; syncEngineUI(); saveSettings();
  });
  el.engineNeuralBtn.addEventListener('click', () => {
    stopPlayback(); state.engine = 'neural'; syncEngineUI(); saveSettings();
  });
  el.kokoroQualitySelect.addEventListener('change', e => {
    stopPlayback(); state.kokoroQuality = e.target.value; state.kokoroModelReady = false; saveSettings();
  });

  el.textInput.addEventListener('input', () => { updateStatsAndSentences(); saveSettings(); });

  el.presetSelect.addEventListener('change', e => {
    const key = e.target.value;
    if (!key || !PRESETS[key]) return;
    stopPlayback();
    el.textInput.value = PRESETS[key];
    updateStatsAndSentences();
    saveSettings();
    e.target.value = '';
  });

  el.fileInput.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopPlayback();
    el.textInput.value = await file.text();
    updateStatsAndSentences();
    saveSettings();
    e.target.value = '';
  });

  el.editorPanel.addEventListener('dragover', e => { e.preventDefault(); el.editorPanel.classList.add('drag-over'); });
  el.editorPanel.addEventListener('dragleave', () => el.editorPanel.classList.remove('drag-over'));
  el.editorPanel.addEventListener('drop', async e => {
    e.preventDefault();
    el.editorPanel.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    stopPlayback();
    el.textInput.value = await file.text();
    updateStatsAndSentences();
    saveSettings();
  });

  el.clearTextBtn.addEventListener('click', () => {
    stopPlayback(); el.textInput.value = ''; updateStatsAndSentences(); saveSettings(); switchMode('edit');
  });

  el.playPauseBtn.addEventListener('click', togglePlayPause);
  el.stopBtn.addEventListener('click', stopPlayback);
  el.downloadAudioBtn.addEventListener('click', downloadFullAudio);
  el.prevBtn.addEventListener('click', () => jumpToSentence(Math.max(0, state.currentIndex - 1)));
  el.nextBtn.addEventListener('click', () => jumpToSentence(Math.min(state.sentences.length - 1, state.currentIndex + 1)));

  el.accentFilter.addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    el.accentFilter.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    state.accentFilter = btn.dataset.accent;
    renderVoiceOptions();
  });

  el.voiceSelect.addEventListener('change', e => {
    if (state.engine === 'kokoro') state.selectedKokoroVoice = e.target.value;
    else state.selectedNeuralVoice = e.target.value;
    saveSettings();
  });

  el.previewVoiceBtn.addEventListener('click', previewSelectedVoice);

  el.rateSlider.addEventListener('input', e => {
    state.rate = Number(e.target.value);
    el.rateValue.textContent = `${state.rate.toFixed(2)}x`;
    updateStatsAndSentences();
    saveSettings();
  });

  el.pitchSlider.addEventListener('input', e => {
    state.pitch = Number(e.target.value);
    el.pitchValue.textContent = state.pitch.toFixed(2);
    saveSettings();
  });

  el.pauseSlider.addEventListener('input', e => {
    state.pauseMs = Number(e.target.value);
    el.pauseValue.textContent = `${state.pauseMs} ms`;
    saveSettings();
  });

  el.loopToggle.addEventListener('change', e => { state.loop = e.target.checked; saveSettings(); });

  el.resetProsodyBtn.addEventListener('click', () => {
    state.rate = 1.0; state.pitch = 1.0; state.pauseMs = 0;
    el.rateSlider.value = '1.00'; el.rateValue.textContent = '1.00x';
    el.pitchSlider.value = '1.00'; el.pitchValue.textContent = '1.00';
    el.pauseSlider.value = '0'; el.pauseValue.textContent = '0 ms';
    updateStatsAndSentences();
    saveSettings();
  });

  if (el.updateBtn) el.updateBtn.addEventListener('click', async () => {
    const btn = el.updateBtn;
    btn.disabled = true;
    btn.textContent = '⟳ 正在检查更新...';
    try {
      const res = await fetch('/api/update', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `更新失败 (${res.status})`);
      if (!data.updated) {
        btn.textContent = '✓ 已是最新版';
        setTimeout(() => { btn.textContent = '⟳ 检查更新'; btn.disabled = false; }, 2500);
        return;
      }
      btn.textContent = '✓ 更新完成，正在重启...';
      // 等服务重启后自动刷新页面
      const wait = async () => {
        for (let i = 0; i < 30; i++) {
          await new Promise(r => setTimeout(r, 1000));
          try { const v = await fetch('/api/version', { cache: 'no-store' }); if (v.ok) break; } catch {}
        }
        location.reload();
      };
      wait();
    } catch (err) {
      btn.textContent = '⟳ 检查更新';
      btn.disabled = false;
      alert(`检查更新失败：${err.message}\n请确认网络能访问 GitHub 后重试。`);
    }
  });
  el.themeToggleBtn.addEventListener('click', () => { applyTheme(state.theme === 'dark' ? 'light' : 'dark'); saveSettings(); });

  document.addEventListener('keydown', e => {
    const tag = document.activeElement?.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); togglePlayPause(); }
    else if (e.code === 'ArrowLeft') jumpToSentence(Math.max(0, state.currentIndex - 1));
    else if (e.code === 'ArrowRight') jumpToSentence(Math.min(state.sentences.length - 1, state.currentIndex + 1));
  });
}

// ---- Init ----
loadSettings();
bindEvents();
updateStatsAndSentences();
