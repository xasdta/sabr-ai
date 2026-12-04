// Background artwork: raw data drifts in loosely from the left, gathers into one bright stream,
// and leaves on the right as ordered, glowing ribbons. Runs only while visible; a still frame if reduced motion is on.
(() => {
  // Phone menu closes when a link in it is chosen (every page)
  document.querySelectorAll('.mnav-panel a').forEach(a => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));

  const hosts = [...document.querySelectorAll('[data-flow]')];
  if (!hosts.length || !window.CanvasRenderingContext2D) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LANES = 13;
  const CHAOS = [[128, 150, 196], [168, 186, 224], [226, 182, 104], [96, 200, 214]];
  const ORDER = [[86, 124, 255], [142, 173, 255], [96, 212, 255], [236, 243, 255]];
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  function flow(host) {
    const k = Math.max(.2, Math.min(1, +host.dataset.flow || 1));
    const waist = +host.dataset.waist || .5;
    host.style.setProperty('--wx', (waist * 100).toFixed(1) + '%');
    const cv = document.createElement('canvas');
    cv.className = 'flow'; cv.setAttribute('aria-hidden', 'true');
    host.prepend(cv);
    const ctx = cv.getContext('2d');
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
    const A = .62 + .38 * k;
    // Buckets by phase (dust / gathering / ordered) x colour x depth (far, near), plus bright pulses
    const B = [];
    const bucket = (s, w) => { B.push({ s, w, p: [] }); return B.length - 1; };
    const dust = [0, 1].map(z => CHAOS.map((c, i) => bucket(rgba(c, (i === 2 ? .55 : .42) * A * (z ? 1 : .5)), z ? 1.7 : 1.2)));
    const mid = [0, 1].map(z => ORDER.map(c => bucket(rgba(c, .30 * A * (z ? 1 : .5)), z ? 1.1 : .8)));
    const ord = [0, 1].map(z => ORDER.map(c => bucket(rgba(c, .5 * A * (z ? 1 : .45)), z ? 1.35 : .9)));
    const PULSE = bucket('rgba(226,236,255,.95)', 2.4);
    let W = 0, H = 0, P = [], t = Math.random() * 100, raf = 0, on = false, last = 0, mx = -1e4, my = -1e4;

    const spawn = (anyX) => ({
      x: anyX ? Math.random() * W : -6 - Math.random() * W * .06,
      y: Math.random() * H,
      lane: (Math.random() * LANES) | 0, j: (Math.random() - .5) * 2,
      ph: Math.random() * 6.283, sp: .75 + Math.random() * .6,
      z: Math.random() < .42 ? 0 : 1,
      cc: Math.random() < .1 ? 2 : Math.random() < .12 ? 3 : (Math.random() * 2) | 0, oc: (r => r < .42 ? 0 : r < .72 ? 1 : r < .93 ? 2 : 3)(Math.random()),
      hot: Math.random() < .022, vx: 0, vy: 0,
    });

    function size() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const reseed = Math.abs(w - W) > 40 || Math.abs(h - H) > 120 || !P.length;
      W = w; H = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round';
      if (reseed) {
        const lite = W < 700 || (navigator.hardwareConcurrency || 8) <= 4;
        const n = Math.round(Math.min(2600, W * H / 460) * k * (lite ? .5 : 1));
        P = Array.from({ length: n }, () => spawn(true));
      }
      warm(still ? 260 : 90);
    }

    function laneY(p) {
      const u = p.x / W, d = Math.abs(u - waist);
      const spread = H * (.022 + .44 * Math.pow(Math.min(1, d * 2.1), 1.2)) * (p.z ? 1 : 1.22);
      const off = (p.lane - (LANES - 1) / 2) / ((LANES - 1) / 2);
      const wave = Math.sin(p.x * .0038 + t * .55 + p.lane * .8) * H * .034 * Math.min(1, d * 3.2);
      return H * (.5 + (p.z ? 0 : .015)) + off * spread + wave + p.j * (2 + 5 * d);
    }

    function step(dt) {
      for (const b of B) b.p.length = 0;
      for (const p of P) {
        const u = p.x / W, o = ss(waist - .34, waist - .02, u), zs = p.z ? 1 : .62;
        const a = (Math.sin(p.x * .0031 + t * .14) + Math.cos(p.y * .0043 - t * .12) + Math.sin((p.x + p.y) * .0022 + p.ph)) * 1.7;
        let vx = (Math.cos(a) * .55 + .95) * (1 - o) + (1.35 + .7 * p.sp) * (p.hot ? 2.6 : 1) * o;
        let vy = Math.sin(a) * .55 * (1 - o) + (laneY(p) - p.y) * .07 * o;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 25600) { const d = Math.sqrt(d2) + .01, f = (1 - d / 160) * 3; vx += dx / d * f * .5; vy += dy / d * f; }
        vx *= zs; vy *= zs;
        p.vx = vx; p.vy = vy; p.o = o;
        p.x += vx * dt; p.y += vy * dt;
        if (p.x > W + 20 || p.y < -60 || p.y > H + 60 || p.x < -W * .2) { Object.assign(p, spawn(false)); continue; }
        const b = p.hot && o > .55 ? PULSE : o < .35 ? dust[p.z][p.cc] : o < .8 ? mid[p.z][p.oc] : ord[p.z][p.oc];
        B[b].p.push(p);
      }
    }

    function draw() {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.13)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const b of B) {
        if (!b.p.length) continue;
        ctx.strokeStyle = b.s; ctx.lineWidth = b.w; ctx.beginPath();
        for (const p of b.p) {
          const L = p.hot ? 14 : .4 + p.o * 9;      // dust = points, ordered = long light streaks
          ctx.moveTo(p.x - p.vx * L, p.y - p.vy * L); ctx.lineTo(p.x + .01, p.y);
        }
        ctx.stroke();
      }
    }

    function warm(n) { for (let i = 0; i < n; i++) { t += .016; step(1); draw(); } }

    function frame(now) {
      raf = 0; if (!on) return;
      const dt = Math.min(2.2, last ? (now - last) / 16.67 : 1); last = now;
      t += .016 * dt; step(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    const play = () => { if (still || raf || !on || document.hidden) return; last = 0; raf = requestAnimationFrame(frame); };

    size();
    if (still) return;
    new IntersectionObserver(es => { on = es[0].isIntersecting; on ? play() : (cancelAnimationFrame(raf), raf = 0); }).observe(host);
    document.addEventListener('visibilitychange', play);
    let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(size, 150); }).observe(host);
    host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    host.addEventListener('pointerleave', () => { mx = my = -1e4; });
  }
  hosts.forEach(flow);
})();
