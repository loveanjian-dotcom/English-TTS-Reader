// VoxFlow 狸花猫陪读 · 小猫咪
(function () {
  const style = document.createElement('style');
  style.textContent = `
  #voxCat{position:fixed;left:18px;bottom:14px;width:132px;z-index:60;cursor:pointer;user-select:none;-webkit-user-select:none;filter:drop-shadow(0 10px 16px rgba(60,45,30,.25))}
  #voxCat svg{width:100%;height:auto;display:block;overflow:visible}
  #voxCat .bob{transform-origin:100px 150px}
  #voxCat.listening .bob{animation:vcBob .62s ease-in-out infinite alternate}
  @keyframes vcBob{from{transform:translateY(0) rotate(-1.2deg)}to{transform:translateY(3px) rotate(1.2deg)}}
  #voxCat .tail{transform-origin:148px 150px;animation:vcTail 2.6s ease-in-out infinite alternate}
  #voxCat.listening .tail{animation-duration:.8s}
  @keyframes vcTail{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
  #voxCat .pawR{transform-origin:128px 158px}
  #voxCat.listening .pawR{animation:vcTap .62s ease-in-out infinite alternate}
  @keyframes vcTap{from{transform:translateY(0)}to{transform:translateY(-7px) rotate(-6deg)}}
  #voxCat .lid{transform-origin:100px 78px;transform:scaleY(0);animation:vcBlink 4.6s infinite}
  @keyframes vcBlink{0%,92%,100%{transform:scaleY(0)}95%,97%{transform:scaleY(1)}}
  #voxCat.sleeping .lid{animation:none;transform:scaleY(1)}
  #voxCat .earL{transform-origin:58px 42px;animation:vcEar 5.5s infinite}
  @keyframes vcEar{0%,88%,100%{transform:rotate(0)}91%{transform:rotate(-9deg)}94%{transform:rotate(4deg)}}
  #voxCat .zzz{opacity:0;font:700 17px Georgia,serif;fill:#8a7a68}
  #voxCat.sleeping .zzz{animation:vcZ 2.4s ease-out infinite}
  @keyframes vcZ{0%{opacity:0;transform:translateY(6px)}35%{opacity:.95}100%{opacity:0;transform:translateY(-16px)}}
  #voxCat .sign{opacity:0;transform:translateY(8px);transition:all .45s cubic-bezier(.2,1.6,.4,1)}
  #voxCat.celebrate .sign{opacity:1;transform:translateY(0)}
  #voxCat.celebrate .bob{animation:vcJump .5s ease-in-out 4 alternate}
  @keyframes vcJump{from{transform:translateY(0)}to{transform:translateY(-11px)}}
  #voxCat .heart{position:absolute;left:52%;top:6%;font-size:19px;color:#e2556b;opacity:0;pointer-events:none}
  #voxCat .heart.go{animation:vcHeart 1.1s ease-out}
  @keyframes vcHeart{0%{opacity:0;transform:translateY(8px) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translateY(-34px) scale(1.25) rotate(12deg)}}
  #voxCat .bubble{position:absolute;left:88%;bottom:74%;white-space:nowrap;background:#fffdf8;color:#5b4a38;border:1.5px solid #e7dcc9;border-radius:12px 12px 12px 3px;padding:5px 10px;font-size:12.5px;font-weight:600;box-shadow:0 4px 12px rgba(60,45,30,.16);opacity:0;transform:translateY(5px);transition:all .3s;pointer-events:none}
  #voxCat .bubble.show{opacity:1;transform:translateY(0)}
  @media(max-width:760px){#voxCat{width:92px;left:10px;bottom:10px}}
  `;
  document.head.appendChild(style);

  const wrap = document.createElement('div');
  wrap.id = 'voxCat';
  wrap.title = '小猫咪陪读 · 点我一下';
  wrap.innerHTML = `
  <div class="bubble"></div><div class="heart">♥</div>
  <svg viewBox="0 0 200 190" aria-label="狸花猫陪读">
    <defs>
      <linearGradient id="vcFur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#a98a6d"/><stop offset=".55" stop-color="#96755a"/><stop offset="1" stop-color="#7d5f47"/>
      </linearGradient>
      <linearGradient id="vcCream" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fdf6ea"/><stop offset="1" stop-color="#f3e4cb"/>
      </linearGradient>
      <radialGradient id="vcEye" cx=".38" cy=".32" r=".85">
        <stop offset="0" stop-color="#b7d98a"/><stop offset=".55" stop-color="#6f9e4a"/><stop offset="1" stop-color="#3c6128"/>
      </radialGradient>
    </defs>
    <ellipse cx="100" cy="178" rx="56" ry="8" fill="rgba(60,45,30,.18)"/>
    <g class="tail">
      <path d="M146 152 C 182 148 190 112 172 88" fill="none" stroke="#8a6a50" stroke-width="17" stroke-linecap="round"/>
      <path d="M178 122 l-13 5 M184 104 l-14 3 M176 90 l-12 7" stroke="#4c3826" stroke-width="6" stroke-linecap="round"/>
      <circle cx="171" cy="87" r="9" fill="#5d4630"/>
    </g>
    <g class="bob">
      <path d="M52 176 C48 132 62 108 100 108 C138 108 152 132 148 176 Z" fill="url(#vcFur)"/>
      <path d="M76 176 C76 146 86 128 100 128 C114 128 124 146 124 176 Z" fill="url(#vcCream)"/>
      <path d="M60 132 q10 6 20 2 M140 132 q-10 6-20 2 M64 150 q9 5 17 1 M136 150 q-9 5-17 1" stroke="#4c3826" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
      <g class="earL">
        <path d="M54 58 L44 14 L84 34 Z" fill="url(#vcFur)"/>
        <path d="M57 50 L51 26 L74 38 Z" fill="#e8a7a0"/>
      </g>
      <path d="M146 58 L156 14 L116 34 Z" fill="url(#vcFur)"/>
      <path d="M143 50 L149 26 L126 38 Z" fill="#e8a7a0"/>
      <ellipse cx="100" cy="76" rx="52" ry="46" fill="url(#vcFur)"/>
      <path d="M82 36 q3 12 0 22 M100 32 q0 13 0 24 M118 36 q-3 12 0 22" stroke="#4c3826" stroke-width="5.5" fill="none" stroke-linecap="round"/>
      <path d="M52 66 q11 3 18 10 M148 66 q-11 3-18 10 M54 92 q10-1 17-6 M146 92 q-10-1-17-6" stroke="#4c3826" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="100" cy="98" rx="27" ry="20" fill="url(#vcCream)"/>
      <ellipse cx="76" cy="76" rx="10.5" ry="12" fill="url(#vcEye)"/>
      <ellipse cx="124" cy="76" rx="10.5" ry="12" fill="url(#vcEye)"/>
      <ellipse cx="76" cy="76" rx="3.4" ry="9" fill="#1d140d"/>
      <ellipse cx="124" cy="76" rx="3.4" ry="9" fill="#1d140d"/>
      <circle cx="72.5" cy="70" r="3" fill="#fff"/><circle cx="120.5" cy="70" r="3" fill="#fff"/>
      <g class="lid">
        <ellipse cx="76" cy="76" rx="11.5" ry="13" fill="#96755a"/>
        <ellipse cx="124" cy="76" rx="11.5" ry="13" fill="#96755a"/>
        <path d="M66 78 q10 6 20 0 M114 78 q10 6 20 0" stroke="#4c3826" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      </g>
      <path d="M93 94 h14 l-7 8 Z" fill="#d96a72"/>
      <path d="M100 102 q0 6-8 6 M100 102 q0 6 8 6" stroke="#7a4a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g stroke="#fff8ec" stroke-width="2.2" stroke-linecap="round" opacity=".95">
        <path d="M62 94 L26 88 M63 102 L28 104 M138 94 L174 88 M137 102 L172 104"/>
      </g>
      <ellipse cx="66" cy="172" rx="17" ry="10" fill="url(#vcCream)"/>
      <path d="M58 166 v7 M66 165 v8 M74 166 v7" stroke="#c9a98a" stroke-width="2.6" stroke-linecap="round"/>
      <g class="pawR">
        <ellipse cx="134" cy="172" rx="17" ry="10" fill="url(#vcCream)"/>
        <path d="M126 166 v7 M134 165 v8 M142 166 v7" stroke="#c9a98a" stroke-width="2.6" stroke-linecap="round"/>
      </g>
      <g class="sign">
        <rect x="118" y="96" width="78" height="46" rx="7" fill="#fffdf6" stroke="#d9c6a5" stroke-width="2"/>
        <text x="157" y="116" text-anchor="middle" font-size="13.5" font-weight="700" fill="#8c2f2f" font-family="Georgia,'Songti SC',serif">吃饱睡好</text>
        <text x="157" y="134" text-anchor="middle" font-size="13.5" font-weight="700" fill="#8c2f2f" font-family="Georgia,'Songti SC',serif">天天开心</text>
        <path d="M128 140 L118 158" stroke="#a98a6d" stroke-width="5" stroke-linecap="round"/>
      </g>
    </g>
    <text class="zzz" x="150" y="42">z</text>
    <text class="zzz" x="164" y="28" style="animation-delay:.8s">z</text>
  </svg>`;
  document.body.appendChild(wrap);

  const bubble = wrap.querySelector('.bubble');
  const heart = wrap.querySelector('.heart');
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

  let lastActivity = Date.now(), wasPlaying = false, celebrated = false;
  setInterval(() => {
    const st = (typeof state !== 'undefined') ? state : null;
    const playing = !!(st && st.isPlaying && !st.isPaused);
    const preloading = !!(st && st.isPreloading);
    if (playing || preloading) lastActivity = Date.now();
    wrap.classList.toggle('listening', playing);
    wrap.classList.toggle('sleeping', !playing && Date.now() - lastActivity > 90000);
    if (preloading && !wasPlaying) say('正在生成全文语音…');
    if (playing && !wasPlaying) { celebrated = false; say('开始精听啦'); }
    if (!playing && wasPlaying && st && st.sentences.length &&
        st.currentIndex >= st.sentences.length - 1 && !st.loop && !celebrated) {
      celebrated = true;
      wrap.classList.add('celebrate');
      say('读完啦，辛苦了', 4200);
      setTimeout(() => wrap.classList.remove('celebrate'), 5200);
    }
    wasPlaying = playing;
  }, 400);

  setTimeout(() => say('小猫咪来陪读啦'), 900);
})();
