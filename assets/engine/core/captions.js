// Captions (Toon Story): the whole spoken line sits in a cream rounded box on the road, 1-3 lines, keywords in red.
// Script line: "text": "যে জিনিস *ফ্রি* দিচ্ছে, সেটা না নেয়া মানেই *অকৃতজ্ঞতা*!"   ("*" before a word = red).
// Optional "caps": "first part | second part" splits a long line into boxes that follow each other; "karaoke": true in script.json
// adds a soft highlight on the word being spoken. Text can be Bangla, Hindi or English: words.json carries the caption words.
import { ctx, clamp, lerp, seg, eob, rr } from './lib.js';
import { T, lineWords } from './timing.js';
import { P, FONT } from './kit.js';

export const CAP = { y: 1500, maxW: 820, size: 62, lh: 90, padX: 46, padY: 32 };
const nm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{M}\p{N}']+/gu, '');
let caps = [], karaoke = false;

export function buildCaptions(script) {
  caps = []; karaoke = !!script.karaoke;
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const chunks = (ln.caps ? ln.caps.split('|') : [ln.text]).map((s) => s.trim()).filter(Boolean); let from = 0;
    chunks.forEach((c) => {
      const toks = c.split(/\s+/).filter((x) => nm(x)).map((x, k) => ({ txt: x.replace(/\*/g, ''), hi: x.includes('*'), wi: Math.min(ws.length - 1, from + k) }));
      if (!toks.length) return;
      caps.push({ line: i, s: ws[Math.min(ws.length - 1, from)].s - 0.05, words: toks, ws }); from += toks.length;
    });
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.line === c.line ? next.s : (next.s - lineEnd > 0.7 ? lineEnd + 0.35 : next.s)) : T.dur; });
  return caps;
}
export const captionList = () => caps;

function layout(c) {
  if (c.lay) return c.lay; ctx.font = FONT(700, CAP.size); const sp = ctx.measureText(' ').width, rows = [[]]; let x = 0;
  for (const w of c.words) { w.w = ctx.measureText(w.txt).width; if (x + w.w > CAP.maxW && rows[rows.length - 1].length) { rows.push([]); x = 0; } rows[rows.length - 1].push(w); x += w.w + sp; }
  const rw = rows.map((r) => r.reduce((a, w) => a + w.w, 0) + sp * (r.length - 1));
  return (c.lay = { rows, rw, sp, bw: Math.max(...rw) + CAP.padX * 2, bh: rows.length * CAP.lh + CAP.padY * 2 });
}

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, L = layout(c), sc = lt < 0.16 ? lerp(0.9, 1, eob(seg(lt, 0, 0.16))) : 1, y = CAP.y;
  ctx.save(); ctx.globalAlpha = clamp(lt / 0.07); ctx.translate(540, y); ctx.scale(sc, sc);
  rr(-L.bw / 2 + 6, -L.bh / 2 + 9, L.bw, L.bh, 40); ctx.fillStyle = 'rgba(30,20,30,0.22)'; ctx.fill();
  rr(-L.bw / 2, -L.bh / 2, L.bw, L.bh, 40); ctx.fillStyle = P.cream; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.font = FONT(700, CAP.size); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  L.rows.forEach((r, ri) => {
    let x = -L.rw[ri] / 2; const yy = -L.bh / 2 + CAP.padY + CAP.lh * (ri + 0.5) + 2;
    for (const w of r) {
      const hw = c.ws[w.wi], on = karaoke && t >= hw.s - 0.02 && t < hw.e + 0.08;
      if (on) { rr(x - 8, yy - CAP.lh * 0.42, w.w + 16, CAP.lh * 0.84, 16); ctx.fillStyle = 'rgba(246,196,69,0.55)'; ctx.fill(); }
      const col = w.hi ? P.red : P.ink; ctx.fillStyle = col; ctx.fillText(w.txt, x, yy); ctx.lineWidth = CAP.size * 0.028; ctx.strokeStyle = col; ctx.strokeText(w.txt, x, yy);
      x += w.w + L.sp;
    }
  });
  ctx.restore();
}
