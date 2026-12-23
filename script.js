/* ==========================================================
   ELICAR BEAUTY SUPPLY · «PRISMA» — script.js (vanilla)
   Todo en módulos con try/catch: si uno falla, el resto sigue
   y el contenido siempre queda visible.
   ========================================================== */
const WHATSAPP_NUMBER = "525532581906";

document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(pointer: fine)').matches;
  const safe = (nombre, fn) => { try { fn(); } catch (e) { if (window.console) console.warn('[elicar] ' + nombre, e); } };
  const vh = () => window.innerHeight || document.documentElement.clientHeight;
  const vw = () => window.innerWidth || document.documentElement.clientWidth;
  const waUrl = (msg) => 'https://wa.me/' + WHATSAPP_NUMBER + (msg ? '?text=' + encodeURIComponent(msg) : '');

  /* ---------- WhatsApp: enlaces data-wa ---------- */
  safe('whatsapp', () => {
    if (!WHATSAPP_NUMBER) { root.classList.add('sin-wa'); return; }
    $$('[data-wa]').forEach(a => { a.href = waUrl(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });
  });

  /* ---------- Motor de scroll (un solo rAF pasivo) ---------- */
  const fns = [];
  let pend = false, lastY = window.scrollY, vel = 0;
  const onFrame = (f) => fns.push(f);
  const run = () => { pend = false; fns.forEach(f => { try { f(); } catch (e) { } }); };
  const req = () => { if (!pend) { pend = true; requestAnimationFrame(run); } };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  const progreso = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh())); };

  /* ---------- Cargador ---------- */
  const cargador = $('#cargador');
  let heroListo = false;
  const heroGo = () => { if (heroListo) return; heroListo = true; document.body.classList.add('hero-go'); };
  safe('cargador', () => {
    if (!cargador) { heroGo(); return; }
    const barra = $('#cgBarra'), pct = $('#cgPct');
    const DUR = 1350, t0 = performance.now();
    let abierto = false;
    const abrir = () => {
      if (abierto) return; abierto = true;
      cargador.classList.add('lleno');
      setTimeout(() => {
        cargador.classList.add('abre');
        setTimeout(heroGo, 350);
        setTimeout(() => { cargador.classList.add('fuera'); }, 800);
      }, 260);
    };
    const paso = (t) => {
      const k = clamp((t - t0) / DUR), e = 1 - Math.pow(1 - k, 2.2);
      if (barra) barra.style.transform = 'scaleX(' + e.toFixed(3) + ')';
      if (pct) pct.textContent = Math.round(e * 100) + '%';
      if (k < 1) requestAnimationFrame(paso);
      else {
        if (document.readyState === 'complete') abrir();
        else { window.addEventListener('load', abrir, { once: true }); setTimeout(abrir, 450); }
      }
    };
    requestAnimationFrame(paso);
  });
  setTimeout(heroGo, 3000);
  setTimeout(() => { if (cargador) cargador.classList.add('fuera'); }, 3100);

  /* ---------- Revelado ---------- */
  const revelables = $$('.rv');
  const revelarGeo = () => {
    const h = vh();
    revelables.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.94 && r.bottom > 0) el.classList.add('in');
    });
  };
  safe('revelado', () => {
    if (!('IntersectionObserver' in window)) { revelables.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => {
      es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revelables.forEach(e => io.observe(e));
  });
  onFrame(revelarGeo);
  setTimeout(revelarGeo, 2000);
  window.addEventListener('load', () => setTimeout(revelarGeo, 300));

  /* ---------- Header, menú, scroll-spy, progreso ---------- */
  safe('header', () => {
    const header = $('#header'), burger = $('#burger'), menu = $('#menu');
    const spyLinks = $$('.nav a[data-spy]');
    const spySecs = spyLinks.map(a => document.getElementById(a.dataset.spy));
    let ultimo = window.scrollY;
    const cerrar = () => { burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('abierto'); menu.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
    burger.addEventListener('click', () => {
      const abre = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(abre));
      menu.classList.toggle('abierto', abre);
      menu.setAttribute('aria-hidden', String(!abre));
      document.body.style.overflow = abre ? 'hidden' : '';
    });
    $$('a', menu).forEach(a => a.addEventListener('click', cerrar));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); burger.focus(); } });
    onFrame(() => {
      const y = window.scrollY, d = y - ultimo; ultimo = y;
      const total = document.documentElement.scrollHeight - vh();
      root.style.setProperty('--sp', total > 0 ? (y / total).toFixed(4) : 0);
      header.classList.toggle('compacto', y > 40);
      if (!menu.classList.contains('abierto')) {
        if (y > 240 && d > 7) header.classList.add('oculto');
        else if (d < -4 || y < 240) header.classList.remove('oculto');
      }
      let act = -1;
      spySecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh() * 0.4) act = i; });
      const pie = $('#pie');
      spyLinks.forEach((a, i) => a.classList.toggle('act', i === act));
    });
  });

  /* ---------- Velocidad de scroll (marquee, flujo) ---------- */
  onFrame(() => { const y = window.scrollY; vel = lerp(vel, Math.abs(y - lastY), .5); lastY = y; });
  safe('marquee', () => {
    if (RM) return;
    const pistas = $$('.cinta-pista');
    const tick = () => {
      vel *= 0.92;
      const rate = 1 + Math.min(vel / 14, 3);
      pistas.forEach(p => { const a = p.getAnimations && p.getAnimations()[0]; if (a) a.playbackRate = rate; });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* ---------- HERO: campo de flujo (canvas) ---------- */
  safe('flujo', () => {
    const cv = $('#flujo'); if (!cv) return;
    const hero = $('#inicio'), ctx = cv.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, ps = [], visible = true, t = 0, mx = -999, my = -999;
    // ruido de valor 3D hecho a mano
    const P = new Uint8Array(512), V = new Float32Array(256);
    for (let i = 0; i < 256; i++) { P[i] = i; V[i] = Math.random(); }
    for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const tmp = P[i]; P[i] = P[j]; P[j] = tmp; }
    for (let i = 0; i < 256; i++) P[i + 256] = P[i];
    const f = (x) => x * x * (3 - 2 * x);
    const noise = (x, y, z) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      const xf = f(x - xi), yf = f(y - yi), zf = f(z - zi);
      const X = xi & 255, Y = yi & 255, Z = zi & 255;
      const v = (a, b, c) => V[P[P[P[X + a] + Y + b] + Z + c]];
      return lerp(
        lerp(lerp(v(0, 0, 0), v(1, 0, 0), xf), lerp(v(0, 1, 0), v(1, 1, 0), xf), yf),
        lerp(lerp(v(0, 0, 1), v(1, 0, 1), xf), lerp(v(0, 1, 1), v(1, 1, 1), xf), yf), zf);
    };
    const resize = () => {
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.fillStyle = '#0B0B0C'; ctx.fillRect(0, 0, W, H);
      const n = W < 768 ? 420 : 900;
      ps = [];
      for (let i = 0; i < n; i++) {
        const x = Math.random() * W, y = Math.random() * H;
        ps.push({ x, y, px: x, py: y, c: Math.random() < .55 ? 'rgba(201,164,92,.35)' : 'rgba(244,239,230,.16)', w: .6 + Math.random() * .6 });
      }
    };
    const paso = (vf) => {
      ctx.fillStyle = 'rgba(11,11,12,.06)'; ctx.fillRect(0, 0, W, H);
      const sp = 1.1 * vf;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        let a = noise(p.x * .0021, p.y * .0021, t) * Math.PI * 4;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 25600) { const d = Math.sqrt(d2); a += (1 - d / 160) * Math.PI * (dx > 0 ? 1 : -1) * 1.4; }
        p.px = p.x; p.py = p.y;
        p.x += Math.cos(a) * sp; p.y += Math.sin(a) * sp;
        ctx.strokeStyle = p.c; ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) { p.x = p.px = Math.random() * W; p.y = p.py = Math.random() * H; }
      }
      t += .0016;
    };
    resize();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    hero.addEventListener('pointerleave', () => { mx = my = -999; });
    if (RM) { for (let i = 0; i < 200; i++) paso(1); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    const loop = () => { if (visible && !document.hidden) paso(1 + Math.min(vel / 18, 2.2)); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });

  /* ---------- HERO: parallax del prisma por puntero ---------- */
  safe('prisma-puntero', () => {
    const tilt = $('#prismaTilt'), hero = $('#inicio'); if (!tilt || RM) return;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      tilt.style.setProperty('--rx', (-ny * 14).toFixed(2) + 'deg');
      tilt.style.setProperty('--ry', (nx * 18).toFixed(2) + 'deg');
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });
  });

  /* ---------- Botones magnéticos ---------- */
  safe('magnetico', () => {
    if (!FINE || RM) return;
    $$('.magnet').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = clamp((e.clientX - (r.left + r.width / 2)) / r.width * 16, -8, 8);
        const y = clamp((e.clientY - (r.top + r.height / 2)) / r.height * 16, -8, 8);
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  });

  /* ---------- Cursor propio ---------- */
  safe('cursor', () => {
    if (!FINE) return;
    const punto = $('.cursor-punto'), aro = $('.cursor-aro');
    let x = 0, y = 0, ax = 0, ay = 0;
    window.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; document.body.classList.add('cursor-on'); }, { passive: true });
    document.addEventListener('pointerleave', () => document.body.classList.remove('cursor-on'));
    const loop = () => {
      ax = lerp(ax, x, .18); ay = lerp(ay, y, .18);
      punto.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      aro.style.transform = 'translate(' + ax + 'px,' + ay + 'px)';
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.addEventListener('pointerover', e => {
      const t = e.target.closest ? e.target.closest('a,button,summary,input,select,textarea,[data-cursor]') : null;
      aro.classList.toggle('hover', !!t);
      aro.classList.toggle('ver', !!(t && t.dataset && t.dataset.cursor === 'ver'));
    });
  });

  /* ---------- Manifiesto: palabras que se encienden + contadores + parallax ---------- */
  safe('manifiesto', () => {
    const box = $('#manifTexto'), sec = $('#manifiesto'); if (!box || RM) return;
    const palabras = [];
    const envolver = (nodo) => {
      Array.from(nodo.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(tk => {
            if (!tk) return;
            if (/^\s+$/.test(tk)) frag.appendChild(document.createTextNode(' '));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = tk; frag.appendChild(s); palabras.push(s); }
          });
          nodo.replaceChild(frag, n);
        } else if (n.nodeType === 1) envolver(n);
      });
    };
    envolver(box);
    const malla = $('.malla', sec);
    onFrame(() => {
      const r = box.getBoundingClientRect(), h = vh();
      const p = clamp((h * .85 - r.top) / (r.height + h * .35));
      const n = palabras.length;
      palabras.forEach((w, i) => {
        const k = clamp(p * (n + 6) - i, 0, 1);
        w.style.opacity = (.14 + .86 * k).toFixed(2);
      });
      if (malla) { const s = sec.getBoundingClientRect(); malla.style.setProperty('--py', ((s.top) * -.12).toFixed(1) + 'px'); }
    });
  });
  safe('contadores', () => {
    const els = $$('[data-count]'); if (!els.length) return;
    const corre = (el) => {
      const fin = +el.dataset.count, t0 = performance.now(), dur = 1400;
      const f = (t) => { const k = clamp((t - t0) / dur); el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    if (RM || !('IntersectionObserver' in window)) return;
    els.forEach(e => { e.textContent = '0'; });
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { corre(en.target); io.unobserve(en.target); } }), { threshold: .4 });
    els.forEach(e => io.observe(e));
    setTimeout(() => els.forEach(e => { if (e.textContent === '0') e.textContent = e.dataset.count; }), 9000);
  });

  /* ---------- Marcas: paneles apilados ---------- */
  safe('paneles', () => {
    const ps = $$('[data-panel]'); if (!ps.length || RM) return;
    onFrame(() => {
      ps.forEach((p, i) => {
        const sig = ps[i + 1], r = p.getBoundingClientRect();
        if (sig) {
          const rs = sig.getBoundingClientRect();
          const dist = rs.top - (r.top + 16);
          p.style.setProperty('--pp', clamp(1 - dist / (r.height * .9)).toFixed(3));
        }
        p.style.setProperty('--ent', clamp(1 - (r.top - vh() * .1) / (vh() * .7)).toFixed(3));
      });
    });
  });

  /* ---------- Ofertas: pin horizontal + tilt + lightbox ---------- */
  safe('ofertas', () => {
    const sec = $('#ofertas'), pista = $('#ofPista'), barra = $('#ofBarra'); if (!sec || !pista) return;
    const mq = window.matchMedia('(min-width:1024px)');
    let pin = false, rango = 0;
    const medir = () => {
      const quiere = mq.matches && !RM;
      if (quiere !== pin) { pin = quiere; sec.classList.toggle('of-pin', pin); if (!pin) { sec.style.height = ''; pista.style.removeProperty('--tx'); } }
      if (pin) {
        pista.style.removeProperty('--tx');
        rango = Math.max(0, pista.scrollWidth - vw());
        sec.style.height = (rango + vh() * 1.15) + 'px';
      }
    };
    medir();
    window.addEventListener('resize', medir);
    window.addEventListener('load', medir);
    setTimeout(medir, 1500);
    onFrame(() => {
      if (!pin) return;
      const p = progreso(sec);
      pista.style.setProperty('--tx', (-p * rango).toFixed(1) + 'px');
      if (barra) barra.style.setProperty('--op', p.toFixed(3));
      if (barra) barra.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    });
    // tilt 3D
    if (FINE && !RM) $$('.of-img', sec).forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        b.style.setProperty('--ry', ((nx - .5) * 16).toFixed(2) + 'deg');
        b.style.setProperty('--rx', ((.5 - ny) * 16).toFixed(2) + 'deg');
        b.style.setProperty('--gx', (nx * 100).toFixed(0) + '%'); b.style.setProperty('--gy', (ny * 100).toFixed(0) + '%');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); });
    });
    // lightbox con FLIP
    const lb = $('#lightbox'), lbImg = $('#lbImg'), cerrarBtn = $('#lbCerrar');
    let origen = null, disparador = null, abierto = false;
    const abrir = (btn) => {
      const img = $('img', btn); if (!img || abierto) return;
      abierto = true; disparador = btn; origen = img;
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lb.hidden = false; void lb.offsetWidth; lb.classList.add('on');
      const r = img.getBoundingClientRect(), fin = lbImg.getBoundingClientRect();
      if (!RM && fin.width) {
        lbImg.animate([{ transform: 'translate(' + (r.left - fin.left) + 'px,' + (r.top - fin.top) + 'px) scale(' + (r.width / fin.width) + ',' + (r.height / fin.height) + ')', borderRadius: '24px' }, { transform: 'none', borderRadius: '18px' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      document.body.style.overflow = 'hidden';
      cerrarBtn.focus();
    };
    const cerrar = () => {
      if (!abierto) return; abierto = false;
      const fin = lbImg.getBoundingClientRect(), r = origen.getBoundingClientRect();
      lb.classList.remove('on');
      const fuera = () => { lb.hidden = true; lbImg.removeAttribute('src'); document.body.style.overflow = ''; if (disparador) disparador.focus(); };
      if (!RM && fin.width && r.width) {
        const a = lbImg.animate([{ transform: 'none' }, { transform: 'translate(' + (r.left - fin.left) + 'px,' + (r.top - fin.top) + 'px) scale(' + (r.width / fin.width) + ',' + (r.height / fin.height) + ')' }], { duration: 480, easing: 'cubic-bezier(.76,0,.24,1)' });
        a.onfinish = fuera;
        setTimeout(() => { if (!lb.hidden) fuera(); }, 700);
      } else setTimeout(fuera, 380);
    };
    $$('[data-lightbox]', sec).forEach(b => b.addEventListener('click', () => abrir(b)));
    cerrarBtn.addEventListener('click', cerrar);
    lb.addEventListener('click', e => { if (e.target !== cerrarBtn) cerrar(); });
    document.addEventListener('keydown', e => {
      if (!abierto) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'Tab') { e.preventDefault(); cerrarBtn.focus(); } // foco atrapado: solo hay un control
    });
  });

  /* ---------- Del frizz al espejo: hebras ---------- */
  safe('hebras', () => {
    const wrap = $('#tratWrap'), g = $('#hebras'), gOro = $('#hebrasOro'), banda = $('#bandaBrillo'); if (!wrap || !g) return;
    const paths = $$('path', g), pasos = $$('.trat-paso', wrap);
    const etq = $('#tratEtq'), num = $('#tratNum');
    const NS = 'http://www.w3.org/2000/svg';
    const clones = paths.map(() => { const p = document.createElementNS(NS, 'path'); gOro.appendChild(p); return p; });
    const x0 = paths.map((_, i) => 70 + i * (460 / 17));
    const fase = paths.map((_, i) => i * 1.7 + Math.sin(i * 12.9) * 2);
    const amp = paths.map((_, i) => .6 + ((Math.sin(i * 78.2) + 1) / 2) * .8);
    const frec = paths.map((_, i) => .016 + ((Math.cos(i * 45.3) + 1) / 2) * .014);
    let activo = -1, q = 0;
    const dibuja = (q, tt) => {
      for (let i = 0; i < paths.length; i++) {
        let d = '';
        for (let y = 20; y <= 580; y += 10) {
          const A = 46 * (1 - q) * amp[i];
          const x = x0[i] + A * Math.sin(y * frec[i] + fase[i] + tt * (1 - q) * .8) + (1 - q) * 6 * Math.sin(y * .09 + i);
          d += (y === 20 ? 'M' : 'L') + x.toFixed(1) + ' ' + y;
        }
        paths[i].setAttribute('d', d); clones[i].setAttribute('d', d);
      }
    };
    if (RM) { dibuja(1, 0); pasos.forEach(p => p.classList.add('act')); if (num) num.textContent = '0'; if (etq) etq.textContent = 'Brillo espejo'; return; }
    let pEj = 0, ultT = 0;
    const actualiza = () => {
      const p = progreso(wrap);
      pEj = p; q = clamp(p / .88);
      if (num) num.textContent = Math.round((1 - q) * 100);
      const ya = p >= .92;
      if (etq) etq.textContent = ya ? 'Brillo espejo' : 'Frizz';
      const i = Math.min(pasos.length - 1, Math.floor(clamp(p) * pasos.length));
      if (i !== activo) { activo = i; pasos.forEach((s, k) => s.classList.toggle('act', k === i)); }
    };
    onFrame(actualiza);
    actualiza();
    // animación continua (el frizz ondula, el brillo recorre al final)
    let vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0 }).observe(wrap);
    const loop = (ms) => {
      if (vis && !document.hidden) {
        const tt = ms / 1000;
        dibuja(q, tt);
        if (banda) {
          if (pEj >= .92) { const k = (tt % 3.2) / 3.2; banda.setAttribute('y', (-220 + k * 840).toFixed(1)); }
          else banda.setAttribute('y', '-220');
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    // el primer paso nunca queda apagado
    setTimeout(() => { if (activo < 0 && pasos[0]) pasos[0].classList.add('act'); }, 1500);
  });

  /* ---------- Bento: foco que sigue al puntero ---------- */
  safe('bento', () => {
    $$('.glow-card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true }));
  });

  /* ---------- Muro 3D de redes ---------- */
  safe('muro', () => {
    const sec = $('#redes'), txt = $('#muroTexto'); if (!sec) return;
    if (RM) { sec.style.setProperty('--p', 1); sec.style.setProperty('--t', 1); if (txt) txt.classList.add('vis'); return; }
    const ease = (k) => k * k * (3 - 2 * k);
    const act = () => {
      const p = progreso(sec);
      const e = ease(clamp(p / .72));
      sec.style.setProperty('--p', e.toFixed(4));
      const t = clamp((p - .5) / .25);
      sec.style.setProperty('--t', t.toFixed(3));
      if (txt) txt.classList.toggle('vis', t > .5);
    };
    onFrame(act); act();
  });

  /* ---------- Cómo comprar: línea que se dibuja ---------- */
  safe('como-comprar', () => {
    const lista = $('#pasosLista'), linea = $('#lineaProg'); if (!lista || !linea) return;
    const nodos = $$('.nodo', lista);
    if (RM) { nodos.forEach(n => n.classList.add('on')); return; }
    const act = () => {
      const r = lista.getBoundingClientRect(), h = vh();
      const p = clamp((h * .6 - r.top) / r.height);
      linea.style.strokeDashoffset = (1 - p).toFixed(4);
      const tip = r.top + p * r.height;
      nodos.forEach(n => { const nr = n.getBoundingClientRect(); n.classList.toggle('on', nr.top + nr.height / 2 <= tip + 2 && p > 0); });
    };
    linea.style.strokeDashoffset = '1';
    onFrame(act); act();
  });

  /* ---------- FAQ: apertura suave ---------- */
  safe('faq', () => {
    $$('.faq details').forEach(d => {
      const s = $('summary', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (d.open) {
          d.classList.remove('abierto');
          setTimeout(() => { if (!d.classList.contains('abierto')) d.open = false; }, 360);
        } else {
          d.open = true;
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('abierto')));
        }
      });
    });
  });

  /* ---------- Contacto: formulario → WhatsApp ---------- */
  safe('formulario', () => {
    const form = $('#form-wa'); if (!form) return;
    const btn = $('#btnEnviar'), txt = $('.bt-txt', btn);
    if (!WHATSAPP_NUMBER) { btn.style.display = 'none'; return; }
    const nombre = $('#f-nombre'), err = $('#e-nombre');
    const valida = () => {
      const ok = nombre.value.trim().length >= 2;
      nombre.parentElement.classList.toggle('mal', !ok);
      err.textContent = ok ? '' : 'Cuéntanos tu nombre para atenderte mejor.';
      return ok;
    };
    nombre.addEventListener('blur', valida);
    nombre.addEventListener('input', () => { if (nombre.parentElement.classList.contains('mal')) valida(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!valida()) { nombre.focus(); return; }
      const soy = $('#f-soy').value, prod = $('#f-prod').value, extra = $('#f-msg').value.trim();
      const msg = 'Hola Elicar Beauty Supply, soy ' + nombre.value.trim() + ' (' + soy + '). Me interesa: ' + prod + '.' + (extra ? ' ' + extra : '');
      txt.textContent = 'Abriendo WhatsApp…'; btn.classList.add('listo');
      window.open(waUrl(msg), '_blank', 'noopener');
      setTimeout(() => { txt.textContent = 'Enviar mi pedido por WhatsApp'; btn.classList.remove('listo'); }, 3500);
    });
  });

  /* ---------- Contacto: partículas ---------- */
  safe('particulas', () => {
    const cv = $('#particulas'); if (!cv) return;
    const sec = cv.parentElement, ctx = cv.getContext('2d'), DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    let W, H, pts = [], vis = false;
    const ini = () => {
      W = sec.clientWidth; H = sec.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      pts = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 }));
    };
    ini(); let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(ini, 250); });
    const dib = () => {
      ctx.clearRect(0, 0, W, H);
      pts.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.fillStyle = 'rgba(233,213,161,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 12000) { ctx.strokeStyle = 'rgba(201,164,92,' + (.16 * (1 - d / 12000)).toFixed(3) + ')'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      });
    };
    if (RM) { dib(); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0 }).observe(sec);
    const loop = () => { if (vis && !document.hidden) dib(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });

  /* ---------- Pie: wordmark que se rellena ---------- */
  safe('wordmark', () => {
    const w = $('#wordmark'); if (!w || RM) { if (w) w.style.setProperty('--fill', '100%'); return; }
    onFrame(() => {
      const r = w.getBoundingClientRect(), h = vh();
      const p = clamp((h - r.top) / (r.height * 1.6));
      w.style.setProperty('--fill', (p * 100).toFixed(1) + '%');
    });
  });

  /* ---------- Botón flotante de WhatsApp: etiqueta temporal ---------- */
  safe('wa-flotante', () => {
    const eti = $('#waEti'); if (!eti) return;
    setTimeout(() => eti.classList.add('vis'), 4000);
    setTimeout(() => eti.classList.remove('vis'), 9000);
  });

  req();
})();
