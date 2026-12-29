// Toon Story kit: flat, colourful cartoon people + sets + props + overlays (tags, label pill).
// Everything draws on the shared `ctx` (lib.js). Units are canvas pixels (1080 x 1920); people are sized by their height `h`.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line, TAU } from './lib.js';

export const P = {
  ink: '#2B2430', cream: '#FFF6E3', red: '#C0392B', redTag: '#D5382B', gold: '#F6C445', orange: '#F2A33A', blue: '#2F6FB7', green: '#2E9E6B',
  sky: '#9FD6EA', sky2: '#D2ECF5', sun: '#FFD84A', pink: '#F6B0C8', pinkDark: '#E58FB0', road: '#777B88', walk: '#E4DAC6',
  skin: { brown: '#C98E5E', tan: '#D9A878', light: '#F0C9A0', dark: '#9A6240' },
};
// SCALE GUIDE (px): hero person h 320-370 (K.HERO), side people 210-260, crowd 190-215, burst close-up <= 420; a shop is drawn with scale 1.5-1.7 (door ~ 1.15 x hero),
// a machine 0.65-0.75, a bike 0.5-0.8, a car 1.0-1.25, trees 1.2-1.7; skyline blocks are 1.0-2.2 x hero tall (behind everything).
export const HERO = 340;
export const GROUND = 1270;                  // where people's feet stand
export const FLOOR = 1200;                   // where an indoor wall meets the floor
export const FONT = (w = 700, s = 48) => `${w} ${s}px Bangla, Inter, sans-serif`;

const outline = (lw = 4) => { ctx.strokeStyle = P.ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
const fs = (fill, lw = 4) => { ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(clamp(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
export const text = (s, x, y, size, fill = P.ink, o = {}) => {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.sc) ctx.scale(o.sc, o.sc);
  ctx.font = FONT(o.weight || 700, size); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.stroke) { ctx.lineWidth = o.strokeW || size * 0.16; ctx.strokeStyle = o.stroke; ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); if (!o.stroke && (o.weight || 700) >= 700) { ctx.lineWidth = size * 0.028; ctx.strokeStyle = fill; ctx.strokeText(s, 0, 0); }   // a touch bolder: the Bangla font has no real bold
  ctx.restore();
};
export const measure = (s, size, weight = 700) => { ctx.font = FONT(weight, size); return ctx.measureText(s).width; };

// ---------------------------------------------------------------- backgrounds
const SKY = { day: ['#8FD0E8', '#D2ECF5'], dusk: ['#F0955E', '#FBD58E'], night: ['#121838', '#2B3068'] };
function cloud(x, y, s) { ctx.fillStyle = '#FFFFFF'; for (const [dx, dy, r] of [[0, 0, 46], [52, -22, 58], [112, 0, 44], [56, 12, 52]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); } }
function tree(x, y, s) {
  ctx.fillStyle = '#7A5238'; ctx.fillRect(x - 12 * s, y - 120 * s, 24 * s, 120 * s);
  const c = ['#5FB76B', '#78CB82'];   // green only: never pink / blossom trees
  for (const [dx, dy, r, k] of [[-60, -150, 78, 0], [60, -160, 84, 0], [0, -220, 88, 1], [-18, -120, 70, 1], [64, -105, 60, 0]]) circle(x + dx * s, y + dy * s, r * s, c[k]);
}
export function sky(o = {}) {
  const tm = o.time || 'day', t = o.t || 0, night = tm === 'night', pal = SKY[tm];
  const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, 1650);
  if (night) { for (let i = 0; i < 46; i++) { const f = 0.5 + 0.5 * Math.sin(t * 2 + i * 7); circle(rnd(i) * W, rnd(i + 99) * 760, 2 + rnd(i + 5) * 3, `rgba(255,255,255,${0.4 + 0.5 * f})`); } circle(840, 280, 78, '#F4F1DC'); circle(868, 262, 70, pal[0]); }
  else { const sx = o.sunX ?? 850, sy = o.sunY ?? 250; circle(sx, sy, 98, 'rgba(255,246,205,0.55)'); circle(sx, sy, 64, P.sun); }
  if (!night) for (const [bx, by, sc, sp] of [[100, 420, 1.0, 12], [620, 330, 0.8, 8], [820, 520, 1.1, 10]]) cloud(((bx + t * sp + 400) % (W + 700)) - 400, by, sc);
  if (o.mountain !== false) {
    const mc = night ? '#2A3366' : tm === 'dusk' ? '#9A6FA0' : '#7C9CC8';
    ctx.beginPath(); ctx.moveTo(-60, 1130); ctx.lineTo(300, 700); ctx.lineTo(380, 640); ctx.lineTo(470, 700); ctx.lineTo(900, 1130); ctx.closePath(); fs(mc, 0);
    ctx.beginPath(); ctx.moveTo(300, 700); ctx.lineTo(380, 640); ctx.lineTo(470, 700); ctx.lineTo(430, 724); ctx.lineTo(385, 700); ctx.lineTo(340, 735); ctx.closePath(); fs(night ? '#BFC8EA' : '#FFFFFF', 0);
  }
  if (o.city !== false) {
    const bc = night ? '#0F1430' : tm === 'dusk' ? '#8A4F66' : '#8DBAD6', wc = night ? '#F5CF63' : tm === 'dusk' ? '#FBD58E' : '#CFE8F5';
    let x = -40, i = 0; while (x < W + 40) { const w = 150 + rnd(i) * 120, h = 360 + rnd(i + 40) * 420; ctx.fillStyle = bc; ctx.fillRect(x, 1235 - h, w, h);
      for (let yy = 1235 - h + 34; yy < 1195; yy += 58) for (let xx = x + 20; xx < x + w - 34; xx += 46) { ctx.fillStyle = night && rnd(xx * 3 + yy) < 0.45 ? '#27305E' : wc; ctx.fillRect(xx, yy, 26, 32); }
      x += w + 8 + rnd(i + 9) * 10; i++; }
  }
  if (o.trees !== 'none') { tree(60, 1250, 1.6); tree(1000, 1255, 1.7); if (o.moreTrees) { tree(330, 1245, 1.2); tree(760, 1248, 1.25); } }
  street(o);
}
export function street(o = {}) {
  ctx.fillStyle = o.walk || P.walk; ctx.fillRect(-300, 1225, W + 600, 110);
  ctx.fillStyle = shade(o.walk || P.walk, 0.86); ctx.fillRect(-300, 1325, W + 600, 14);
  ctx.fillStyle = o.road || P.road; ctx.fillRect(-300, 1339, W + 600, 700);
  ctx.fillStyle = '#FFFFFF'; for (let x = -40; x < W + 80; x += 160) ctx.fillRect(x - ((o.t || 0) * (o.roll || 0)) % 160, 1790, 100, 14);
}
export function office(o = {}) {
  ctx.fillStyle = o.wall || '#F4E7CE'; ctx.fillRect(-300, -300, W + 600, FLOOR + 300);
  ctx.fillStyle = o.floor || '#C79A63'; ctx.fillRect(-300, FLOOR, W + 600, 900);
  ctx.fillStyle = shade(o.floor || '#C79A63', 0.8); ctx.fillRect(-300, FLOOR, W + 600, 18);
  if (o.window !== false) {
    const wx = 90, wy = 330, ww = 900, wh = 700; ctx.fillStyle = '#8A5B3A'; ctx.fillRect(wx - 16, wy - 16, ww + 32, wh + 32);
    const g = ctx.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#9FD6EA'); g.addColorStop(1, '#D2ECF5'); ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
    ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    let x = wx - 30, i = 3; while (x < wx + ww) { const w = 130 + rnd(i) * 90, h = 260 + rnd(i + 20) * 330; ctx.fillStyle = '#8DBAD6'; ctx.fillRect(x, wy + wh - h, w, h);
      for (let yy = wy + wh - h + 30; yy < wy + wh - 30; yy += 54) for (let xx = x + 18; xx < x + w - 30; xx += 42) { ctx.fillStyle = '#CFE8F5'; ctx.fillRect(xx, yy, 24, 30); }
      x += w + 6; i++; }
    ctx.restore(); ctx.fillStyle = '#8A5B3A'; for (const k of [1, 2]) ctx.fillRect(wx + (ww / 3) * k - 8, wy, 16, wh); ctx.fillRect(wx, wy + wh * 0.55, ww, 14);
  }
}
export function burst(o = {}) {
  const a = o.a || '#F6C445', b = o.b || '#FAD878', t = o.t || 0, n = 20; ctx.fillStyle = a; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = b; for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU + t * 0.12, a1 = a0 + TAU / n / 2; ctx.beginPath(); ctx.moveTo(540, o.cy || 820); ctx.lineTo(540 + Math.cos(a0) * 2600, (o.cy || 820) + Math.sin(a0) * 2600); ctx.lineTo(540 + Math.cos(a1) * 2600, (o.cy || 820) + Math.sin(a1) * 2600); ctx.closePath(); ctx.fill(); }
}
export const plain = (c) => { ctx.fillStyle = c; ctx.fillRect(-300, -300, W + 600, H + 600); };
export function shadowEll(x, y, w = 330, a = 0.22) { ell(x, y, w, w * 0.16, `rgba(40,30,30,${a})`); }

// ---------------------------------------------------------------- people
// person({ x, y (feet), h (height px), dir (1 / -1 mirrors), mood, look:[-1..1,-1..1], blink, talk, t,
//          skin, hairC, hair:'short|side|spiky|bald|cap|long|bun', cap:'#hex', shirt, pants, shoe, scarf:'#hex', tie:'#hex', glasses, mustache, headphones,
//          arms:{ L:[angle, bend], R:[angle, bend] } (degrees: 0 hangs down, 90 sideways, 180 straight up; bend raises the forearm),
//          walk (phase), still, holdL(x,y), holdR(x,y)  -> draw an item at a hand, in world coordinates })
const MOODS = {
  calm: { brow: [0, 0], eye: 'open', mouth: 'smile' }, happy: { brow: [0, -0.5], eye: 'open', mouth: 'grin' }, laugh: { brow: [0, -1], eye: 'happy', mouth: 'grin' },
  talk: { brow: [0, -0.3], eye: 'open', mouth: 'talk' }, sad: { brow: [-1.2, 0.6], eye: 'open', mouth: 'frown' }, worry: { brow: [-1.2, -0.2], eye: 'open', mouth: 'wobble' },
  shock: { brow: [0, -2], eye: 'wide', mouth: 'o' }, angry: { brow: [1.3, 0.4], eye: 'open', mouth: 'frown' }, smug: { brow: [0.4, -0.3], eye: 'half', mouth: 'smirk' },
  think: { brow: [-0.4, -1], eye: 'open', mouth: 'flat' }, proud: { brow: [0.2, -0.5], eye: 'happy', mouth: 'smile' },
};
function face(u, cy, o, mood, t, dir) {
  const lw = Math.max(1.6, u * 0.45), look = o.look || [0, 0.1], lx = look[0] * dir * 1.0 * u, ly = look[1] * 0.9 * u, mini = u < 3.1;
  for (const s of [-1, 1]) {                                            // eyes + brows
    const ex = s * 4.4 * u, ey = cy + 0.6 * u, k = mood.eye;
    if (o.blink || k === 'happy') { ctx.beginPath(); if (k === 'happy' && !o.blink) { ctx.arc(ex, ey + 1 * u, 2.6 * u, Math.PI * 1.08, Math.PI * 1.92); } else { ctx.moveTo(ex - 2.7 * u, ey); ctx.lineTo(ex + 2.7 * u, ey); } ctx.strokeStyle = P.ink; ctx.lineWidth = lw * 1.5; ctx.lineCap = 'round'; ctx.stroke(); }
    else {
      const ry = (k === 'wide' ? 3.9 : 3.2) * u; ctx.beginPath(); ctx.ellipse(ex, ey, 2.95 * u, ry, 0, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); if (!mini) outline(lw * 0.8);
      circle(ex + clamp(lx, -1.1 * u, 1.1 * u), ey + clamp(ly, -1 * u, 1 * u), (k === 'wide' ? 1.15 : 1.5) * u, P.ink);
      if (!mini) circle(ex + clamp(lx, -1.1 * u, 1.1 * u) - 0.5 * u, ey + clamp(ly, -1 * u, 1 * u) - 0.6 * u, 0.45 * u, '#FFFFFF');
      if (k === 'half') { ctx.beginPath(); ctx.ellipse(ex, ey - 0.6 * u, 3.2 * u, 2.2 * u, 0, Math.PI, TAU); ctx.fillStyle = o.skin || P.skin.brown; ctx.fill(); ctx.beginPath(); ctx.moveTo(ex - 3.1 * u, ey - 0.6 * u); ctx.lineTo(ex + 3.1 * u, ey - 0.6 * u); ctx.strokeStyle = P.ink; ctx.lineWidth = lw; ctx.stroke(); }
    }
    if (!(mini && !mood.brow[1] && !mood.brow[0])) { const a = mood.brow[0], lift = mood.brow[1], by = cy - 4.6 * u + lift * 1.1 * u; ctx.beginPath(); ctx.moveTo(s * 2.0 * u, by + a * 1.3 * u); ctx.lineTo(s * 6.7 * u, by - a * 1.3 * u); ctx.strokeStyle = o.browC || P.ink; ctx.lineWidth = lw * 1.9; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  if (!mini) { ctx.beginPath(); ctx.moveTo(-0.7 * u, cy + 2.6 * u); ctx.quadraticCurveTo(0.2 * u, cy + 3.6 * u, 1.2 * u, cy + 3 * u); ctx.strokeStyle = shade(o.skin || P.skin.brown, 0.62); ctx.lineWidth = lw; ctx.stroke(); }
  if (o.mustache) for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 2.7 * u, cy + 4.5 * u, 3.4 * u, 1.35 * u, s * -0.22, 0, TAU); ctx.fillStyle = o.hairC || '#2A1F1F'; ctx.fill(); }
  const my = cy + 7 * u; ctx.save(); ctx.translate(0, my); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const m = o.open != null ? (o.open > 0.1 ? 'talk' : mood.mouth === 'talk' ? 'smile' : mood.mouth) : mood.mouth, a = o.open ?? 0.3 + 0.7 * Math.abs(Math.sin(t * 13));
  ctx.beginPath();
  if (m === 'smile') { ctx.moveTo(-3 * u, 0); ctx.quadraticCurveTo(0, 3.4 * u, 3 * u, 0); ctx.strokeStyle = P.ink; ctx.lineWidth = lw * 1.4; ctx.stroke(); }
  else if (m === 'grin') { ctx.moveTo(-4.2 * u, -0.6 * u); ctx.quadraticCurveTo(0, 7.2 * u, 4.2 * u, -0.6 * u); ctx.closePath(); fs('#7B2D2D', lw); ctx.save(); ctx.clip(); ell(0, 5.2 * u, 2.6 * u, 1.6 * u, '#E5707E'); ctx.restore(); }
  else if (m === 'talk') { const vw = o.mw || 2.7, ry = (0.3 + (o.mh ?? 2.4 * a)) * u; ctx.ellipse(0, 1.2 * u, vw * u, ry, 0, 0, TAU); fs('#7B2D2D', lw); if (ry > 1.3 * u && vw > 2.2) { ctx.save(); ctx.clip(); ctx.fillStyle = '#FFF'; ctx.fillRect(-vw * u, 1.2 * u - ry, 2 * vw * u, ry * 0.45); ctx.restore(); } }
  else if (m === 'o') { ctx.ellipse(0, 1.4 * u, 1.9 * u, 2.6 * u, 0, 0, TAU); fs('#7B2D2D', lw); }
  else if (m === 'frown') { ctx.moveTo(-3 * u, 1.6 * u); ctx.quadraticCurveTo(0, -1.8 * u, 3 * u, 1.6 * u); ctx.strokeStyle = P.ink; ctx.lineWidth = lw * 1.4; ctx.stroke(); }
  else if (m === 'wobble') { ctx.moveTo(-3.2 * u, 1.2 * u); ctx.quadraticCurveTo(-1.6 * u, -1 * u, 0, 1.2 * u); ctx.quadraticCurveTo(1.6 * u, 3.2 * u, 3.2 * u, 0.6 * u); ctx.strokeStyle = P.ink; ctx.lineWidth = lw * 1.4; ctx.stroke(); }
  else if (m === 'smirk') { ctx.moveTo(-3 * u, 0.8 * u); ctx.quadraticCurveTo(1 * u, 3 * u, 3.8 * u, -1 * u); ctx.strokeStyle = P.ink; ctx.lineWidth = lw * 1.4; ctx.stroke(); }
  else { ctx.moveTo(-2.4 * u, 0.6 * u); ctx.lineTo(2.4 * u, 0.6 * u); ctx.strokeStyle = P.ink; ctx.lineWidth = lw * 1.4; ctx.stroke(); }
  ctx.restore();
  if (o.glasses) for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 4.4 * u, cy + 0.6 * u, 4.1 * u, 0, TAU); ctx.strokeStyle = P.ink; ctx.lineWidth = lw * 1.3; ctx.stroke(); if (s > 0) { ctx.beginPath(); ctx.moveTo(-0.4 * u, cy + 0.2 * u); ctx.lineTo(0.4 * u, cy + 0.2 * u); ctx.stroke(); } }
}
function hairFront(u, cy, o, r, lw) {
  const hc = o.hairC || '#2A1F1F', kind = o.hair || 'short';
  if (kind === 'bald') return;
  if (kind === 'cap') { const cc = o.cap || '#E8892B'; ctx.beginPath(); ctx.arc(0, cy, r + 1 * u, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); fs(cc, lw); rr(-r - 1.6 * u, cy - 4.4 * u, 2 * r + 3.2 * u, 2.2 * u, 1.1 * u); fs(shade(cc, 0.82), lw); ctx.beginPath(); ctx.ellipse(r * 0.85, cy - 3.2 * u, 4.2 * u, 1.3 * u, 0.1, 0, TAU); fs(shade(cc, 0.82), lw); return; }
  ctx.beginPath();
  if (kind === 'spiky') { const n = 7; ctx.moveTo(-r - 0.4 * u, cy - 1 * u); for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, ao = a + Math.PI / n / 2; ctx.lineTo(Math.cos(a) * (r + 0.4 * u), cy + Math.sin(a) * (r + 0.4 * u)); if (i < n) ctx.lineTo(Math.cos(ao) * (r + 4.2 * u), cy + Math.sin(ao) * (r + 4.2 * u)); } ctx.lineTo(r * 0.95, cy - 3.4 * u); ctx.quadraticCurveTo(0, cy - 6.4 * u, -r * 0.95, cy - 3.4 * u); }
  else { ctx.arc(0, cy, r + 0.9 * u, Math.PI * 0.97, Math.PI * 2.03); if (kind === 'side') { ctx.lineTo(r * 0.9, cy - 4 * u); ctx.quadraticCurveTo(-r * 0.1, cy - 8.4 * u, -r * 0.98, cy - 2.2 * u); } else { ctx.lineTo(r * 0.95, cy - 3.2 * u); ctx.quadraticCurveTo(0, cy - 6.2 * u, -r * 0.95, cy - 3.2 * u); } }
  ctx.closePath(); fs(hc, lw);
  if (kind === 'bun') circle(0, cy - r - 2.2 * u, 4.4 * u, hc);
}
export function person(o) {
  const h = o.h || 640, u = h / 96, x = o.x, y = o.y, dir = o.dir || 1, t = o.t || 0, lw = Math.max(2.4, u * 0.62);
  const sk = o.skin || P.skin.brown, shirt = o.shirt || P.green, pants = o.pants || '#2B3558', shoe = o.shoe || '#4A3328', hc = o.hairC || '#2A1F1F';
  const mood = MOODS[o.mood || 'calm'] || MOODS.calm, bob = o.still ? 0 : Math.sin(t * 2.4 + (o.ph || 0)) * 0.45 * u, arms = o.arms || {}, hands = {};
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  // legs
  const wk = o.walk;
  for (const s of [-1, 1]) {
    const lift = wk != null ? Math.max(0, Math.sin(wk + (s > 0 ? 0 : Math.PI))) * 6 * u : 0, fx = s * 6.2 * u + (wk != null ? Math.sin(wk + (s > 0 ? Math.PI / 2 : -Math.PI / 2)) * 3 * u : 0);
    line([[s * 5.4 * u, -40 * u], [fx, -6 * u - lift]], P.ink, 9.6 * u + lw * 2); line([[s * 5.4 * u, -40 * u], [fx, -6 * u - lift]], pants, 9.6 * u);
    ctx.beginPath(); ctx.ellipse(fx + s * 1.2 * u, -3 * u - lift, 8 * u, 3.8 * u, 0, 0, TAU); fs(shoe, lw);
  }
  if (o.hair === 'long') { rr(-13.6 * u, -93 * u + bob * 0.7, 27.2 * u, 38 * u, 9 * u); fs(hc, lw); }
  // torso
  ctx.beginPath(); ctx.moveTo(-14 * u, -66 * u + bob); ctx.quadraticCurveTo(-15.4 * u, -52 * u, -12.9 * u, -39.5 * u); ctx.lineTo(12.9 * u, -39.5 * u); ctx.quadraticCurveTo(15.4 * u, -52 * u, 14 * u, -66 * u + bob); ctx.quadraticCurveTo(0, -72 * u + bob, -14 * u, -66 * u + bob); ctx.closePath(); fs(shirt, lw);
  rr(-12.9 * u, -43 * u, 25.8 * u, 7 * u, 2 * u); fs(pants, lw);
  ctx.fillStyle = skinOf(sk); ctx.fillRect(-3.2 * u, -74 * u + bob, 6.4 * u, 6.5 * u);
  if (o.tie || o.collar) { for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -66 * u + bob); ctx.lineTo(s * 5.6 * u, -69.6 * u + bob); ctx.lineTo(s * 4.2 * u, -63 * u + bob); ctx.closePath(); fs('#FFFFFF', lw * 0.8); } }
  if (o.tie) { ctx.beginPath(); ctx.moveTo(-1.4 * u, -67.5 * u + bob); ctx.lineTo(1.4 * u, -67.5 * u + bob); ctx.lineTo(2.4 * u, -52 * u); ctx.lineTo(0, -48.6 * u); ctx.lineTo(-2.4 * u, -52 * u); ctx.closePath(); fs(o.tie, lw * 0.8); }
  if (o.scarf) { ctx.beginPath(); ctx.moveTo(-0.5 * u, -67 * u + bob); ctx.lineTo(6.5 * u, -66 * u + bob); ctx.lineTo(5 * u, -50 * u); ctx.lineTo(-1.4 * u, -52 * u); ctx.closePath(); fs(shade(o.scarf, 0.85), lw * 0.8); ctx.beginPath(); ctx.ellipse(0, -68.4 * u + bob, 8.6 * u, 3 * u, 0, 0, TAU); fs(o.scarf, lw * 0.8); }
  // arms
  for (const s of [-1, 1]) {
    const A = arms[s < 0 ? 'L' : 'R'] || [8, 7], v = (a) => [s * Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)], sh = [s * 13.6 * u, -65 * u + bob], v1 = v(A[0]), v2 = v(A[0] + A[1]);
    const el = [sh[0] + v1[0] * 15.5 * u, sh[1] + v1[1] * 15.5 * u], hd = [el[0] + v2[0] * 14.5 * u, el[1] + v2[1] * 14.5 * u], ac = o.short ? sk : shirt;
    line([sh, el, hd], P.ink, 7.4 * u + lw * 2); line([sh, el, hd], ac, 7.4 * u);
    if (o.short) { line([sh, [sh[0] + v1[0] * 8 * u, sh[1] + v1[1] * 8 * u]], P.ink, 7.8 * u + lw * 2); line([sh, [sh[0] + v1[0] * 8 * u, sh[1] + v1[1] * 8 * u]], shirt, 7.8 * u); }
    hands[s < 0 ? 'L' : 'R'] = { x: x + dir * hd[0], y: y + hd[1] };
    circle(hd[0], hd[1], 3.9 * u + lw * 0.5, P.ink); circle(hd[0], hd[1], 3.9 * u - lw * 0.4, sk);
  }
  // head
  const r = 11.2 * u, cy = -82.4 * u + bob * 0.7;
  for (const s of [-1, 1]) { circle(s * r * 0.98, cy + 1 * u, 2.6 * u + lw * 0.5, P.ink); circle(s * r * 0.98, cy + 1 * u, 2.6 * u - lw * 0.4, sk); }
  ctx.beginPath(); ctx.arc(0, cy, r, 0, TAU); fs(sk, lw);
  hairFront(u, cy, o, r, lw);
  face(u, cy, o, mood, t, dir);
  if (o.headphones) { ctx.beginPath(); ctx.arc(0, cy, r + 1.8 * u, Math.PI * 1.02, Math.PI * 1.98); ctx.strokeStyle = P.ink; ctx.lineWidth = 2.8 * u + lw * 2; ctx.stroke(); ctx.strokeStyle = o.headphones; ctx.lineWidth = 2.8 * u; ctx.stroke(); for (const s of [-1, 1]) { rr(s * (r + 0.4 * u) - 2.6 * u, cy - 2.6 * u, 5.2 * u, 8 * u, 2 * u); fs(o.headphones, lw); } }
  ctx.restore();
  if (o.holdR) o.holdR(hands.R.x, hands.R.y, dir); if (o.holdL) o.holdL(hands.L.x, hands.L.y, dir);
  return hands;
}
function skinOf(c) { return c; }
export function crowd(x, y, n, o = {}) {      // a row of small people (queue / audience)
  const sp = o.spacing || 120, h = o.h || 300, shirts = o.shirts || ['#3E7BD4', '#E8A33A', '#D9534F', '#7B5BB5', '#2E9E6B', '#E86AA0'];
  for (let i = 0; i < n; i++) { const k = o.reverse ? n - 1 - i : i; person({ x: x + k * sp * (o.dirX || 1), y: y + (rnd(k + 3) - 0.5) * (o.jitter ?? 18), h: h * (0.92 + rnd(k) * 0.16), dir: o.face || 1, mood: o.mood || 'calm', shirt: shirts[k % shirts.length], skin: [P.skin.brown, P.skin.tan, P.skin.light, P.skin.dark][k % 4], hair: ['short', 'spiky', 'side', 'bun'][k % 4], hairC: ['#2A1F1F', '#3A2A1A', '#1A1A1A'][k % 3], pants: ['#2B3558', '#3A3A4A', '#4A3A2A'][k % 3], t: o.t || 0, ph: k * 1.7, arms: o.arms, look: o.look, still: o.still }); }
}

// ---------------------------------------------------------------- props (y = the bottom unless noted)
const sv = (x, y, s, f) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); f(); ctx.restore(); };
export function cup(x, y, s = 1, o = {}) { sv(x, y, s, () => { ctx.beginPath(); ctx.moveTo(-24, -64); ctx.lineTo(24, -64); ctx.lineTo(17, 0); ctx.lineTo(-17, 0); ctx.closePath(); fs(o.color || '#FFFFFF', 4); ctx.beginPath(); ctx.moveTo(-21, -42); ctx.lineTo(21, -42); ctx.lineTo(18.5, -16); ctx.lineTo(-18.5, -16); ctx.closePath(); fs(o.band || '#E8892B', 3); ctx.beginPath(); ctx.ellipse(0, -64, 24, 6, 0, 0, TAU); fs(o.drink || '#6B4226', 4); }); }
export function coin(x, y, s = 1, sym = '৳') { sv(x, y, s, () => { circle(0, 0, 44, P.ink); circle(0, 0, 40, '#F6C445'); circle(0, 0, 31, '#FAD878'); text(sym, 0, 2, 40, '#9A6B12'); }); }
export function coinStack(x, y, n, s = 1) { sv(x, y, s, () => { for (let i = 0; i < n; i++) { const yy = -i * 16; ctx.beginPath(); ctx.ellipse(0, yy, 44, 14, 0, 0, TAU); fs('#E8B334', 3); ctx.fillStyle = '#F6C445'; ctx.fillRect(-44, yy - 16, 88, 16); ctx.beginPath(); ctx.ellipse(0, yy - 16, 44, 14, 0, 0, TAU); fs('#F6C445', 3); } }); }
export function cash(x, y, s = 1, rot = 0) { sv(x, y, s, () => { ctx.rotate(rot); rr(-70, -38, 140, 76, 8); fs('#8CCB7A', 4); circle(0, 0, 22, '#5FA85A'); text('৳', 0, 2, 30, '#E9F7E2'); }); }
export function phone(x, y, s = 1, screen = '#BFE6F5') { sv(x, y, s, () => { rr(-34, -64, 68, 128, 10); fs('#2B2B35', 4); rr(-27, -54, 54, 100, 4); fs(screen, 0); }); }
export function bulb(x, y, s = 1, on = true, t = 0) { sv(x, y, s, () => { if (on) { circle(0, -30, 90 + Math.sin(t * 6) * 6, 'rgba(255,225,90,0.28)'); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; line([[Math.cos(a) * 62, -30 + Math.sin(a) * 62], [Math.cos(a) * 84, -30 + Math.sin(a) * 84]], P.ink, 6); } } ctx.beginPath(); ctx.arc(0, -34, 40, Math.PI * 0.78, Math.PI * 2.22); ctx.lineTo(16, 18); ctx.lineTo(-16, 18); ctx.closePath(); fs(on ? '#FFE066' : '#D8DCE2', 5); rr(-16, 16, 32, 26, 6); fs('#9AA3AE', 4); }); }
export function clock(x, y, s = 1, a = 0) { sv(x, y, s, () => { circle(0, 0, 56, P.ink); circle(0, 0, 49, '#FFFFFF'); for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU; line([[Math.sin(q) * 40, -Math.cos(q) * 40], [Math.sin(q) * 46, -Math.cos(q) * 46]], P.ink, 3); } line([[0, 0], [Math.sin(a) * 36, -Math.cos(a) * 36]], P.ink, 5); line([[0, 0], [Math.sin(a * 12) * 26, -Math.cos(a * 12) * 26]], P.red, 4); circle(0, 0, 5, P.ink); }); }
export function laptop(x, y, s = 1, o = {}) { sv(x, y, s, () => { ctx.beginPath(); ctx.moveTo(-70, -2); ctx.lineTo(70, -2); ctx.lineTo(56, -92); ctx.lineTo(-56, -92); ctx.closePath(); fs('#8E8AA0', 4); ctx.beginPath(); ctx.moveTo(-60, -10); ctx.lineTo(60, -10); ctx.lineTo(48, -86); ctx.lineTo(-48, -86); ctx.closePath(); fs(o.screen || '#2A3150', 0); rr(-84, -2, 168, 12, 5); fs('#B5B1C4', 4); }); }
export function desk(x, y, s = 1, w = 520) { sv(x, y, s, () => { rr(-w / 2, -26, w, 24, 6); fs('#9A6A3E', 5); for (const k of [-1, 1]) { ctx.fillStyle = '#7C5231'; ctx.fillRect(k * (w / 2 - 38) - 12, -2, 24, 190); outline(4); } }); }
export function cctv(x, y, s = 1, ang = 0.25) { sv(x, y, s, () => { line([[0, -40], [0, 0]], P.ink, 10); ctx.save(); ctx.rotate(ang); rr(-70, -40, 140, 64, 12); fs('#F1F1F4', 5); circle(60, -8, 22, P.ink); circle(60, -8, 9, '#4D6BFF'); circle(-46, -22, 5, P.red); text('CCTV', -8, -8, 26, P.ink, { weight: 800 }); ctx.restore(); }); }
export function trafficLight(x, y, s = 1, state = 'red') { sv(x, y, s, () => { ctx.fillStyle = '#4A4A55'; ctx.fillRect(-9, -330, 18, 330); outline(4); rr(-42, -520, 84, 200, 16); fs('#2E2E38', 5); for (const [k, c, on] of [[0, '#E8443A', 'red'], [1, '#F6C445', 'yellow'], [2, '#4CC26A', 'green']]) { circle(0, -480 + k * 62, 24, state === on ? c : '#4B4B55'); } }); }
export function car(x, y, s = 1, color = '#D9453A') { sv(x, y, s, () => { ctx.beginPath(); ctx.moveTo(-190, -30); ctx.lineTo(-190, -92); ctx.quadraticCurveTo(-170, -112, -120, -116); ctx.lineTo(-70, -190); ctx.quadraticCurveTo(-60, -204, -40, -204); ctx.lineTo(70, -204); ctx.quadraticCurveTo(92, -204, 104, -186); ctx.lineTo(140, -118); ctx.quadraticCurveTo(190, -112, 192, -80); ctx.lineTo(192, -30); ctx.closePath(); fs(color, 6); ctx.beginPath(); ctx.moveTo(-96, -120); ctx.lineTo(-60, -180); ctx.lineTo(-30, -180); ctx.lineTo(-30, -120); ctx.closePath(); fs('#CFE8F5', 4); ctx.beginPath(); ctx.moveTo(-8, -120); ctx.lineTo(-8, -180); ctx.lineTo(64, -180); ctx.lineTo(100, -120); ctx.closePath(); fs('#CFE8F5', 4); for (const wx of [-100, 112]) { circle(wx, -22, 44, P.ink); circle(wx, -22, 20, '#C9CCD4'); } }); }
export function plane(x, y, s = 1) { sv(x, y, s, () => { ctx.beginPath(); ctx.moveTo(-150, -20); ctx.quadraticCurveTo(-170, -50, -120, -56); ctx.lineTo(120, -56); ctx.quadraticCurveTo(190, -48, 190, -20); ctx.quadraticCurveTo(150, 12, 80, 14); ctx.lineTo(-100, 14); ctx.closePath(); fs('#FFFFFF', 5); ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(-100, -120); ctx.lineTo(-60, -120); ctx.lineTo(10, -50); ctx.closePath(); fs('#4D8FD0', 4); ctx.beginPath(); ctx.moveTo(-40, 6); ctx.lineTo(10, 70); ctx.lineTo(40, 70); ctx.lineTo(30, 6); ctx.closePath(); fs('#4D8FD0', 4); for (let i = 0; i < 5; i++) circle(-70 + i * 34, -32, 10, '#CFE8F5'); }); }
export function machine(x, y, s = 1, o = {}) { sv(x, y, s, () => { rr(-140, -22, 280, 22, 6); fs('#3B3B48', 4); rr(-124, -580, 248, 560, 22); fs(o.color || '#2F6FB7', 5); rr(-132, -650, 264, 70, 14); fs('#F2B33D', 5); text(o.label || 'মেশিন', 0, -614, 38, P.ink); rr(-100, -540, 150, 76, 8); fs('#15303A', 3); text(o.screen || '', -25, -502, 30, '#7CFFB2'); rr(66, -540, 36, 50, 6); fs('#F2B33D', 3); rr(-96, -440, 192, 210, 10); fs('#0E1B2B', 3); if (o.cup) cup(0, -238, 1.4, { drink: o.drink }); for (const [i, c] of ['#E8443A', '#4CC26A', '#F6C445'].entries()) circle(-60 + i * 60, -150, 20, c), ctx.beginPath(), ctx.arc(-60 + i * 60, -150, 20, 0, TAU), outline(3); }); }
export function shop(x, y, s = 1, label = 'দোকান', o = {}) { sv(x, y, s, () => { rr(-250, -330, 500, 330, 6); fs(o.wall || '#D9A66B', 6); for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#FFFFFF' : (o.awning || '#D5382B'); ctx.beginPath(); ctx.moveTo(-270 + i * 60, -330); ctx.lineTo(-210 + i * 60, -330); ctx.lineTo(-200 + i * 60, -270); ctx.lineTo(-260 + i * 60, -270); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.strokeRect(-270, -330, 540, 60); rr(-170, -440, 340, 90, 14); fs('#FFF6E3', 5); text(label, 0, -394, 46, P.ink); rr(-210, -230, 200, 150, 8); fs('#CFE8F5', 5); rr(30, -250, 150, 250, 8); fs('#8A5B3A', 5); circle(60, -120, 7, '#F6C445'); }); }
export function stall(x, y, s = 1, label = 'চা', o = {}) { sv(x, y, s, () => { for (const k of [-1, 1]) { ctx.fillStyle = '#7C5231'; ctx.fillRect(k * 214 - 8, -400, 16, 400); outline(4); } rr(-200, -230, 400, 230, 8); fs('#8A5B3A', 6); rr(-150, -190, 300, 60, 8); fs('#6E4529', 4); rr(-160, -300, 320, 64, 12); fs('#FFF6E3', 4); text(label, 0, -267, 38, P.ink); for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#FFFFFF' : '#D5382B'; ctx.beginPath(); ctx.moveTo(-240 + i * 60, -420); ctx.lineTo(-180 + i * 60, -420); ctx.lineTo(-172 + i * 60, -340); ctx.lineTo(-248 + i * 60, -340); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.strokeRect(-240, -420, 480, 80); }); }
export function sign(x, y, s = 1, txt = '', o = {}) { sv(x, y, s, () => { ctx.fillStyle = '#7C5231'; ctx.fillRect(-9, -180, 18, 180); outline(4); const w = Math.max(240, measure(txt, o.size || 54) + 70); rr(-w / 2, -300, w, 130, 14); fs(o.bg || '#FFF6E3', 6); text(txt, 0, -234, o.size || 54, o.fg || P.red); }); }
export function bike(x, y, s = 1, o = {}) { const c = o.color || '#D5382B', sp = o.spin || 0; sv(x, y, s, () => { for (const wx of [-150, 150]) { circle(wx, -96, 98, P.ink); circle(wx, -96, 84, '#F4EFE6'); for (let i = 0; i < 8; i++) { const a = sp + (i / 8) * TAU; line([[wx, -96], [wx + Math.cos(a) * 84, -96 + Math.sin(a) * 84]], '#8C8C96', 2.5); } circle(wx, -96, 9, P.ink); }
  line([[-150, -96], [-20, -96], [90, -250], [-60, -250], [-150, -96]], P.ink, 17); line([[-150, -96], [-20, -96], [90, -250], [-60, -250], [-150, -96]], c, 11); line([[-20, -96], [-60, -250]], P.ink, 17); line([[-20, -96], [-60, -250]], c, 11);
  line([[90, -250], [150, -96]], P.ink, 15); line([[90, -250], [150, -96]], '#8C8C96', 9); line([[90, -250], [78, -292], [128, -302]], P.ink, 10); rr(-96, -278, 78, 22, 10); fs(P.ink, 3); circle(-20, -96, 16, '#8C8C96'); }); }
export function pump(x, y, s = 1, t = 0) { const p = o2(t); function o2(tt) { return Math.abs(Math.sin(tt * 5)) * 36; } sv(x, y, s, () => { rr(-60, -16, 120, 16, 6); fs('#3B3B48', 4); rr(-22, -300, 44, 290, 10); fs('#E8443A', 5); ctx.fillStyle = '#B6B9C4'; ctx.fillRect(-7, -420 + p, 14, 130); outline(3); rr(-70, -450 + p, 140, 28, 12); fs(P.ink, 3); }); }
export function scaleBal(x, y, s = 1, tilt = 0, left = null, right = null) { sv(x, y, s, () => { ctx.fillStyle = '#4A4A55'; ctx.fillRect(-12, -380, 24, 380); outline(4); rr(-100, -16, 200, 16, 6); fs('#3B3B48', 4); circle(0, -380, 22, '#F6C445'); ctx.save(); ctx.translate(0, -380); ctx.rotate(tilt); line([[-260, 0], [260, 0]], P.ink, 16); line([[-260, 0], [260, 0]], '#F6C445', 10); for (const [sx, f] of [[-260, left], [260, right]]) { ctx.save(); ctx.translate(sx, 0); ctx.rotate(-tilt); line([[0, 0], [-70, 150]], P.ink, 4); line([[0, 0], [70, 150]], P.ink, 4); ctx.beginPath(); ctx.ellipse(0, 150, 100, 22, 0, 0, Math.PI); fs('#F6C445', 5); if (f) f(); ctx.restore(); } ctx.restore(); }); }

// ---------------------------------------------------------------- icons + overlays
export function xMark(x, y, s = 1) { if (s <= 0) return; sv(x, y, s, () => { circle(0, 0, 58, P.ink); circle(0, 0, 53, '#E8443A'); line([[-22, -22], [22, 22]], '#FFFFFF', 13); line([[22, -22], [-22, 22]], '#FFFFFF', 13); }); }
export function tick(x, y, s = 1) { if (s <= 0) return; sv(x, y, s, () => { circle(0, 0, 58, P.ink); circle(0, 0, 53, '#3DB56A'); line([[-24, 2], [-7, 20], [26, -18]], '#FFFFFF', 13); }); }
export function sparkle(x, y, s = 1, t = 0) { if (s <= 0) return; sv(x, y, s * (1 + 0.12 * Math.sin(t * 8)), () => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU - Math.PI / 2, r = i % 2 ? 14 : 46; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); fs('#FFE066', 4); }); }
export function qmark(x, y, s = 1, t = 0) { if (s <= 0) return; sv(x, y, s, () => { ctx.rotate(Math.sin(t * 4) * 0.08); text('?', 0, 0, 150, '#F2A33A', { stroke: P.ink, weight: 900 }); }); }
export function exclaim(x, y, s = 1, t = 0) { if (s <= 0) return; sv(x, y, s, () => { ctx.rotate(Math.sin(t * 9) * 0.1); text('!', 0, 0, 150, '#E8443A', { stroke: P.ink, weight: 900 }); }); }
export function tag(txt, x, y, o = {}) {              // pop-up label: white / gold / red box with an ink outline
  const sc = o.sc ?? 1; if (sc <= 0) return; const size = o.size || 54, lines = String(txt).split('\n'), pad = size * 0.55, w = Math.max(...lines.map((l) => measure(l, size))) + pad * 2, hh = lines.length * size * 1.2 + pad * 0.9;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(sc, sc);
  rr(-w / 2 + 6, -hh / 2 + 8, w, hh, 18); ctx.fillStyle = 'rgba(30,20,30,0.20)'; ctx.fill(); rr(-w / 2, -hh / 2, w, hh, 18); fs(o.bg || '#FFFFFF', 5);
  lines.forEach((l, i) => text(l, 0, (i - (lines.length - 1) / 2) * size * 1.2 + 2, size, o.fg || P.red)); ctx.restore();
}
export function bubble(txt, x, y, o = {}) {           // speech bubble with a tail toward (o.tx, o.ty)
  const sc = o.sc ?? 1; if (sc <= 0) return; const size = o.size || 50, lines = String(txt).split('\n'), pad = size * 0.6, w = Math.max(...lines.map((l) => measure(l, size))) + pad * 2, hh = lines.length * size * 1.2 + pad;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); const tx = (o.tx ?? x) - x, ty = (o.ty ?? y + 160) - y;
  ctx.beginPath(); ctx.roundRect(-w / 2, -hh / 2, w, hh, 28); ctx.moveTo(clamp(tx * 0.3, -w / 2 + 40, w / 2 - 80) - 16, hh / 2 - 2); ctx.lineTo(tx, ty); ctx.lineTo(clamp(tx * 0.3, -w / 2 + 40, w / 2 - 80) + 26, hh / 2 - 2); fs('#FFFFFF', 5);
  rr(-w / 2 + 3, -hh / 2 + 3, w - 6, hh - 6, 26); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.fillRect(clamp(tx * 0.3, -w / 2 + 40, w / 2 - 80) - 12, hh / 2 - 8, 34, 8);
  lines.forEach((l, i) => text(l, 0, (i - (lines.length - 1) / 2) * size * 1.2 + 2, size, o.fg || P.ink)); ctx.restore();
}
export function pill(txt, x = 540, y = 165, sc = 1) {  // the small chapter label at the top
  if (sc <= 0) return; const size = 40, w = measure(txt, size) + 100; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  rr(-w / 2, -36, w, 72, 36); fs('#FFFFFF', 5); circle(-w / 2 + 34, 0, 11, P.ink); text(txt, 18, 3, size, P.ink); ctx.restore();
}
export function think(x, y, s, inner) { if (s <= 0) return; sv(x, y, s, () => { for (const [dx, dy, r] of [[-70, 110, 10], [-50, 70, 16]]) circle(dx, dy, r, '#FFFFFF'), ctx.beginPath(), ctx.arc(dx, dy, r, 0, TAU), outline(3); rr(-110, -90, 220, 150, 70); fs('#FFFFFF', 5); if (inner) inner(); }); }
