// Background artwork: a slow constellation network. Points drift and link up when they pass close,
// and small pulses of light travel from point to point along the links. Denser toward the right,
// away from the headline. Runs only while visible; a still frame if reduced motion is on.
(() => {
  // Phone menu closes when a link in it is chosen (every page)
  document.querySelectorAll('.mnav-panel a').forEach(a => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));

  const hosts = [...document.querySelectorAll('[data-flow]')];
  if (!hosts.length || !window.CanvasRenderingContext2D) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LEVELS = 6;

  // A soft glow, drawn once per colour and stamped for hubs and pulses
  const sprite = (rgb, core) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, core); r.addColorStop(.18, `rgba(${rgb},.85)`); r.addColorStop(.5, `rgba(${rgb},.22)`); r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
  };

  function constellation(host) {
    const k = Math.max(.2, Math.min(1, +host.dataset.flow || 1));
    host.style.setProperty('--wx', ((+host.dataset.waist || .6) * 100).toFixed(1) + '%');
    const cv = document.createElement('canvas');
    cv.className = 'flow'; cv.setAttribute('aria-hidden', 'true');
    host.prepend(cv);
    const ctx = cv.getContext('2d');
    const A = .72 + .28 * k;
    // Colours come from CSS so light and dark bands can share the artwork
    const cs = getComputedStyle(host), css = (n, d) => cs.getPropertyValue(n).trim() || d;
    const NET = css('--net', '120,160,255'), NODE_A = +css('--net-node', '.9'), LINK_A = +css('--net-link', '.46');
    const light = NET !== '120,160,255';
    const hubSprite = sprite(css('--net-glow', '150,205,255'), light ? `rgba(${css('--net-glow', '59,91,253')},.9)` : 'rgba(225,240,255,1)');
    const pulseSprite = sprite(css('--net-pulse', '150,205,255'), light ? `rgba(${css('--net-pulse', '22,182,201')},1)` : 'rgba(225,240,255,1)');
    const linkStyle = Array.from({ length: LEVELS }, (_, i) => `rgba(${NET},${(((i + 1) / LEVELS) * LINK_A * A).toFixed(3)})`);
    let W = 0, H = 0, D = 150, P = [], Q = [], raf = 0, on = false, last = 0, mx = -1e4, my = -1e4;
    let seed = 20261203; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    const spawn = () => ({
      x: W < 700 ? rnd() * W : W * (.12 + .88 * Math.sqrt(rnd())), y: rnd() * H,
      vx: (rnd() - .5) * .28, vy: (rnd() - .5) * .28, hub: rnd() < .07, tw: rnd() * 6.28,
    });
    const near = (i, not) => {
      let pick = -1, n = 0;
      for (let j = 0; j < P.length; j++) {
        if (j === i || j === not) continue;
        const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
        if (d < D * .95 && rnd() < 1 / ++n) pick = j;   // random neighbour among those in reach
      }
      return pick;
    };
    const startPulse = q => {
      q.i = (rnd() * P.length) | 0; q.j = near(q.i, -1); q.k = 0;
      if (q.j < 0) q.i = -1;
    };

    function size() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const reseed = Math.abs(w - W) > 40 || Math.abs(h - H) > 120 || !P.length;
      W = w; H = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      D = Math.max(95, Math.min(175, Math.min(W, H) * .21));
      if (reseed) {
        const n = Math.round(Math.min(340, W * H / 4300) * (.65 + .35 * k) * (W < 700 ? .8 : 1));
        P = Array.from({ length: n }, spawn);
        Q = Array.from({ length: Math.round(4 + 7 * k) }, () => { const q = {}; startPulse(q); if (q.i >= 0) q.k = rnd(); return q; });
      }
      draw();
    }

    function step(dt) {
      for (const p of P) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 0 || p.x > W) { p.vx *= -1; p.x = Math.max(0, Math.min(W, p.x)); }
        if (p.y < 0 || p.y > H) { p.vy *= -1; p.y = Math.max(0, Math.min(H, p.y)); }
      }
      for (const q of Q) {
        if (q.i < 0) { startPulse(q); continue; }
        const a = P[q.i], b = P[q.j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > D * 1.15) { startPulse(q); continue; }
        q.k += 1.5 * dt / Math.max(d, 1);
        if (q.k >= 1) { const nx = near(q.j, q.i); q.i = q.j; q.k = 0; if (nx < 0) startPulse(q); else q.j = nx; }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      // Links, batched into a few strengths so each frame is only a handful of strokes
      const paths = Array.from({ length: LEVELS }, () => new Path2D());
      const n = P.length, D2 = D * D;
      for (let i = 0; i < n; i++) {
        const a = P[i];
        for (let j = i + 1; j < n; j++) {
          const b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 >= D2) continue;
          const lv = Math.min(LEVELS - 1, ((1 - Math.sqrt(d2) / D) * LEVELS) | 0);
          paths[lv].moveTo(a.x, a.y); paths[lv].lineTo(b.x, b.y);
        }
      }
      for (let l = 0; l < LEVELS; l++) { ctx.strokeStyle = linkStyle[l]; ctx.stroke(paths[l]); }
      // The pointer joins the network
      if (mx > -1e3) {
        ctx.strokeStyle = `rgba(${NET},${(LINK_A * .85 * A).toFixed(3)})`; ctx.beginPath();
        for (const p of P) if (Math.hypot(p.x - mx, p.y - my) < D * 1.1) { ctx.moveTo(mx, my); ctx.lineTo(p.x, p.y); }
        ctx.stroke();
      }
      // Points, with a few larger hubs that glow
      ctx.fillStyle = light ? `rgba(${NET},${(NODE_A * A).toFixed(3)})` : `rgba(195,214,255,${(NODE_A * A).toFixed(3)})`; ctx.beginPath();
      for (const p of P) { if (p.hub) continue; ctx.moveTo(p.x + 1.6, p.y); ctx.arc(p.x, p.y, 1.6, 0, 6.283); }
      ctx.fill();
      const now = performance.now() * .0015;
      for (const p of P) {
        if (!p.hub) continue;
        const s = 18 + 4 * Math.sin(now + p.tw);
        ctx.globalAlpha = (light ? .35 : .55) * A; ctx.drawImage(hubSprite, p.x - s / 2, p.y - s / 2, s, s); ctx.globalAlpha = 1;
        ctx.fillStyle = light ? `rgba(${NET},.9)` : 'rgba(225,236,255,.95)'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.3, 0, 6.283); ctx.fill();
      }
      // Pulses travelling along links, lighting the link they are on
      for (const q of Q) {
        if (q.i < 0) continue;
        const a = P[q.i], b = P[q.j], x = a.x + (b.x - a.x) * q.k, y = a.y + (b.y - a.y) * q.k;
        ctx.strokeStyle = light ? `rgba(${css('--net-pulse', '22,182,201')},${(.6 * A).toFixed(3)})` : `rgba(150,210,255,${(.55 * A).toFixed(3)})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1;
        ctx.drawImage(pulseSprite, x - 14, y - 14, 28, 28);
      }
    }

    function frame(t) {
      raf = 0; if (!on) return;
      const dt = Math.min(2.5, last ? (t - last) / 16.67 : 1); last = t;
      step(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    const play = () => { if (still || raf || !on || document.hidden) return; last = 0; raf = requestAnimationFrame(frame); };

    size();
    if (still) return;
    const seen = new IntersectionObserver(es => { on = es[0].isIntersecting; on ? play() : (cancelAnimationFrame(raf), raf = 0); });
    seen.observe(host);
    document.addEventListener('visibilitychange', play);
    let rt; const sizer = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(size, 150); }); sizer.observe(host);
    host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    host.addEventListener('pointerleave', () => { mx = my = -1e4; });
  }
  hosts.forEach(constellation);
})();
