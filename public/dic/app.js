/* Doctors Investing Club: comportamiento de la propuesta de diseño. Sin dependencias. */
(() => {
  'use strict';

  const d = document;
  const root = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => Array.from(r.querySelectorAll(s));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  let vw = innerWidth;
  let vh = innerHeight;
  let menuOpen = false;

  /* ------------------------------------------------------------------
     1. Grabado de billete que late (canvas del hero)
     ------------------------------------------------------------------ */
  function initGuilloche() {
    const cv = $('[data-guilloche]');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const hero = cv.parentElement;
    let W = 0, H = 0, N = 42, step = 6, mobile = false, ys = [];
    let raf = 0, inView = true;
    const t0 = performance.now();
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };

    const gauss = (x, w) => Math.exp(-(x * x) / (w * w));
    const ecg = (dx) => 0.1 * gauss(dx + 72, 16) - 0.16 * gauss(dx + 14, 5) + gauss(dx, 6.5) - 0.34 * gauss(dx - 13, 6) + 0.22 * gauss(dx - 80, 24);
    const centerY = (x) => {
      const u = x / W;
      return mobile ? H * (0.86 - 0.08 * u) : H * (1.1 - 0.84 * u);
    };

    function resize() {
      const r = hero.getBoundingClientRect();
      W = r.width;
      H = r.height;
      mobile = W < 700;
      const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      N = mobile ? 26 : 42;
      step = mobile ? 5 : 6;
      const cols = Math.ceil(W / step) + 2;
      ys = Array.from({ length: N }, () => new Float32Array(cols));
      ptr.x = ptr.tx = W * 0.6;
      ptr.y = ptr.ty = centerY(ptr.x);
    }

    function trace(arr, c0, c1) {
      ctx.beginPath();
      ctx.moveTo(c0 * step, arr[c0]);
      for (let c = c0 + 1; c <= c1; c++) ctx.lineTo(c * step, arr[c]);
    }

    function draw(now) {
      const t = (now - t0) / 1000;
      const intro = RM ? 1 : clamp(t / 1.8, 0, 1);
      const xMax = W * easeOut(intro);
      const spread = H * (mobile ? 0.16 : 0.22);
      const A = spread * 0.24;
      const cols = ys[0].length;
      const lastC = Math.min(cols - 1, Math.ceil(xMax / step) + 1);

      // latido: una onda P-QRS-T que recorre el grabado cada 3.2 s
      const P = 3.2;
      const ph = (t % P) / P;
      const pulseOn = !RM && t > 1.7;
      const px = lerp(-0.15 * W, 1.15 * W, ph / 0.62);
      const pAmp = -H * (mobile ? 0.07 : 0.085);

      if (!FINE || mobile) {
        ptr.tx = W * (0.5 + 0.38 * Math.sin(t * 0.31));
        ptr.ty = centerY(ptr.tx) + spread * 0.25 * Math.sin(t * 0.47);
        ptr.ton = RM ? 0 : 1;
      }
      ptr.x = lerp(ptr.x, ptr.tx, 0.08);
      ptr.y = lerp(ptr.y, ptr.ty, 0.08);
      ptr.on = lerp(ptr.on, ptr.ton, 0.05);
      const R = mobile ? 120 : 190;
      const R2 = R * R;

      for (let i = 0; i < N; i++) {
        const s = i / (N - 1) - 0.5;
        const phi = s * Math.PI * 1.7;
        const mid = 1 - Math.abs(s) * 1.2;
        const arr = ys[i];
        for (let c = 0; c <= lastC; c++) {
          const x = c * step;
          let y = centerY(x)
            + s * spread * (1 + 0.28 * Math.sin(x * 0.0021 + t * 0.21 + s * 2))
            + A * (0.58 * Math.sin(x * 0.0062 + phi + t * 0.45) + 0.42 * Math.sin(x * 0.0113 - phi - t * 0.3));
          if (pulseOn) y += pAmp * (0.55 + 0.45 * mid) * ecg(x - px);
          if (ptr.on > 0.01) {
            const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy;
            if (d2 < R2 * 4) y += Math.exp(-d2 / R2) * ptr.on * 34 * Math.tanh(dy / 38);
          }
          arr[c] = y;
        }
      }

      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = mobile ? 0.9 : 1;
      for (let i = 0; i < N; i++) {
        const s = Math.abs(i / (N - 1) - 0.5);
        const blue = i % 6 === 3;
        const a = (blue ? 0.46 : 0.32) * (1 - s * 1.1) + 0.06;
        ctx.strokeStyle = blue ? `rgba(110,160,255,${a.toFixed(3)})` : `rgba(216,178,106,${a.toFixed(3)})`;
        trace(ys[i], 0, lastC);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'lighter';
      const band = (x0, x1, style, lw) => {
        const c0 = clamp(Math.floor(x0 / step), 0, lastC);
        const c1 = clamp(Math.ceil(x1 / step), 0, lastC);
        if (c1 - c0 < 2) return;
        ctx.strokeStyle = style;
        ctx.lineWidth = lw;
        for (let i = 0; i < N; i++) { trace(ys[i], c0, c1); ctx.stroke(); }
      };
      if (pulseOn && px > -300 && px < W + 300) {
        const gr = ctx.createLinearGradient(px - 280, 0, px + 150, 0);
        gr.addColorStop(0, 'rgba(244,226,180,0)');
        gr.addColorStop(0.68, 'rgba(255,238,200,.5)');
        gr.addColorStop(0.85, 'rgba(255,250,235,.95)');
        gr.addColorStop(1, 'rgba(244,226,180,0)');
        band(px - 280, px + 150, gr, 1.2);
      }
      if (intro < 1) {
        const gr = ctx.createLinearGradient(xMax - 240, 0, xMax, 0);
        gr.addColorStop(0, 'rgba(169,200,255,0)');
        gr.addColorStop(1, 'rgba(230,240,255,.9)');
        band(xMax - 240, xMax, gr, 1.2);
      }
      if (ptr.on > 0.02) {
        const rg = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, R * 1.3);
        rg.addColorStop(0, `rgba(190,215,255,${(0.8 * ptr.on).toFixed(3)})`);
        rg.addColorStop(0.5, `rgba(76,141,255,${(0.28 * ptr.on).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(76,141,255,0)');
        band(ptr.x - R * 1.3, ptr.x + R * 1.3, rg, 1.1);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function loop(now) {
      raf = 0;
      if (!inView || d.hidden) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    }
    function kick() {
      if (RM) return;
      if (!raf && inView && !d.hidden) raf = requestAnimationFrame(loop);
    }

    resize();
    if (RM) draw(t0 + 2600);
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; kick(); }).observe(hero);
    d.addEventListener('visibilitychange', kick);
    let rt;
    addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        if (Math.abs(hero.offsetWidth - W) > 2 || Math.abs(hero.offsetHeight - H) > 80) {
          resize();
          if (RM) draw(t0 + 2600);
        }
      }, 160);
    });
    if (FINE) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        ptr.tx = e.clientX - r.left;
        ptr.ty = e.clientY - r.top;
        ptr.ton = 1;
      });
      hero.addEventListener('pointerleave', () => { ptr.ton = 0; });
    }
    kick();
  }

  /* ------------------------------------------------------------------
     2. Entrada del hero
     ------------------------------------------------------------------ */
  function initHero() {
    const h = $('[data-split]');
    if (h) {
      const text = h.textContent.trim();
      h.setAttribute('aria-label', text);
      h.innerHTML = text.split(/\s+/).map((w, i) =>
        `<span class="w" aria-hidden="true"><span class="w__i" style="--wi:${i}">${w}</span></span>`).join(' ');
    }
    const go = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));
    const fonts = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1400))]).then(go);
  }

  /* ------------------------------------------------------------------
     3. Manifiesto: las palabras se encienden al bajar
     ------------------------------------------------------------------ */
  function initManifesto() {
    const sec = $('[data-manifesto]');
    if (!sec) return null;
    const p = $('[data-words]', sec);
    const frag = d.createDocumentFragment();
    const words = [];
    const push = (text, gold) => {
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
        const s = d.createElement('span');
        s.className = gold ? 'mw mw--gold' : 'mw';
        s.textContent = part;
        frag.appendChild(s);
        words.push(s);
      });
    };
    Array.from(p.childNodes).forEach((n) => push(n.textContent, n.nodeType === 1));
    p.textContent = '';
    p.appendChild(frag);
    return { sec, words, path: $('.manifiesto__ecg path', sec), lit: -1 };
  }
  function updManifesto(m) {
    const r = m.sec.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 1.5) return;
    const total = Math.max(1, r.height - vh);
    const p = RM ? 1 : clamp((vh * 0.75 - r.top) / (total * 0.9 + vh * 0.25), 0, 1);
    const n = Math.round(p * m.words.length);
    if (n !== m.lit) {
      m.words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
      m.lit = n;
    }
    if (m.path) m.path.style.strokeDashoffset = (1 - clamp(p * 1.1, 0, 1)).toFixed(4);
  }

  /* ------------------------------------------------------------------
     4. Síntomas y monitor
     ------------------------------------------------------------------ */
  function initGauge() {
    const g = $('[data-gauge]');
    if (!g) return;
    const arc = $('.gauge__arc', g);
    const n = $('[data-gauge-n]', g);
    const v = $('[data-gauge-v]', g);
    const cta = $('[data-gauge-cta]', g);
    const btns = $$('.sx');
    const verdict = [
      'Toca los síntomas que reconozcas.',
      'Hay señales. Vale la pena revisarlo con calma.',
      'Tu patrimonio necesita una consulta de admisión.',
    ];
    btns.forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      const c = btns.filter((x) => x.getAttribute('aria-pressed') === 'true').length;
      const lvl = c === 0 ? 0 : c < 3 ? 1 : 2;
      g.dataset.level = String(lvl);
      n.textContent = String(c);
      v.textContent = verdict[lvl];
      arc.style.strokeDasharray = `${((c / btns.length) * 100).toFixed(2)} 100`;
      cta.hidden = c === 0;
      g.classList.remove('bump');
      void g.offsetWidth;
      g.classList.add('bump');
    }));
  }

  /* ------------------------------------------------------------------
     5. Un martes cualquiera
     ------------------------------------------------------------------ */
  function initDay() {
    const sec = $('#martes');
    if (!sec) return;
    const btns = $$('[data-day-btn]', sec);
    const ol = $('.day', sec);
    const spans = $$('[data-a]', ol);
    let timer;
    btns.forEach((b) => b.addEventListener('click', () => {
      const day = b.dataset.dayBtn;
      if (sec.dataset.day === day) return;
      sec.dataset.day = day;
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      ol.classList.add('is-swap');
      clearTimeout(timer);
      timer = setTimeout(() => {
        spans.forEach((s) => { s.textContent = day === 'miembro' ? s.dataset.b : s.dataset.a; });
        ol.classList.remove('is-swap');
      }, RM ? 0 : 260);
    }));
    const sw = $('.switch', sec);
    once(sw, () => sw.classList.add('is-hint'), 0.9);
  }

  /* ------------------------------------------------------------------
     6. Rosetas de grabado (sello, moneda, medallas)
     ------------------------------------------------------------------ */
  function rosePath(cx, cy, base, amp, k, phase, pts = 540) {
    let s = '';
    for (let i = 0; i <= pts; i++) {
      const th = (i / pts) * Math.PI * 2;
      const r = base + amp * Math.sin(k * th + phase);
      s += (i ? 'L' : 'M') + (cx + r * Math.cos(th)).toFixed(1) + ' ' + (cy + r * Math.sin(th)).toFixed(1);
    }
    return s + 'Z';
  }
  function roseMarkup(cx, cy, base, amp, k, copies, cls = '') {
    let out = '';
    for (let j = 0; j < copies; j++) {
      out += `<path${cls ? ` class="${cls}"` : ''} d="${rosePath(cx, cy, base, amp, k, (j / copies) * Math.PI * 2)}"/>`;
    }
    return out;
  }

  function initSeal() {
    const g = $('[data-rosette]');
    if (g) {
      g.innerHTML = roseMarkup(200, 200, 118, 30, 24, 6) + roseMarkup(200, 200, 88, 7, 48, 3, 'blue');
    }
    const tp = $('.seal__text textPath');
    if (tp) { tp.setAttribute('textLength', '1036'); tp.setAttribute('lengthAdjust', 'spacing'); }
  }

  function initCoin() {
    const ticks = $('[data-ticks]');
    if (!ticks) return;
    let html = '';
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const long = i % 15 === 0;
      const r1 = long ? 166 : 173;
      const r2 = 181;
      html += `<line${long ? ' class="long"' : ''} x1="${(200 + r1 * Math.cos(a)).toFixed(1)}" y1="${(200 + r1 * Math.sin(a)).toFixed(1)}" x2="${(200 + r2 * Math.cos(a)).toFixed(1)}" y2="${(200 + r2 * Math.sin(a)).toFixed(1)}"/>`;
    }
    ticks.innerHTML = html;
    const fm = $('.coin__fm');
    if (fm) {
      const g = d.createElementNS(NS, 'g');
      g.setAttribute('class', 'coin__rose');
      g.innerHTML = roseMarkup(200, 200, 92, 20, 16, 5);
      fm.parentNode.insertBefore(g, fm);
    }
    const tp = $('.coin__ring textPath');
    if (tp) { tp.setAttribute('textLength', '936'); tp.setAttribute('lengthAdjust', 'spacing'); }
  }

  /* ------------------------------------------------------------------
     7. Pasos fijados
     ------------------------------------------------------------------ */
  function initSteps() {
    const sec = $('[data-steps]');
    if (!sec) return null;
    const lens = $('.lens', sec);
    const arts = $$('.lens__art', sec);
    arts.forEach((a) => $$('path, circle', a).forEach((el) => el.setAttribute('pathLength', '1')));
    if (lens) lens.dataset.active = '0';
    arts.forEach((a, i) => a.classList.toggle('is-on', i === 0));
    return { sec, steps: $$('.step', sec), lens, arts, act: 0 };
  }
  function updSteps(s) {
    const r = s.sec.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 1.5) return;
    let act = 0;
    let lineP = 0;
    if (vw >= 900 && !RM) {
      const total = Math.max(1, r.height - vh);
      const p = clamp(-r.top / total, 0, 0.9999);
      act = Math.floor(p * 4);
      lineP = clamp((p * 4) / 3, 0, 1);
    } else {
      const mark = vh * 0.62;
      s.steps.forEach((st, i) => { if (st.getBoundingClientRect().top < mark) act = i; });
      const a = s.steps[0].getBoundingClientRect().top;
      const b = s.steps[s.steps.length - 1].getBoundingClientRect().top;
      lineP = clamp((mark - a) / Math.max(1, b - a), 0, 1);
    }
    s.sec.style.setProperty('--p', lineP.toFixed(4));
    if (act !== s.act) {
      s.steps.forEach((st, i) => {
        st.classList.toggle('is-on', i === act);
        st.classList.toggle('is-past', i < act);
      });
      if (s.lens) s.lens.dataset.active = String(act);
      s.arts.forEach((a, i) => a.classList.toggle('is-on', i === act));
      s.act = act;
    }
  }

  /* ------------------------------------------------------------------
     8. Perfiles
     ------------------------------------------------------------------ */
  const PROFILES = [
    {
      id: 'cirujano', chip: 'Cirujano', label: 'Cirujano de turismo médico',
      message: 'Tu flujo en dólares merece un destino que crezca.',
      who: 'Bariátrico, plástico u ortopedista que cobra en dólares.',
      pain: 'Mucho flujo, a veces en dólares, y efectivo acumulado sin un destino claro.',
      rx: 'Patrimonio en bienes raíces de Baja California, orden fiscal con especialistas y diversificación fuera del quirófano.',
    },
    {
      id: 'dentista', chip: 'Dentista', label: 'Dentista con clínica propia',
      message: 'Tu clínica no debería ser tu única inversión.',
      who: 'Dueño de clínica en Tijuana o Mexicali con paciente de Estados Unidos.',
      pain: 'Todo tu capital está metido en un solo negocio: tu clínica.',
      rx: 'Un segundo motor de patrimonio, y el bonus de marketing e IA para llenar tu agenda.',
    },
    {
      id: 'especialista', chip: 'Especialista', label: 'Especialista de hospital privado',
      message: 'Nosotros seleccionamos. Tú decides en una cena.',
      who: 'Cardiólogo, anestesiólogo, ginecólogo. Gana bien, cero tiempo.',
      pain: 'No tienes horas para investigar, comparar ni vigilar proyectos.',
      rx: 'Proyectos ya filtrados, números claros y reporte trimestral. Tu única tarea es decidir.',
    },
    {
      id: 'joven', chip: 'Médico joven', label: 'Médico joven en ascenso',
      message: 'Empieza tu patrimonio al mismo tiempo que tu práctica.',
      who: '30 a 40 años, recién terminaste la especialidad.',
      pain: 'Empiezas a ganar bien y no sabes por dónde empezar.',
      rx: 'Educación fiscal y patrimonial desde el inicio, y colegas que ya recorrieron el camino.',
    },
    {
      id: 'senior', chip: 'Médico senior', label: 'Médico senior cerca del retiro',
      message: 'Que operar sea una elección, no una obligación.',
      who: 'Más de 55 años, capital acumulado y familia en mente.',
      pain: 'Tu retiro depende de que sigas operando.',
      rx: 'Activos reales pensados para renta, retiro y legado para tus hijos.',
    },
  ];
  const GLYPHS = {
    cirujano: '<path d="M70 131 L104 97" stroke-width="5"/><path class="fill" d="M104 97 L131 70 Q137 76 132 83 L113 102 Z"/><path class="blue" d="M66 112 l10 10"/>',
    dentista: '<path class="fill" d="M80 77 C80 64 95 62 100 70 C105 62 120 64 120 77 C120 93 115 103 113 123 C112 133 104 133 103 123 L100 107 L97 123 C96 133 88 133 87 123 C85 103 80 93 80 77 Z"/><path class="blue" d="M90 76 c4 -4 8 -4 10 0"/>',
    especialista: '<path class="fill" d="M100 129 C76 113 68 99 72 87 C76 75 94 73 100 85 C106 73 124 75 128 87 C132 99 124 113 100 129 Z"/><path class="blue" d="M64 102 H83 L88 92 L94 113 L101 80 L107 106 L111 102 H136"/>',
    joven: '<path d="M100 133 V95"/><path class="fill" d="M100 109 C87 109 77 100 77 86 C91 86 100 95 100 109 Z"/><path class="fill" d="M100 99 C100 84 110 73 125 73 C125 88 115 99 100 99 Z"/><path class="blue" d="M78 133 H122"/>',
    senior: '<path d="M70 104 L100 77 L130 104"/><path class="fill" d="M79 98 V131 H121 V98"/><path d="M94 131 V114 H106 V131"/><path class="blue" d="M112 84 V74 H120 V91"/>',
  };
  function medalSVG(id) {
    return '<defs>'
      + '<linearGradient id="mf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8C6A30"/><stop offset=".4" stop-color="#F4E2B4"/><stop offset=".7" stop-color="#C9A158"/><stop offset="1" stop-color="#8C6A30"/></linearGradient>'
      + '<radialGradient id="mc" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#1A3A70"/><stop offset="1" stop-color="#060E1E"/></radialGradient>'
      + '</defs>'
      + '<circle cx="100" cy="100" r="97" fill="none" stroke="url(#mf)" stroke-width="1.5"/>'
      + '<circle cx="100" cy="100" r="91" fill="none" stroke="url(#mf)" stroke-width=".6" opacity=".6"/>'
      + `<g class="medal__rose">${roseMarkup(100, 100, 75, 11, 20, 4)}</g>`
      + '<circle cx="100" cy="100" r="58" fill="url(#mc)" stroke="url(#mf)" stroke-width="1.2"/>'
      + `<g class="medal__glyph">${GLYPHS[id] || ''}</g>`;
  }
  function initProfiles() {
    const tabs = $('[data-tabs]');
    const panel = $('[data-profile]');
    if (!tabs || !panel) return;
    PROFILES.forEach((p, i) => {
      const b = d.createElement('button');
      b.type = 'button';
      b.className = 'tab';
      b.id = `tab-${p.id}`;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'perfil-panel');
      b.setAttribute('aria-selected', String(i === 0));
      b.tabIndex = i === 0 ? 0 : -1;
      b.textContent = p.chip;
      tabs.appendChild(b);
    });
    const btns = $$('.tab', tabs);
    const medal = $('[data-medal]', panel);
    const field = (k) => $(`[data-p="${k}"]`, panel);
    const fill = (p) => {
      field('label').textContent = p.label;
      field('message').textContent = p.message;
      field('who').textContent = p.who;
      field('pain').textContent = p.pain;
      field('rx').textContent = p.rx;
      const cta = field('cta');
      cta.textContent = `Soy ${p.chip.toLowerCase()}: quiero mi consulta`;
      cta.dataset.perfil = p.id;
      medal.innerHTML = medalSVG(p.id);
      panel.setAttribute('aria-labelledby', `tab-${p.id}`);
    };
    let cur = 0;
    let timer;
    const select = (i, focus) => {
      if (i === cur) { if (focus) btns[i].focus(); return; }
      btns.forEach((b, j) => {
        b.setAttribute('aria-selected', String(j === i));
        b.tabIndex = j === i ? 0 : -1;
      });
      if (focus) btns[i].focus();
      if (tabs.scrollWidth > tabs.clientWidth) {
        tabs.scrollTo({ left: btns[i].offsetLeft - tabs.offsetLeft - 20, behavior: RM ? 'auto' : 'smooth' });
      }
      cur = i;
      panel.classList.add('is-out');
      clearTimeout(timer);
      timer = setTimeout(() => {
        fill(PROFILES[i]);
        panel.classList.remove('is-out');
      }, RM ? 0 : 260);
    };
    btns.forEach((b, i) => b.addEventListener('click', () => select(i, false)));
    tabs.addEventListener('keydown', (e) => {
      const k = e.key;
      let n = null;
      if (k === 'ArrowRight') n = (cur + 1) % btns.length;
      else if (k === 'ArrowLeft') n = (cur - 1 + btns.length) % btns.length;
      else if (k === 'Home') n = 0;
      else if (k === 'End') n = btns.length - 1;
      if (n !== null) { e.preventDefault(); select(n, true); }
    });
    fill(PROFILES[0]);
  }

  /* ------------------------------------------------------------------
     9. Tarjeta de miembro
     ------------------------------------------------------------------ */
  function initCard() {
    const stage = $('[data-card]');
    if (!stage) return null;
    const c = { stage, card: $('.mcard', stage), px: 0, py: 0, tpx: 0, tpy: 0 };
    if (FINE && !RM) {
      stage.addEventListener('pointermove', (e) => {
        const r = c.card.getBoundingClientRect();
        c.tpx = clamp((e.clientX - r.left) / r.width - 0.5, -0.6, 0.6);
        c.tpy = clamp((e.clientY - r.top) / r.height - 0.5, -0.6, 0.6);
        tick();
      });
      stage.addEventListener('pointerleave', () => { c.tpx = 0; c.tpy = 0; tick(); });
    }
    return c;
  }
  function updCard(c) {
    const r = c.stage.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return false;
    const e = RM ? 1 : easeOut(clamp((vh - r.top) / (vh * 0.85), 0, 1));
    const k = 1 - e;
    c.px = lerp(c.px, c.tpx, 0.14);
    c.py = lerp(c.py, c.tpy, 0.14);
    const ry = -32 * k + c.px * 18;
    const rx = 16 * k - c.py * 14;
    c.card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    c.card.style.setProperty('--sx', `${(-42 + e * 46 + c.px * 36).toFixed(1)}%`);
    return Math.abs(c.px - c.tpx) > 0.002 || Math.abs(c.py - c.tpy) > 0.002;
  }

  /* ------------------------------------------------------------------
     10. Hemiciclo de la Generación Fundadora
     ------------------------------------------------------------------ */
  function initHemi() {
    const fig = $('[data-hemi]');
    if (!fig) return;
    const svg = $('[data-seats]', fig);
    const rows = [{ n: 8, r: 92 }, { n: 10, r: 132 }, { n: 12, r: 172 }];
    const cx = 200, cy = 206;
    const seats = [];
    rows.forEach((row, ri) => {
      for (let k = 0; k < row.n; k++) {
        const a = Math.PI + ((k + 0.5) / row.n) * Math.PI;
        seats.push({ x: cx + row.r * Math.cos(a), y: cy + row.r * Math.sin(a), a, you: ri === 0 && k === 4 });
      }
    });
    seats.sort((p, q) => p.a - q.a);
    let html = '';
    let you = null;
    seats.forEach((s, i) => {
      html += `<circle class="seat${s.you ? ' seat--you' : ''}" cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="10" style="--d:${i}"/>`;
      if (s.you) you = s;
    });
    if (you) {
      html += `<circle class="seat-ring" cx="${you.x.toFixed(1)}" cy="${you.y.toFixed(1)}" r="10"/>`;
      html += `<text class="seat-label" x="${you.x.toFixed(1)}" y="${(you.y - 22).toFixed(1)}" text-anchor="middle">Tu lugar</text>`;
    }
    svg.innerHTML = html;
    once(fig, () => fig.classList.add('is-in'), 0.45);
  }

  /* ------------------------------------------------------------------
     11. Formulario de admisión (en la propuesta no envía nada)
     ------------------------------------------------------------------ */
  function initForm() {
    const form = $('[data-form]');
    if (!form) return;
    const steps = $$('.fstep', form);
    const label = $('[data-step-label]', form);
    const back = $('[data-back]', form);
    const next = $('[data-next]', form);
    const send = $('[data-send]', form);
    const nav = $('[data-form-nav]', form);
    const fine = $('[data-form-fine]', form);
    const head = $('.form__head', form);
    let at = 1;

    // Enlace de invitación de un miembro (?ref=CODIGO): se recuerda y llena "¿Quién te invitó?".
    try {
      const ref = new URLSearchParams(location.search).get('ref');
      if (ref && /^[A-Z0-9-]{3,24}$/i.test(ref)) localStorage.setItem('dic_ref', ref.toUpperCase());
      const guardado = localStorage.getItem('dic_ref');
      if (guardado && form.elements.invito && !form.elements.invito.value) form.elements.invito.value = `Código ${guardado}`;
    } catch (e) { /* almacenamiento no disponible */ }

    $$('.chips', form).forEach((group) => {
      $$('.chip', group).forEach((c) => { if (!c.hasAttribute('aria-pressed')) c.setAttribute('aria-pressed', 'false'); });
      group.addEventListener('click', (e) => {
        const c = e.target.closest('.chip');
        if (!c) return;
        const was = c.classList.contains('is-on');
        $$('.chip', group).forEach((x) => { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
        if (!(was && group.dataset.group === 'horario')) {
          c.classList.add('is-on');
          c.setAttribute('aria-pressed', 'true');
        }
        const err = $(`[data-err="${group.dataset.group}"]`, form);
        if (err) err.hidden = true;
      });
    });
    const pick = (group, v) => {
      const c = $(`.chips[data-group="${group}"] .chip[data-v="${v}"]`, form);
      if (!c) return;
      $$(`.chips[data-group="${group}"] .chip`, form).forEach((x) => { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      c.classList.add('is-on');
      c.setAttribute('aria-pressed', 'true');
    };
    const val = (g) => {
      const c = $(`.chips[data-group="${g}"] .chip.is-on`, form);
      return c ? c.dataset.v : '';
    };
    const err = (k, bad) => {
      const e = $(`[data-err="${k}"]`, form);
      if (e) e.hidden = !bad;
      return !bad;
    };
    const show = (n, moved) => {
      at = n;
      form.dataset.at = String(n);
      steps.forEach((s) => s.classList.toggle('is-on', Number(s.dataset.fstep) === n));
      label.textContent = `Paso ${n} de 3`;
      back.hidden = n === 1;
      next.hidden = n === 3;
      send.hidden = n !== 3;
      if (moved) {
        const lg = $(`.fstep[data-fstep="${n}"] legend`, form);
        if (lg) { lg.tabIndex = -1; lg.focus({ preventScroll: true }); }
        const top = form.getBoundingClientRect().top;
        if (top < 70) scrollBy({ top: top - 90, behavior: RM ? 'auto' : 'smooth' });
      }
    };
    const check = (n) => {
      if (n === 1) return err('perfil', !val('perfil'));
      if (n === 2) {
        const okName = err('nombre', form.elements.nombre.value.trim().length < 3);
        const digits = form.elements.whatsapp.value.replace(/\D/g, '');
        const okWa = err('whatsapp', digits.length !== 10);
        if (!okName) form.elements.nombre.focus();
        else if (!okWa) form.elements.whatsapp.focus();
        return okName && okWa;
      }
      if (n === 3) return err('acepta', !form.elements.acepta.checked);
      return true;
    };
    next.addEventListener('click', () => { if (check(at)) show(at + 1, true); });
    back.addEventListener('click', () => show(at - 1, true));
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && at < 3) {
        e.preventDefault();
        next.click();
      }
    });
    form.elements.nombre.addEventListener('input', () => err('nombre', false));
    form.elements.whatsapp.addEventListener('input', () => err('whatsapp', false));
    form.elements.acepta.addEventListener('change', () => err('acepta', false));
    const started = Date.now();
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!check(3)) return;
      const el = form.elements;
      const perfilChip = $('.chips[data-group="perfil"] .chip.is-on', form);
      const eventId = `dic-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      send.classList.add('sending');
      send.textContent = 'Enviando…';
      err('server', false);
      try {
        const res = await fetch('/api/solicitud', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            perfil: val('perfil'), perfilLabel: perfilChip ? perfilChip.textContent.trim() : '',
            interes: val('interes'), horario: val('horario'),
            nombre: el.nombre.value, especialidad: el.especialidad.value, ciudad: el.ciudad.value,
            lada: el.lada.value, whatsapp: el.whatsapp.value, correo: el.correo.value,
            cedula: el.cedula.value, invito: el.invito.value, acepta: el.acepta.checked,
            website: el.website.value, elapsed: Date.now() - started, eventId,
            page: location.href, referrer: d.referrer,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) throw new Error(json.error || 'No pudimos enviar tu solicitud.');
        if (window.fbq) window.fbq('track', 'Lead', { content_name: 'consulta_admision', perfil: val('perfil') }, { eventID: eventId });
      } catch (ex) {
        const s = $('[data-err="server"]', form);
        s.textContent = `${ex.message} Intenta de nuevo o escríbele a Fran por WhatsApp.`;
        s.hidden = false;
        send.classList.remove('sending');
        send.textContent = 'Enviar mi solicitud';
        return;
      }
      const parts = el.nombre.value.trim().split(/\s+/);
      const first = /^dra?\.?$/i.test(parts[0]) && parts[1] ? `${parts[0]} ${parts[1]}` : parts[0];
      $('[data-first]', form).textContent = first ? `, ${first}` : '';
      steps.forEach((s) => s.classList.remove('is-on'));
      $('.fdone', form).classList.add('is-on');
      nav.hidden = true;
      fine.hidden = true;
      head.hidden = true;
      form.dataset.at = '4';
    });
    d.addEventListener('click', (e) => {
      const a = e.target.closest('[data-interest], [data-perfil]');
      if (!a) return;
      if (a.dataset.interest) pick('interes', a.dataset.interest);
      if (a.dataset.perfil) pick('perfil', a.dataset.perfil);
    });
    show(1, false);
  }

  /* ------------------------------------------------------------------
     12. Menú, cabecera, barra móvil, navegación activa
     ------------------------------------------------------------------ */
  function initMenu() {
    const menu = $('[data-menu]');
    const open = $('[data-menu-open]');
    if (!menu || !open) return;
    const close = $('[data-menu-close]', menu);
    let timer;
    const set = (on) => {
      clearTimeout(timer);
      menuOpen = on;
      open.setAttribute('aria-expanded', String(on));
      if (on) {
        menu.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
        d.body.style.overflow = 'hidden';
        close.focus();
      } else {
        menu.classList.remove('is-open');
        d.body.style.overflow = '';
        timer = setTimeout(() => { menu.hidden = true; }, RM ? 0 : 420);
        open.focus({ preventScroll: true });
      }
    };
    open.addEventListener('click', () => set(true));
    close.addEventListener('click', () => set(false));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) set(false); });
  }

  const top = $('[data-top]');
  let lastY = scrollY;
  function updTop() {
    if (!top) return;
    const y = scrollY;
    top.classList.toggle('is-scrolled', y > 24);
    if (Math.abs(y - lastY) > 6) {
      top.classList.toggle('is-hidden', y > lastY && y > vh * 0.9 && !menuOpen);
      lastY = y;
    }
  }

  const mbar = $('[data-mbar]');
  let barOn = false;
  let blockBar = false;
  function updBar() {
    if (!mbar) return;
    const on = scrollY > vh * 0.8 && !blockBar;
    if (on === barOn) return;
    barOn = on;
    mbar.classList.toggle('is-on', on);
    mbar.setAttribute('aria-hidden', String(!on));
    $$('a', mbar).forEach((a) => { a.tabIndex = on ? 0 : -1; });
  }
  function initBarWatch() {
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      blockBar = seen.size > 0;
      updBar();
    });
    ['#admision', '.foot'].forEach((s) => { const el = $(s); if (el) io.observe(el); });
  }

  function initNavSpy() {
    const links = $$('.top__nav a');
    const map = new Map();
    links.forEach((a) => {
      const el = d.getElementById(a.getAttribute('href').slice(1));
      if (el) map.set(el, a);
    });
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const a = map.get(e.target);
        links.forEach((l) => l.classList.toggle('is-here', l === a));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, el) => io.observe(el));
  }

  const litEls = $$('.reqs li, .mini li, .day li, .agenda li, .perks li, .pillars li');
  function updLit() {
    const mark = vh * 0.72;
    litEls.forEach((el) => { el.classList.toggle('is-lit', RM || el.getBoundingClientRect().top < mark); });
  }

  /* utilidades */
  function once(el, fn, threshold = 0.3) {
    if (!el) return;
    if (RM || !('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { fn(); io.disconnect(); } });
    }, { threshold });
    io.observe(el);
  }

  /* ------------------------------------------------------------------
     Bucle de scroll
     ------------------------------------------------------------------ */
  let man = null, stp = null, card = null, ticking = false;
  function frame() {
    ticking = false;
    updTop();
    if (man) updManifesto(man);
    if (stp) updSteps(stp);
    const more = card ? updCard(card) : false;
    updBar();
    updLit();
    if (more) tick();
  }
  function tick() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  /* arranque */
  initHero();
  initGuilloche();
  man = initManifesto();
  initGauge();
  initDay();
  initSeal();
  stp = initSteps();
  initProfiles();
  card = initCard();
  initCoin();
  initHemi();
  initForm();
  initMenu();
  initBarWatch();
  initNavSpy();
  once($('.ticket'), () => $('.ticket').classList.add('is-in'), 0.15);
  once($('.stairs'), () => $('.stairs').classList.add('is-in'), 0.35);
  once($('[data-close]'), () => $('[data-close]').classList.add('is-in'), 0.3);

  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', () => { vw = innerWidth; vh = innerHeight; tick(); });
  tick();
})();
