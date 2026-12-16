// Species page interactions. No editing needed: everything is driven by the page's HTML.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const pressed = (group, btn) => group.forEach(b => b.setAttribute('aria-pressed', b === btn));

  /* ---------- Listen: audio + live spectrogram ---------- */
  const cv = $('#cv');
  if (cv) {
    const cx = cv.getContext('2d');
    const audios = $$('audio[data-audio]');
    const playBtn = $('#play');
    let cur = 0, rate = 1, ac, an, raf;
    const sources = new Map();
    const bg = '#2e2a45';

    const idle = () => {
      cx.fillStyle = bg; cx.fillRect(0, 0, cv.width, cv.height);
      cx.strokeStyle = '#3f3a5c'; cx.lineWidth = 1;
      for (let k = 1; k < 8; k++) { const y = cv.height - k / 8 * cv.height; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(cv.width, y); cx.stroke(); }
      cx.fillStyle = '#b8b2d6'; cx.font = '24px Figtree, sans-serif';
      cx.fillText('▶', 40, 50);
    };
    idle();

    const ensureGraph = a => {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (!an) { an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; an.minDecibels = -75; an.maxDecibels = -20; an.connect(ac.destination); }
      if (!sources.has(a)) { const s = ac.createMediaElementSource(a); s.connect(an); sources.set(a, s); }
    };

    const draw = () => {
      const bins = new Uint8Array(an.frequencyBinCount);
      const top = Math.floor(8000 / (ac.sampleRate / 2) * bins.length);
      const h = cv.height, w = cv.width, step = 3;
      const tick = () => {
        an.getByteFrequencyData(bins);
        cx.drawImage(cv, step, 0, w - step, h, 0, 0, w - step, h);
        for (let y = 0; y < h; y++) {
          const v = bins[Math.floor((h - y) / h * top)];
          cx.fillStyle = v > 70 ? `hsl(${340 - v / 4} 85% ${Math.min(88, 35 + v / 5)}%)` : bg;
          cx.fillRect(w - step, y, step, 1);
        }
        raf = requestAnimationFrame(tick);
      };
      cancelAnimationFrame(raf); cx.fillStyle = bg; cx.fillRect(0, 0, w, h); tick();
    };

    const stop = () => { audios.forEach(a => { a.pause(); a.currentTime = 0; }); cancelAnimationFrame(raf); playBtn.textContent = playBtn.dataset.play; };

    playBtn.addEventListener('click', async () => {
      const a = audios[cur];
      if (!a.paused) { stop(); return; }
      stop();
      try {
        ensureGraph(a); await ac.resume();
        a.playbackRate = rate; a.preservesPitch = false;
        await a.play(); playBtn.textContent = playBtn.dataset.pause; draw();
      } catch (e) { playBtn.textContent = playBtn.dataset.play; }
    });
    audios.forEach(a => a.addEventListener('ended', () => setTimeout(stop, 600)));

    const typeBtns = $$('[data-sound]');
    typeBtns.forEach(b => b.addEventListener('click', () => {
      stop(); cur = +b.dataset.sound; pressed(typeBtns, b);
      $$('[data-desc]').forEach(d => d.hidden = d.dataset.desc != cur); idle();
    }));
    const rateBtns = $$('[data-rate]');
    rateBtns.forEach(b => b.addEventListener('click', () => { stop(); rate = +b.dataset.rate; pressed(rateBtns, b); }));
  }

  /* ---------- Quiz sound buttons (plain playback) ---------- */
  let qAudio;
  $$('[data-qsound]').forEach(b => b.addEventListener('click', () => {
    if (qAudio) qAudio.pause();
    qAudio = new Audio(b.dataset.qsound); qAudio.play().catch(() => {});
  }));

  /* ---------- Gallery ---------- */
  const gal = $('#gal');
  if (gal) {
    const step = d => { const f = gal.children[0]; gal.scrollBy({ left: d * (f.getBoundingClientRect().width + 16), behavior: 'smooth' }); };
    $('#gp')?.addEventListener('click', () => step(-1));
    $('#gn')?.addEventListener('click', () => step(1));
    gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  }

  /* ---------- Where and when: highlight this month ---------- */
  const now = new Date().getMonth();
  const cells = $$(`.cell[data-m="${now}"]`);
  cells.forEach(c => c.classList.add('now'));
  const nowtxt = $('#nowtxt');
  if (nowtxt) {
    const months = nowtxt.dataset.months.split(',');
    const here = cells.filter(c => c.dataset.status).map(c => `${c.dataset.status}: ${c.dataset.region}`);
    nowtxt.textContent = nowtxt.dataset.label.replace('%s', months[now]) + ' ' + (here.length ? here.join(' · ') : nowtxt.dataset.none);
  }

  /* ---------- GBIF map (only when a GBIF taxon key is set) ---------- */
  const mapEl = $('#map');
  if (mapEl && window.L) {
    const map = L.map(mapEl, { scrollWheelZoom: false }).setView([20, 80], 3);
    L.tileLayer('https://tile.gbif.org/3857/omt/{z}/{x}/{y}@1x.png?style=gbif-light', { attribution: '© OpenStreetMap contributors, © OpenMapTiles, GBIF.org', maxZoom: 10 }).addTo(map);
    L.tileLayer(`https://api.gbif.org/v2/map/occurrence/density/{z}/{x}/{y}@1x.png?style=purpleYellow.point&taxonKey=${encodeURIComponent(mapEl.dataset.taxon)}`, { maxZoom: 10 }).addTo(map);
  }

  /* ---------- Fun-fact flip cards ---------- */
  $$('.flip').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));

  /* ---------- Quiz ---------- */
  const score = $('#score');
  if (score) {
    let pts = 0, done = 0; const total = +score.dataset.total;
    $$('.q').forEach(q => {
      const ans = +q.dataset.answer, opts = $$('[data-opt]', q);
      opts.forEach(b => b.addEventListener('click', () => {
        if (q.dataset.done) return; q.dataset.done = 1; done++;
        const ok = +b.dataset.opt === ans; if (ok) pts++;
        b.classList.add(ok ? 'ok' : 'no'); opts[ans]?.classList.add('ok');
        $('.why', q).textContent = `${ok ? q.dataset.ok : q.dataset.no} ${q.dataset.why}`;
        score.textContent = `${pts} / ${total}` + (done === total ? ' · ' + (pts === total ? score.dataset.all : score.dataset.some) : '');
      }));
    });
  }

  /* ---------- Collection stamps ---------- */
  const art = $('#species');
  const got = new Set(store.get('bm_collect', []));
  if (art?.dataset.code) { got.add(art.dataset.code); store.set('bm_collect', [...got]); }
  const stamps = $$('#stamps .st');
  stamps.forEach(s => s.classList.toggle('got', got.has(s.dataset.code)));
  const cnt = $('#cnt');
  if (cnt) cnt.textContent = `${stamps.filter(s => got.has(s.dataset.code)).length} / ${stamps.length}`;

  /* ---------- Copy link ---------- */
  const copy = $('#copy');
  copy?.addEventListener('click', async () => {
    const out = $('#copied');
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) { await navigator.share({ title: document.title, url }); return; }
      await navigator.clipboard.writeText(url); out.textContent = copy.dataset.ok;
    } catch (e) { if (e.name !== 'AbortError') out.textContent = copy.dataset.fail; }
  });
})();
