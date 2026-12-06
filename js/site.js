/* SGL v3 — menu, header, reveals, motion graphics, 4Cs tabs, cursor, loupe and depth layers.
   Pages read fully without this file; motion only runs when the visitor allows it. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduce) root.classList.add('motion');
  const raf = (fn) => requestAnimationFrame(fn);

  /* ---- header: a hairline and a smaller logo once the page moves ---- */
  const head = document.querySelector('[data-masthead]');
  const onScroll = () => head && head.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- mobile menu ---- */
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  if (toggle && menu) {
    const set = (open) => { toggle.setAttribute('aria-expanded', String(open)); menu.hidden = !open; };
    toggle.addEventListener('click', () => set(menu.hidden));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); toggle.focus(); } });
    matchMedia('(min-width: 901px)').addEventListener('change', (e) => e.matches && set(false));
  }

  /* ---- statement: split into words so they can light up as it scrolls through ---- */
  document.querySelectorAll('[data-words]').forEach((el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    const words = [...el.querySelectorAll('.w')];
    if (reduce) { words.forEach((w) => w.classList.add('on')); return; }
    const update = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    };
    addEventListener('scroll', () => raf(update), { passive: true }); update();
  });

  /* ---- SVG line lengths for the drawing motion graphics ---- */
  document.querySelectorAll('.draw').forEach((svg) => {
    svg.querySelectorAll('path, line, polygon, circle').forEach((s, i) => {
      try { s.style.setProperty('--len', Math.ceil(s.getTotalLength())); } catch (e) { /* not drawable */ }
      if (!s.style.getPropertyValue('--d')) s.style.setProperty('--d', `${Math.min(i * 0.04, 1.2)}s`);
    });
  });

  /* ---- scale bars: stagger index ---- */
  document.querySelectorAll('.scale__bar').forEach((bar) => [...bar.children].forEach((s, i) => s.style.setProperty('--i', i)));

  /* ---- reveal once on scroll ---- */
  const targets = document.querySelectorAll('[data-reveal], [data-unmask], .draw, .scale');
  if (reduce || !('IntersectionObserver' in window)) targets.forEach((t) => t.classList.add('in'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    targets.forEach((t) => io.observe(t));
  }
  // staggered groups: children of [data-stagger] get rising delays
  document.querySelectorAll('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--d', `${i * 0.09}s`)));
  addEventListener('load', () => root.classList.add('loaded'));
  setTimeout(() => root.classList.add('loaded'), 1200);

  /* ---- 4Cs tabs (WAI-ARIA tabs: arrows, Home, End) ---- */
  document.querySelectorAll('[data-tabs]').forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const select = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(x.getAttribute('aria-controls'));
        panel.hidden = !on;
        if (on) panel.querySelectorAll('.scale').forEach((s) => { s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); });
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault(); select(tabs[(k + tabs.length) % tabs.length], true);
      });
    });
  });

  /* ---- article contents: mark the section being read ---- */
  const toc = document.querySelector('[data-toc]');
  if (toc && 'IntersectionObserver' in window) {
    const links = [...toc.querySelectorAll('a')];
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io2 = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { links.forEach((a) => a.classList.remove('is-active')); const a = map.get(e.target.id); if (a) a.classList.add('is-active'); }
    }), { rootMargin: '-30% 0px -60% 0px' });
    map.forEach((_, id) => { const h = document.getElementById(id); if (h) io2.observe(h); });
  }

  if (reduce) return;

  /* ---- photographs drift a little inside their frames ---- */
  const drift = [...document.querySelectorAll('[data-parallax]')];
  if (drift.length) {
    const tick = () => drift.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = `translate3d(0, ${(p * -6).toFixed(2)}%, 0)`;
    });
    addEventListener('scroll', () => raf(tick), { passive: true }); tick();
  }

  if (!fine) return;

  /* ---- cursor: a dot and a ring; the ring grows over links ---- */
  const cursor = document.querySelector('[data-cursor]');
  const loupe = document.querySelector('[data-loupe]');
  root.classList.add('has-cursor');
  const dot = cursor.querySelector('.cursor__dot'), ring = cursor.querySelector('.cursor__ring');
  let mx = -100, my = -100, rx = -100, ry = -100;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  const loop = () => {
    rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    raf(loop);
  };
  loop();
  document.addEventListener('pointerover', (e) => cursor.classList.toggle('is-link', !!e.target.closest('a, button, summary, [role="tab"]')));
  document.addEventListener('pointerleave', () => { mx = my = -100; });

  /* ---- loupe: over a photograph the ring becomes a 2.2x magnifying lens ---- */
  const ZOOM = 2.2, R = 90;
  let active = null;
  const show = (img) => {
    active = img;
    loupe.style.backgroundImage = `url("${img.dataset.zoom || img.currentSrc || img.src}")`;
    loupe.classList.add('is-on'); cursor.classList.add('is-loupe');
  };
  const hide = () => { active = null; loupe.classList.remove('is-on'); cursor.classList.remove('is-loupe'); };
  document.addEventListener('pointermove', (e) => {
    const img = e.target.closest && e.target.closest('img[data-zoom]');
    if (img !== active) img ? show(img) : hide();
    if (!active) return;
    const r = active.getBoundingClientRect();
    // the image is drawn with object-fit: cover; work out the drawn size and offset
    const nw = active.naturalWidth || r.width, nh = active.naturalHeight || r.height;
    const s = Math.max(r.width / nw, r.height / nh);
    const dw = nw * s, dh = nh * s, ox = (r.width - dw) / 2, oy = (r.height - dh) / 2;
    const x = e.clientX - r.left - ox, y = e.clientY - r.top - oy;
    loupe.style.backgroundSize = `${dw * ZOOM}px ${dh * ZOOM}px`;
    loupe.style.backgroundPosition = `${R - x * ZOOM}px ${R - y * ZOOM}px`;
    loupe.style.left = `${e.clientX}px`; loupe.style.top = `${e.clientY}px`;
  }, { passive: true });
  addEventListener('scroll', () => active && hide(), { passive: true });

  /* ---- depth layers: hero collage pieces move by their own depth with the cursor ---- */
  document.querySelectorAll('[data-depth-scene]').forEach((scene) => {
    const layers = [...scene.querySelectorAll('[data-depth]')];
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    const step = () => {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      layers.forEach((l) => { const d = +l.dataset.depth; l.style.translate = `${(cx * d).toFixed(2)}px ${(cy * d).toFixed(2)}px`; });
      run = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001;
      if (run) raf(step);
    };
    const area = scene.closest('section') || scene;
    area.addEventListener('pointermove', (e) => {
      const r = scene.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      if (!run) { run = true; raf(step); }
    }, { passive: true });
    area.addEventListener('pointerleave', () => { tx = ty = 0; if (!run) { run = true; raf(step); } });
  });

  /* ---- a soft light follows the cursor over cards ---- */
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('.lit');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${e.clientX - r.left}px`); el.style.setProperty('--gy', `${e.clientY - r.top}px`);
  }, { passive: true });
})();
