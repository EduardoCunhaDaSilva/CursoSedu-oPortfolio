import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], R = Math.random;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add(calmo ? 'calmo' : 'vivo');

/* Partículas em canvas; só desenham quando a seção está na tela */
function particulas(cv, n, nova, passo) {
  const c = cv.getContext('2d'), P = []; let w, h, visto = false;
  const mede = () => { const d = Math.min(devicePixelRatio, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  mede(); addEventListener('resize', mede); for (let i = 0; i < n; i++) P.push(nova(w, h, true));
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; }).observe(cv);
  gsap.ticker.add((t, dt) => { if (!visto) return; c.clearRect(0, 0, w, h); P.forEach((p, i) => { if (!passo(c, p, Math.min(dt, 50) / 1000, t, w, h)) P[i] = nova(w, h); }); });
}
if (!calmo) {
  const lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { duration: 1.6 }); } });

  particulas($('.brasas'), innerWidth < 820 ? 45 : 110, (w, h, ja) => ({ x: w * (.3 + R() * .75), y: ja ? R() * h : h + 10, r: .7 + R() * R() * 4.5, v: 22 + R() * 60, f: R() * 9 }), (c, p, dt, t) => {
    p.y -= p.v * dt; p.x += Math.sin(t * 1.4 + p.f) * 16 * dt; c.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * 2 + p.f)); c.fillStyle = p.r > 3 ? '#ff2b3a' : '#ff7a5c';
    c.beginPath(); c.ellipse(p.x, p.y, p.r, p.r * .62, p.f + t, 0, 7); c.fill(); return p.y > -10;
  });
  particulas($('.petalas'), innerWidth < 820 ? 12 : 26, (w, h, ja) => ({ x: R() * w, y: ja ? R() * h : -40, s: 9 + R() * 17, v: 34 + R() * 50, f: R() * 9, g: .5 + R() }), (c, p, dt, t, w, h) => {
    p.y += p.v * dt; p.x += Math.sin(t * p.g + p.f) * 34 * dt; const s = p.s; c.save(); c.translate(p.x, p.y); c.rotate(t * p.g * .5 + p.f); c.scale(1, .3 + .7 * Math.abs(Math.sin(t * p.g + p.f)));
    const g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#f0283a'); g.addColorStop(1, '#5a030b'); c.fillStyle = g; c.globalAlpha = .92;
    c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * 1.25, s * .2, -s * .8, -s * 1.05, 0, -s * .78); c.bezierCurveTo(s * .8, -s * 1.05, s * 1.25, s * .2, 0, s); c.fill(); c.restore(); return p.y < h + 40;
  });

  /* Herói: entrada atrás da cortina e profundidade com mouse e rolagem */
  const mm = gsap.matchMedia(); // refaz ou desfaz tudo quando a tela muda de tamanho
  gsap.from('.mentor', { scale: 1.12, duration: 2.6, ease: 'power3.out', transformOrigin: '50% 40%' });
  gsap.from('.chamada > *', { y: 34, opacity: 0, duration: 1, stagger: .12, delay: 1.1, ease: 'power3.out' });
  mm.add('(min-width: 821px)', () => {
    const vai = [['.mentor', 20], ['.atras', -34], ['.fundo', -14]].map(([s, k]) => [gsap.quickTo(s, 'x', { duration: 1, ease: 'power3' }), k]);
    const move = e => vai.forEach(([f, k]) => f((e.clientX / innerWidth - .5) * k)), h = $('.heroi'), st = { trigger: '.heroi', start: 'top top', end: 'bottom top', scrub: true };
    h.addEventListener('pointermove', move);
    gsap.to('.mentor', { yPercent: 7, ease: 'none', scrollTrigger: st });
    gsap.to('.atras', { yPercent: 45, ease: 'none', scrollTrigger: { ...st } });
    return () => { h.removeEventListener('pointermove', move); vai.forEach(([f]) => f.tween.kill()); gsap.set('.mentor,.atras,.fundo', { x: 0, y: 0, yPercent: 0, scale: 1 }); };
  });
  mm.add('(min-width: 1001px)', () => { gsap.from('.valor', { x: -170, ease: 'power2.out', duration: 1.1, scrollTrigger: { trigger: '.oferta', start: 'top 45%' } }); });
  $$('.sobe').forEach(e => gsap.from(e, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%' } }));
  $$('.grade').forEach(g => ScrollTrigger.batch(g.children, { start: 'top 92%', once: true, onEnter: b => gsap.from(b, { y: 90, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out' }) }));
  gsap.from('.porque li, .quadro li', { y: 40, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.porque ul', start: 'top 85%' } });
  gsap.fromTo('.rosa', { scale: .8, rotation: -7 }, { scale: 1.04, rotation: 3, ease: 'none', scrollTrigger: { trigger: '.flor', start: 'top bottom', end: 'bottom 60%', scrub: true } });
  gsap.fromTo('.letra.a', { xPercent: -50, x: () => innerWidth * -.14 }, { x: () => innerWidth * .06, xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.flor', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  gsap.fromTo('.letra.b', { xPercent: -50, x: () => innerWidth * .14 }, { x: () => innerWidth * -.06, xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.flor', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });

  /* Pôsteres com profundidade */
  $$('.poster').forEach(p => {
    p.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = p.getBoundingClientRect(); p.style.setProperty('--x', ((e.clientX - r.left) / r.width - .5) * 2); p.style.setProperty('--y', ((e.clientY - r.top) / r.height - .5) * 2); });
    p.addEventListener('pointerleave', () => { p.style.setProperty('--x', 0); p.style.setProperty('--y', 0); });
  });
}
/* Celular: carrossel com setas, pontos e arraste do mouse; o dedo já funciona sozinho */
$$('.grade').forEach(g => {
  const L = [...g.children], t = document.createElement('div'), d = document.createElement('div'); let k = 0;
  t.className = 'trilho'; g.before(t); t.append(g); d.className = 'pontos';
  const vai = i => { const l = L[Math.max(0, Math.min(L.length - 1, i))]; g.scrollTo({ left: l.offsetLeft - g.offsetLeft + l.offsetWidth / 2 - g.clientWidth / 2, behavior: calmo ? 'auto' : 'smooth' }); };
  const bt = (cl, nome, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = cl; b.setAttribute('aria-label', nome); b.onclick = f; return b; };
  const ant = bt('seta ant', 'Módulo anterior', () => vai(k - 1)), prox = bt('seta prox', 'Próximo módulo', () => vai(k + 1));
  L.forEach((_, i) => d.append(bt('', `Ver módulo ${i + 1}`, () => vai(i)))); t.append(ant, prox); t.after(d);
  const marca = () => {
    const m = g.scrollLeft + g.clientWidth / 2, x = L.map(l => Math.abs(l.offsetLeft - g.offsetLeft + l.offsetWidth / 2 - m)); k = x.indexOf(Math.min(...x));
    [...d.children].forEach((p, i) => { p.classList.toggle('on', i === k); p.setAttribute('aria-current', i === k); }); ant.disabled = k === 0; prox.disabled = k === L.length - 1;
  };
  g.addEventListener('scroll', marca, { passive: true }); addEventListener('resize', marca); marca();
  let x0 = null, s0 = 0, k0 = 0, fim;
  g.addEventListener('dragstart', e => e.preventDefault());
  g.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && g.scrollWidth > g.clientWidth + 4) { clearTimeout(fim); x0 = e.clientX; s0 = g.scrollLeft; k0 = k; g.classList.add('puxa'); } });
  addEventListener('pointermove', e => { if (x0 !== null) g.scrollLeft = s0 + x0 - e.clientX; });
  const solta = e => { if (x0 === null) return; const v = x0 - e.clientX; x0 = null; vai(k !== k0 || Math.abs(v) < 40 ? k : k0 + Math.sign(v)); fim = setTimeout(() => g.classList.remove('puxa'), 600); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
});
/* Celular: botão fixo, que some perto da oferta e do fim */
{
  const b = $('.barra'), perto = new Set(), ob = new IntersectionObserver(es => { es.forEach(e => perto[e.isIntersecting ? 'add' : 'delete'](e.target)); const v = !perto.size; b.classList.toggle('on', v); b.inert = !v; });
  ['.heroi', '.creme', '.oferta', 'footer'].forEach(s => ob.observe($(s)));
}
$('#inscricao').addEventListener('submit', e => { e.preventDefault(); $('#retorno').textContent = `${$('#nome').value.trim().split(' ')[0]}, é aqui que o pagamento abriria. Este site é uma demonstração: nada foi enviado nem cobrado.`; e.target.reset(); });
document.fonts.ready.then(() => ScrollTrigger.refresh());
