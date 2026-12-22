// VoxFlow 狸花猫陪读 · 小猫咪（精致版）
(function () {
  const style = document.createElement('style');
  style.textContent = `
  #voxCat{position:fixed;left:16px;bottom:10px;width:146px;height:166px;z-index:60;cursor:pointer;user-select:none;-webkit-user-select:none;transition:left 2.6s ease-in-out,bottom 2.6s ease-in-out}
  #voxCat img{position:absolute;bottom:0;left:50%;transform:translateX(-50%);max-width:100%;max-height:100%;filter:drop-shadow(0 10px 14px rgba(60,45,30,.28));transition:opacity .25s}
  #voxCat.listening img{animation:vcBob .62s ease-in-out infinite alternate}
  @keyframes vcBob{from{transform:translateX(-50%) translateY(0) rotate(-1.4deg)}to{transform:translateX(-50%) translateY(4px) rotate(1.4deg)}}
  #voxCat.celebrate img{animation:vcJump .48s ease-in-out 5 alternate}
  @keyframes vcJump{from{transform:translateX(-50%) translateY(0)}to{transform:translateX(-50%) translateY(-13px)}}
  #voxCat .heart{position:absolute;left:56%;top:2%;font-size:20px;color:#e2556b;opacity:0;pointer-events:none;z-index:2}
  #voxCat .heart.go{animation:vcHeart 1.1s ease-out}
  @keyframes vcHeart{0%{opacity:0;transform:translateY(8px) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translateY(-36px) scale(1.3) rotate(12deg)}}
  #voxCat .bubble{position:absolute;left:82%;bottom:78%;white-space:nowrap;background:#fffdf8;color:#5b4a38;border:1.5px solid #e7dcc9;border-radius:12px 12px 12px 3px;padding:5px 11px;font-size:13px;font-weight:600;box-shadow:0 4px 12px rgba(60,45,30,.16);opacity:0;transform:translateY(5px);transition:all .3s;pointer-events:none;z-index:2}
  #voxCat .bubble.show{opacity:1;transform:translateY(0)}
  #voxCat .zzz{position:absolute;right:8%;top:16%;font:700 18px Georgia,serif;color:#8a7a68;opacity:0;pointer-events:none}
  #voxCat.sleeping .zzz{animation:vcZ 2.4s ease-out infinite}
  @keyframes vcZ{0%{opacity:0;transform:translateY(8px)}35%{opacity:.95}100%{opacity:0;transform:translateY(-18px)}}
  #voxCat.eating img{animation:vcNibble .34s ease-in-out infinite alternate}
  @keyframes vcNibble{from{transform:translateX(-50%) translateY(0) rotate(-.8deg)}to{transform:translateX(-50%) translateY(3px) rotate(.8deg)}}
  #voxCat .feed{position:absolute;right:-6px;bottom:2px;z-index:3;border:1.5px solid #e7dcc9;background:#fffdf8;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:700;color:#8c5a2b;cursor:pointer;box-shadow:0 4px 10px rgba(60,45,30,.18)}
  #voxCat .feed:hover{transform:translateY(-1px)}
  @media(max-width:760px){#voxCat{width:104px;height:122px;left:8px;bottom:6px}}
  `;
  document.head.appendChild(style);

  const wrap = document.createElement('div');
  wrap.id = 'voxCat';
  wrap.title = '小猫咪陪读 · 点我一下';
  wrap.innerHTML = '<div class="bubble"></div><div class="heart">♥</div><div class="zzz">z</div><img alt="狸花猫陪读"><button class="feed" type="button" title="喂猫粮">🍚 喂猫粮</button>';
  document.body.appendChild(wrap);
  const img = wrap.querySelector('img');
  const bubble = wrap.querySelector('.bubble');
  const heart = wrap.querySelector('.heart');
  const SRC = { idle: 'cat-idle.png', listening: 'cat-listening.png', sleeping: 'cat-sleeping.png', celebrate: 'cat-celebrate.png', eating: 'cat-eating.png' };
  Object.values(SRC).forEach(s => { const i = new Image(); i.src = s; });
  let mode = '';
  function setMode(m) { if (mode !== m) { mode = m; img.src = SRC[m]; } }
  setMode('idle');

  let bubbleTimer = null;
  function say(text, ms) {
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), ms || 2600);
  }
  function meow() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine';
      const t = ctx.currentTime;
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.12);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.34);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.42);
      osc.onended = () => ctx.close();
    } catch (e) { /* 没声音也不耽误陪读 */ }
  }
  const lines = ['喵，陪你精听', '这一句读得真好', '吃饱睡好，天天开心', '别摸鱼啦，听下一句', '小小的幸福最珍贵'];
  wrap.addEventListener('click', () => {
    meow();
    heart.classList.remove('go'); void heart.offsetWidth; heart.classList.add('go');
    say(lines[Math.floor(Math.random() * lines.length)]);
  });

  let eatingUntil = 0;
  wrap.querySelector('.feed').addEventListener('click', (e) => {
    e.stopPropagation();
    eatingUntil = Date.now() + 6500;
    wrap.classList.add('eating');
    say('咔嚓咔嚓，真香！', 3000);
    setTimeout(() => { wrap.classList.remove('eating'); say('吃饱啦，继续精听', 2600); }, 6500);
  });
  // 调皮：偶尔溜达到英文区挡一下，再自己回来
  function wander() {
    const st = (typeof state !== 'undefined') ? state : null;
    if (!st || !st.isPlaying || Date.now() < eatingUntil) { setTimeout(wander, 20000); return; }
    const x = Math.round(window.innerWidth * (0.22 + Math.random() * 0.3));
    const y = Math.round(window.innerHeight * (0.3 + Math.random() * 0.25));
    wrap.style.left = x + 'px'; wrap.style.bottom = y + 'px';
    say('嘿嘿，挡一下', 2600);
    setTimeout(() => { wrap.style.left = ''; wrap.style.bottom = ''; }, 5200);
    setTimeout(wander, 50000 + Math.random() * 40000);
  }
  setTimeout(wander, 35000);
  let lastActivity = Date.now(), wasPlaying = false, celebrated = false, celebratingUntil = 0;
  setInterval(() => {
    const st = (typeof state !== 'undefined') ? state : null;
    const playing = !!(st && st.isPlaying && !st.isPaused);
    const preloading = !!(st && st.isPreloading);
    if (playing || preloading) lastActivity = Date.now();
    const sleeping = !playing && Date.now() - lastActivity > 90000;
    wrap.classList.toggle('listening', playing);
    wrap.classList.toggle('sleeping', sleeping);
    if (Date.now() < eatingUntil) setMode('eating');
    else if (Date.now() < celebratingUntil) setMode('celebrate');
    else if (playing || preloading) setMode('listening');
    else if (sleeping) setMode('sleeping');
    else setMode('idle');
    if (preloading && !wasPlaying) say('正在生成全文语音…');
    if (playing && !wasPlaying) { celebrated = false; say('开始精听啦'); }
    if (!playing && wasPlaying && st && st.sentences.length &&
        st.currentIndex >= st.sentences.length - 1 && !st.loop && !celebrated) {
      celebrated = true;
      celebratingUntil = Date.now() + 5200;
      wrap.classList.add('celebrate');
      say('吃饱睡好，天天开心', 5000);
      setTimeout(() => wrap.classList.remove('celebrate'), 5200);
    }
    wasPlaying = playing;
  }, 400);
  setTimeout(() => say('小猫咪来陪读啦'), 900);
})();
