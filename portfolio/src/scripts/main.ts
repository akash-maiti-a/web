import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate, stagger } from 'motion';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

(function boot() {
  const loader = $('#loader');
  const booted = document.documentElement.classList.contains('booted');
  if (!loader || booted) return;
  const weights: Record<string, number> = { dom: 15, fonts: 25, gl: 10, hero: 50 };
  const done = new Set<string>();
  const fill = $('#loader-fill')!;
  const pct = $('#loader-pct')!;
  const t0 = performance.now();
  document.documentElement.style.overflow = 'hidden';
  let closed = false;
  const close = (why: string) => {
    if (closed) return;
    closed = true;
    loader.classList.add('done');
    document.documentElement.style.overflow = '';
    try { sessionStorage.setItem('booted', '1'); } catch {}
    (window as any).__bootMs = Math.round(performance.now() - t0);
    (window as any).__bootWhy = why;
    setTimeout(() => loader.remove(), 600);
  };
  const mark = (step: string) => {
    if (done.has(step)) return;
    done.add(step);
    $(`[data-step="${step}"]`, loader)?.classList.add('on');
    const p = [...done].reduce((a, s) => a + weights[s], 0);
    fill.style.width = `${p}%`;
    pct.textContent = `${p}%`;
    if (p >= 100) setTimeout(() => close('complete'), 280);
  };
  mark('dom');
  document.fonts.ready.then(() => mark('fonts'));
  const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  if (!gl) $('#gl-line')!.textContent = 'webgl2 unavailable — poster mode';
  mark('gl');
  window.addEventListener('scene-ready', (e) => {
    if ((e as CustomEvent).detail?.scene === 'hero') mark('hero');
  });
  $('#loader-skip')?.addEventListener('click', () => close('skipped'));
  addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') close('skipped'); }, { once: true });
  setTimeout(() => close('cap'), 3000);
})();

let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (hash: string) => {
  const el = $(hash);
  if (!el) return;
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.4 });
  else el.scrollIntoView();
  (el as HTMLElement).setAttribute('tabindex', '-1');
  (el as HTMLElement).focus({ preventScroll: true });
};
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest('a[href^="#"]') as HTMLAnchorElement | null;
  if (!a || a.getAttribute('href') === '#') return;
  e.preventDefault();
  closeMenu();
  scrollTo(a.getAttribute('href')!);
  history.replaceState(null, '', a.getAttribute('href'));
});

const navEl = $('.nav')!;
const onScrollNav = () => navEl.classList.toggle('scrolled', scrollY > 40);
addEventListener('scroll', onScrollNav, { passive: true });
onScrollNav();

const menu = $('#menu')!;
const menuBtn = $('#menu-btn')!;
function openMenu() {
  menu.hidden = false;
  menu.classList.add('open');
  menuBtn.setAttribute('aria-expanded', 'true');
  $('#menu-label')!.textContent = 'Close';
  lenis?.stop();
  if (!reduce) animate($$('.menu li', menu), { opacity: [0, 1], y: [24, 0] }, { delay: stagger(0.04), duration: 0.45, ease: [0.22, 1, 0.36, 1] });
  $<HTMLAnchorElement>('a', menu)?.focus();
}
function closeMenu() {
  if (menu.hidden) return;
  menu.hidden = true;
  menu.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  $('#menu-label')!.textContent = 'Menu';
  lenis?.start();
}
menuBtn.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) {
    closeMenu();
    menuBtn.focus();
  }
});

if (fine && !reduce) {
  const r = $('#reticle')!;
  r.classList.add('enabled');
  let x = -100, y = -100, cx = -100, cy = -100;
  addEventListener('pointermove', (e) => {
    x = e.clientX;
    y = e.clientY;
    const t = e.target as Element;
    r.classList.toggle('in-3d', !!t.closest?.('[data-cursor="3d"]'));
    r.classList.toggle('hovering', !!t.closest?.('a, button, [data-hover]'));
  }, { passive: true });
  gsap.ticker.add(() => {
    cx += (x - cx) * 0.22;
    cy += (y - cy) * 0.22;
    r.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
  });
}

const GLYPHS = '#/<>_-=+*01ABCDEF';
function scramble(el: HTMLElement) {
  const nodes: Text[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) nodes.push(walk.currentNode as Text);
  const finals = nodes.map((n) => n.data);
  const dur = 560;
  const t0 = performance.now();
  el.setAttribute('aria-label', el.textContent ?? '');
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    nodes.forEach((n, i) => {
      const f = finals[i];
      const reveal = Math.floor(f.length * k);
      let out = f.slice(0, reveal);
      for (let c = reveal; c < f.length; c++) out += f[c] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      n.data = out;
    });
    if (k < 1) requestAnimationFrame(step);
    else nodes.forEach((n, i) => (n.data = finals[i]));
  };
  requestAnimationFrame(step);
}
if (!reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { scramble(e.target as HTMLElement); io.unobserve(e.target); } }), { threshold: 0.6 });
  $$('[data-scramble]').forEach((el) => io.observe(el));
}

if (!reduce) {
  const band = $('#glitch')!;
  let last = 0;
  const fire = () => {
    const now = performance.now();
    if (now - last < 900) return;
    last = now;
    band.classList.remove('run');
    void band.offsetWidth;
    band.classList.add('run');
  };
  $$('[data-section]').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 55%', onEnter: fire, onEnterBack: fire }));

  gsap.to('.hero-grid', { yPercent: -12, autoAlpha: 0.0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });
}

const work = $('#work');
if (work) {
const track = $('.work-track', work)!;
const cards = $$('.card', track);
const rail = $$('.work-rail li', work);
const setActive = (i: number) => rail.forEach((li, k) => li.classList.toggle('active', k === i));
setActive(0);
const curve = () => {
  const vw = innerWidth;
  let best = 0, bestD = Infinity;
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect();
    const off = (r.left + r.width / 2 - vw / 2) / vw;
    if (Math.abs(off) < bestD) { bestD = Math.abs(off); best = i; }
    if (innerWidth >= 1000 && !reduce) {
      const rot = gsap.utils.clamp(-42, 42, -off * 46);
      const z = -Math.pow(Math.abs(off), 1.6) * 360;
      c.style.transform = `translateZ(${z}px) rotateY(${rot}deg)`;
    } else c.style.transform = '';
  });
  if (innerWidth >= 1000) setActive(best);
};
const mm = gsap.matchMedia();
mm.add('(min-width: 1000px)', () => {
  const dist = () => track.scrollWidth - innerWidth + innerWidth * 0.26;
  const tw = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: { trigger: work, start: 'top top', end: 'bottom bottom', scrub: reduce ? true : 0.8, invalidateOnRefresh: true, onUpdate: curve },
  });
  curve();
  return () => { tw.scrollTrigger?.kill(); tw.kill(); gsap.set(track, { x: 0 }); cards.forEach((c) => (c.style.transform = '')); };
});
mm.add('(max-width: 999px)', () => {
  const sts = cards.map((c, i) => ScrollTrigger.create({ trigger: c, start: 'top 60%', end: 'bottom 60%', onToggle: (s) => s.isActive && setActive(i) }));
  return () => sts.forEach((s) => s.kill());
});
$$<HTMLAnchorElement>('.work-rail a').forEach((a, i) => {
  a.addEventListener('click', (e) => {
    if (innerWidth < 1000) return;
    e.preventDefault();
    e.stopPropagation();
    const st = ScrollTrigger.getAll().find((s) => s.trigger === work && s.vars.scrub !== undefined);
    if (!st) return;
    const y = st.start + (st.end - st.start) * (i / Math.max(1, cards.length - 1));
    lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo(`#${cards[i].id}`);
    setTimeout(() => cards[i].querySelector<HTMLElement>('a, [tabindex]')?.focus({ preventScroll: true }), 1300);
  }, true);
});
cards.forEach((c, i) => c.addEventListener('focusin', () => {
  if (innerWidth < 1000) return;
  const st = ScrollTrigger.getAll().find((s) => s.trigger === work && s.vars.scrub !== undefined);
  if (st) window.scrollTo({ top: st.start + (st.end - st.start) * (i / Math.max(1, cards.length - 1)) });
}));
}

$$('.card, .glass').forEach((el) => {
  el.addEventListener('pointerup', (e) => {
    if ((e as PointerEvent).pointerType === 'mouse') return;
    const on = !el.classList.contains('touched');
    $$('.touched').forEach((x) => x.classList.remove('touched'));
    el.classList.toggle('touched', on);
  });
});

if (fine && !reduce) {
  $$('.glass').forEach((g) => {
    g.addEventListener('pointermove', (e) => {
      const r = g.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      g.style.transform = `rotateX(${-py * 9}deg) rotateY(${px * 11}deg) translateZ(8px)`;
      g.style.setProperty('--sheen', `${(1 - (px + 0.5)) * 100}%`);
    });
    g.addEventListener('pointerleave', () => { g.style.transform = ''; });
  });
}

const orgBtns = $$<HTMLButtonElement>('[data-org]');
const focusOrg = (i: number | null) => {
  orgBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  window.dispatchEvent(new CustomEvent('org-focus', { detail: i }));
};
orgBtns.forEach((b, i) => {
  b.addEventListener('pointerenter', () => focusOrg(i));
  b.addEventListener('focus', () => focusOrg(i));
  b.addEventListener('click', () => focusOrg(b.getAttribute('aria-pressed') === 'true' && b.dataset.sticky ? null : i));
  b.addEventListener('pointerleave', (e) => { if ((e as PointerEvent).pointerType === 'mouse') focusOrg(null); });
  b.addEventListener('blur', () => focusOrg(null));
});
window.addEventListener('org-hover-3d', (e) => {
  const i = (e as CustomEvent).detail as number | null;
  orgBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
});

if (fine && !reduce) {
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
      animate(el, { x: dx, y: dy }, { type: 'spring', stiffness: 300, damping: 18 });
    });
    el.addEventListener('pointerleave', () => animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 220, damping: 14 }));
  });
}

$$<HTMLButtonElement>('[data-copy]').forEach((b) => {
  b.addEventListener('click', async () => {
    const label = b.querySelector('span:last-child')!;
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
      label.textContent = 'Copied';
      b.classList.add('copied');
    } catch {
      label.textContent = b.dataset.copy!;
    }
    setTimeout(() => { label.textContent = 'Copy email'; b.classList.remove('copied'); }, 1800);
  });
});

(function barrelMap() {
  const n = 256;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x / (n - 1)) * 2 - 1;
      const v = (y / (n - 1)) * 2 - 1;
      const r2 = u * u + v * v;
      // pull samples toward centre (magnifies centre, compresses edges = bulge)
      const dx = -u * (1 - r2 * 0.5) * 0.5;
      const dy = -v * (1 - r2 * 0.5) * 0.5;
      const i = (y * n + x) * 4;
      img.data[i] = 128 + dx * 127;
      img.data[i + 1] = 128 + dy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const fe = document.getElementById('barrel-map');
  fe?.setAttribute('href', c.toDataURL());
})();

addEventListener('load', () => ScrollTrigger.refresh());
