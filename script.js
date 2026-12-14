const tela = document.getElementById('cena');
const ctx = tela.getContext('2d');
const TAU = Math.PI * 2;
let W, H, U, dpr;

/* ---------- Paisagens (a música é uma só: musica.mp3) ---------- */
const CENAS = [
  { legenda: 'Céu e mar' },
  { legenda: 'São Paulo' },
  { legenda: 'Noite de vitrais' },
  { legenda: 'Em casa, com quem você ama\u00a0✨' }
];

/* ---------- Pincéis ---------- */
function ret(x, y, l, a, cor) { ctx.fillStyle = cor; ctx.fillRect(x, y, l, a); }
function oval(x, y, rx, ry, cor, giro = 0) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, giro, 0, TAU);
  ctx.fill();
}
function forma(pontos, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  pontos.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.fill();
}
function ceu(cores) {
  const g = ctx.createLinearGradient(0, 0, 0, H * .7);
  cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c));
  ret(0, 0, W, H, g);
}
function estrelas(t) {
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * .8 + i));
    oval((i * 137.5) % W, (i * 71.3) % (H * .45), i % 7 ? .9 : 1.6, i % 7 ? .9 : 1.6, '#fff');
  }
  ctx.globalAlpha = 1;
}
function agua(y, cima, baixo, t) {
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, cima);
  g.addColorStop(1, baixo);
  ret(0, y, W, H - y, g);
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 34; i++) {
    const x = (i * 97 + t * 14) % (W + 60) - 30;
    const yy = y + 8 + ((i * 53) % Math.max(H - y - 16, 1));
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.quadraticCurveTo(x + 12, yy - 4 + Math.sin(t * 2 + i) * 2, x + 24, yy);
    ctx.stroke();
  }
}

/* ---------- Patos ---------- */
function pato(x, y, s, mae, t, fase, andando, direcao, adulto) {
  const branco = mae || adulto, cor = branco ? '#fffaf0' : '#ffe267';
  ctx.save();
  ctx.translate(x, y + Math.sin(t * (andando ? 9 : 2.6) + fase) * s * .08);
  ctx.scale(direcao, 1);
  ctx.rotate(Math.sin(t * (andando ? 4.5 : 1.3) + fase) * (andando ? .09 : .045)); // gingado
  if (andando) { // patinhas com pé de pato
    for (const k of [-1, 1]) {
      const ang = t * 9 + fase + (k > 0 ? Math.PI : 0);
      const px = k * s * .18 + Math.sin(ang) * s * .34, py = s * .46 - Math.max(Math.cos(ang), 0) * s * .2;
      ctx.strokeStyle = '#f28a1e';
      ctx.lineWidth = s * .12;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(k * s * .18, -s * .05); ctx.lineTo(px, py); ctx.stroke();
      forma([[px - s * .08, py], [px + s * .34, py + s * .09], [px - s * .1, py + s * .1]], '#ff9d2e');
    }
  }
  const corpo = ctx.createLinearGradient(0, -s * .85, 0, s * .2);
  corpo.addColorStop(0, '#ffffff');
  corpo.addColorStop(1, '#ddd2ec');
  ctx.fillStyle = branco ? corpo : cor;
  ctx.beginPath(); // corpo com rabinho arrebitado
  ctx.moveTo(-s * 1.25, -s * (.92 + Math.sin(t * 7 + fase) * .06));
  ctx.quadraticCurveTo(-s * .75, -s * .66, -s * .35, -s * .74);
  ctx.bezierCurveTo(s * .2, -s * .85, s * .95, -s * .75, s * .92, -s * .3);
  ctx.bezierCurveTo(s * .9, s * .15, s * .3, s * .25, -s * .15, s * .2);
  ctx.bezierCurveTo(-s * .8, s * .16, -s * 1.02, -s * .4, -s * 1.25, -s * .92);
  ctx.fill();
  oval(s * .5, -s * .7, s * .3, s * .42, cor, .35); // pescoço
  ctx.save(); // asa batendo, com penas
  ctx.translate(s * .28, -s * .45);
  ctx.rotate(Math.max(Math.sin(t * 1.4 + fase), 0) * Math.sin(t * 13) * .28);
  for (let i = 0; i < 3; i++)
    oval(-s * (.34 + i * .15), s * (.04 + i * .075), s * (.45 - i * .08), s * (.2 - i * .035), (branco ? ['#e6dcf2', '#d8cbe8', '#c9b9de'] : ['#ffd84a', '#f6c93c', '#ebb832'])[i], -.16);
  ctx.restore();
  oval(s * .57, -s * 1.02, s * .48, s * .46, cor);
  ctx.fillStyle = '#ff9d2e'; // bico
  ctx.beginPath();
  ctx.moveTo(s * .95, -s * 1.08);
  ctx.quadraticCurveTo(s * 1.25, -s * 1.04, s * 1.38, -s * .88);
  ctx.quadraticCurveTo(s * 1.15, -s * .76, s * .94, -s * .84);
  ctx.fill();
  ctx.strokeStyle = '#d8741a';
  ctx.lineWidth = s * .035;
  ctx.beginPath(); ctx.moveTo(s * .97, -s * .92); ctx.lineTo(s * 1.33, -s * .89); ctx.stroke();
  const piscando = (t + fase) % 4 < .14;
  oval(s * .72, -s * 1.12, s * .085, piscando ? s * .015 : s * .11, '#2a1a2e');
  if (!piscando) oval(s * .745, -s * 1.15, s * .03, s * .035, '#fff');
  oval(s * .63, -s * .87, s * .14, s * .085, 'rgba(255,120,150,.55)');
  if (mae) {
    forma([[s * .43, -s * 1.42], [s * .1, -s * 1.66], [s * .08, -s * 1.28]], '#ffb6d2'); // lacinho
    forma([[s * .43, -s * 1.42], [s * .76, -s * 1.68], [s * .8, -s * 1.3]], '#ffb6d2');
    oval(s * .43, -s * 1.43, s * .1, s * .1, '#f487b2');
  } else if (adulto === 'cachecol') {
    oval(s * .52, -s * .62, s * .34, s * .13, '#d92f45', .12);
    forma([[s * .62, -s * .6], [s * .86, -s * .1], [s * .62, -s * .06], [s * .46, -s * .58]], '#d92f45');
  } else if (adulto === 'gravata') {
    forma([[s * .62, -s * .62], [s * .36, -s * .78], [s * .36, -s * .46]], '#3f6fd8');
    forma([[s * .62, -s * .62], [s * .88, -s * .78], [s * .88, -s * .46]], '#3f6fd8');
    oval(s * .62, -s * .62, s * .09, s * .09, '#2a4ea8');
  }
  ctx.restore();
}
function familia(x, y, t, andando, direcao) {
  pato(x, y, U * .08, true, t, 0, andando, direcao);
}

/* ---------- Efeitos que nascem do toque ---------- */
let efeitos = [];
const DESEJOS = ['paz', 'descanso', 'alegria', 'saúde', 'abraços', 'sonhos', 'família', 'leveza'];
let desejo = 0;

function gaivota(x, y, s, t, fase, cor = '#fff') {
  const bate = Math.sin(t * 6 + fase);
  ctx.save();
  ctx.translate(x, y - bate * s * .1);
  ctx.fillStyle = cor;
  for (const k of [-1, 1]) {
    const ponta = -bate * s * .65;
    ctx.beginPath();
    ctx.moveTo(0, -s * .08);
    ctx.quadraticCurveTo(k * s * .5, -s * .7 + ponta * .3, k * s * 1.25, ponta);
    ctx.quadraticCurveTo(k * s * .6, -s * .2 + ponta * .3, 0, s * .12);
    ctx.fill();
    oval(k * s * 1.14, ponta * .92, s * .13, s * .05, '#4a5578', k * -bate * .4);
  }
  oval(0, 0, s * .2, s * .3, cor);
  oval(0, -s * .22, s * .13, s * .12, cor);
  forma([[-s * .05, -s * .2], [s * .05, -s * .2], [0, -s * .36]], '#ffb020');
  ctx.restore();
}
function corpoGolfinho(s, cauda) {
  const dorso = ctx.createLinearGradient(0, -s * .5, 0, s * .4);
  dorso.addColorStop(0, '#31548c');
  dorso.addColorStop(.55, '#6f95cc');
  dorso.addColorStop(1, '#b9d0f0');
  ctx.fillStyle = dorso;
  ctx.save(); // cauda que bate
  ctx.translate(-s * 1.15, 0);
  ctx.rotate(cauda);
  ctx.beginPath();
  ctx.moveTo(s * .1, -s * .09);
  ctx.quadraticCurveTo(-s * .2, -s * .1, -s * .55, -s * .48);
  ctx.quadraticCurveTo(-s * .42, -s * .12, -s * .34, 0);
  ctx.quadraticCurveTo(-s * .42, s * .14, -s * .58, s * .42);
  ctx.quadraticCurveTo(-s * .2, s * .1, s * .1, s * .08);
  ctx.fill();
  ctx.restore();
  ctx.beginPath(); // barbatana de cima
  ctx.moveTo(-s * .3, -s * .42);
  ctx.quadraticCurveTo(-s * .35, -s * .8, -s * .62, -s * .92);
  ctx.quadraticCurveTo(0, -s * .9, s * .25, -s * .44);
  ctx.fill();
  ctx.beginPath(); // corpo
  ctx.moveTo(s * 1.55, s * .08);
  ctx.quadraticCurveTo(s * 1.25, -s * .04, s * 1.05, -s * .1);
  ctx.bezierCurveTo(s * .9, -s * .46, s * .35, -s * .52, -s * .1, -s * .48);
  ctx.bezierCurveTo(-s * .6, -s * .42, -s * .95, -s * .2, -s * 1.22, -s * .08);
  ctx.lineTo(-s * 1.22, s * .08);
  ctx.bezierCurveTo(-s * .85, s * .14, -s * .4, s * .4, s * .2, s * .37);
  ctx.bezierCurveTo(s * .75, s * .34, s * 1.05, s * .2, s * 1.55, s * .08);
  ctx.fill();
  ctx.fillStyle = '#eef5ff'; // barriga
  ctx.beginPath();
  ctx.moveTo(s * 1.42, s * .11);
  ctx.bezierCurveTo(s * .7, s * .04, -s * .2, s * .12, -s * .9, s * .09);
  ctx.bezierCurveTo(-s * .4, s * .36, s * .7, s * .42, s * 1.42, s * .11);
  ctx.fill();
  ctx.fillStyle = '#3d619b'; // nadadeira
  ctx.beginPath();
  ctx.moveTo(s * .45, s * .18);
  ctx.quadraticCurveTo(s * .25, s * .72, -s * .12, s * .76);
  ctx.quadraticCurveTo(s * .08, s * .45, s * .12, s * .24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; // brilho molhado e sorriso
  ctx.lineWidth = s * .05;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * .6, -s * .27); ctx.quadraticCurveTo(s * .15, -s * .47, s * .75, -s * .28); ctx.stroke();
  ctx.strokeStyle = '#1d3560';
  ctx.lineWidth = s * .025;
  ctx.beginPath(); ctx.moveTo(s * 1.5, s * .08); ctx.quadraticCurveTo(s * 1.15, s * .12, s * .98, s * .02); ctx.stroke();
  oval(s * .9, -s * .1, s * .07, s * .07, '#101c38');
  oval(s * .925, -s * .125, s * .025, s * .025, '#fff');
}
function respingo(x, y, d, forca) {
  if (d < 0 || d > .9) return;
  ctx.globalAlpha = 1 - d / .9;
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI * (.12 + .76 * i / 15), v = forca * (.7 + (i * 7 % 5) / 7);
    oval(x + Math.cos(a) * v * d, y + Math.sin(a) * v * d * 1.6 + forca * 2.2 * d * d, 2.6, 3.4, i % 3 ? '#dff4ff' : '#fff');
  }
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  for (const atraso of [0, .2]) {
    const r = Math.max(d - atraso, 0);
    ctx.beginPath(); ctx.ellipse(x, y, 8 + r * forca * .9, 3 + r * forca * .24, 0, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function golfinho(x, y, s, d, dir) {
  const salto = 1.7, k = d / salto, larg = s * 4.6, alt = s * 3;
  respingo(x - dir * larg / 2, y, d, s * 2.2);
  respingo(x + dir * larg / 2, y, d - salto * .9, s * 2.4);
  if (k < 0 || k > 1) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, y + 2); ctx.clip(); // sai e entra na água
  ctx.translate(x + dir * (k - .5) * larg, y + s * .5 - Math.sin(k * Math.PI) * alt);
  ctx.scale(dir, 1);
  ctx.rotate(Math.atan2(-Math.cos(k * Math.PI) * Math.PI * alt, larg)); // segue a curva
  corpoGolfinho(s, Math.sin(d * 13) * .32);
  ctx.restore();
}
function lanterna(x, y, s, palavra) {
  const pisca = 1 + Math.sin(x * .3 + y * .2) * .08;
  const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3.4 * pisca);
  g.addColorStop(0, 'rgba(255,190,100,.55)');
  g.addColorStop(1, 'rgba(255,190,100,0)');
  oval(x, y, s * 3.4, s * 3.4, g);
  const papel = ctx.createLinearGradient(x, y - s, x, y + s);
  papel.addColorStop(0, '#f07a45');
  papel.addColorStop(1, '#ffe0a0');
  ctx.fillStyle = papel;
  ctx.beginPath();
  ctx.moveTo(x - s * .55, y + s);
  ctx.bezierCurveTo(x - s * 1.05, y, x - s * .9, y - s * 1.25, x, y - s * 1.25);
  ctx.bezierCurveTo(x + s * .9, y - s * 1.25, x + s * 1.05, y, x + s * .55, y + s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,60,30,.35)';
  ctx.lineWidth = 1;
  for (const k of [-.45, 0, .45]) {
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.22); ctx.quadraticCurveTo(x + k * s * 1.9, y, x + k * s, y + s); ctx.stroke();
  }
  ret(x - s * .58, y + s * .92, s * 1.16, s * .16, '#8a3b2a');
  oval(x, y + s * .7, s * .22, s * .36 * pisca, '#fffbe0');
  if (palavra) {
    ctx.fillStyle = '#fff';
    ctx.font = `italic ${Math.max(14, s * 1.2)}px Georgia`;
    ctx.textAlign = 'center';
    ctx.fillText(palavra, x, y + s * 2.6);
  }
}
function rojao(e, d) { // sobe deixando um rastro e abre no céu
  const SUBIDA = .8;
  if (d < SUBIDA) {
    const k = d / SUBIDA, chao = H * .74;
    for (let i = 0; i < 9; i++) {
      const p = Math.max(k - i * .035, 0), sobe = 1 - (1 - p) * (1 - p);
      ctx.globalAlpha = 1 - i * .1;
      oval(e.x + Math.sin(p * 9 + e.x) * 3, chao + (e.y - chao) * sobe, 2.6 - i * .2, 2.6 - i * .2, i ? e.cor : '#fff');
    }
    ctx.globalAlpha = 1;
    return;
  }
  const k = (d - SUBIDA) / (e.dura - SUBIDA), abre = 1 - Math.pow(1 - k, 3), queda = k * k * U * .06;
  const raio = U * .17 * e.tam, some = Math.min((1 - k) * 1.8, 1);
  const clarao = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, raio * 1.3);
  clarao.addColorStop(0, e.cor);
  clarao.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = Math.max(.35 - k, 0);
  oval(e.x, e.y, raio * 1.3, raio * 1.3, clarao);
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  [[28, 1, e.cor], [18, .66, '#fff3c4'], [10, .34, '#fff']].forEach(([n, alcance, cor], anel) => {
    ctx.strokeStyle = cor;
    for (let j = 0; j < n; j++) {
      const a = j * TAU / n + anel * .2, r = raio * alcance * abre, c = Math.cos(a), sen = Math.sin(a);
      const x = e.x + c * r, y = e.y + sen * r + queda, rabo = Math.min(r, raio * .2 * (1 - k));
      ctx.globalAlpha = some * .55;
      ctx.beginPath(); ctx.moveTo(x - c * rabo, y - sen * rabo); ctx.lineTo(x, y); ctx.stroke();
      ctx.globalAlpha = some * (k > .55 ? .4 + .6 * Math.abs(Math.sin(d * 14 + j * 2)) : 1); // cintila no fim
      oval(x, y, 2.4, 2.4, cor);
    }
  });
  ctx.globalAlpha = 1;
}
function explosao(x, y, k, cor) {
  ctx.globalAlpha = Math.max(1 - k, 0);
  for (let j = 0; j < 22; j++) {
    const a = j * TAU / 22, d = U * (j % 2 ? .17 : .12) * (1 - Math.pow(1 - k, 3));
    oval(x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 30, 2.2, 2.2, cor);
  }
  ctx.globalAlpha = 1;
}
function coracaoDePetalas(t, cor) {
  for (let i = 0; i < 22; i++) {
    const k = (t * (.035 + (i % 4) * .006) + i * .173) % 1;
    ctx.globalAlpha = Math.sin(k * Math.PI) * .85;
    oval(((i * .381) % 1) * W + Math.sin(t + i) * 24, k * H, 5, 2.8, cor[i % cor.length], t + i);
  }
  ctx.globalAlpha = 1;
}
function desenharEfeitos(t) {
  efeitos = efeitos.filter(e => t - e.t < e.dura);
  for (const e of efeitos) {
    const d = t - e.t, k = d / e.dura;
    if (d < 0) continue;
    if (e.tipo === 'golfinho') {
      golfinho(e.x, e.y, U * .075, d, e.dir);
    } else if (e.tipo === 'gaivota') {
      gaivota(e.x + e.vx * d, e.y - d * 26 + Math.sin(d * 3) * 6, U * .04, t, e.vx);
    } else if (e.tipo === 'lanterna') {
      ctx.globalAlpha = Math.min((1 - k) * 4, 1);
      lanterna(e.x + Math.sin(d + e.x) * 14, e.y - d * H * .07, U * .032, e.palavra);
      ctx.globalAlpha = 1;
    } else if (e.tipo === 'rojao') {
      rojao(e, d);
    } else explosao(e.x, e.y, k, e.cor);
  }
}

/* ---------- O que ela descobre (cada lugar dá um enfeite) ---------- */
const BILHETES = [
  'Você aguentou firme, mesmo quando foi difícil.',
  'Cada dia de estudo te trouxe mais perto.',
  'Agora pode respirar. Você chegou.'
];
const progresso = { garrafas: new Set(), casa: 0, casaEm: 0, desejo: '', enfeites: new Set() };
let chegada = 0; // quando ela entrou na paisagem atual

function posGarrafa(i, t) {
  const h = H * .58;
  return { x: W * [.17, .5, .83][i] + Math.sin(t * .6 + i * 2) * 10, y: h + (H - h) * [.3, .42, .2][i] + Math.sin(t * 1.8 + i) * 4, s: U * .055 };
}
function garrafas(t) {
  for (let i = 0; i < 3; i++) {
    const espera = t - chegada - 1 - i * 4; // chegam uma de cada vez
    if (espera < 0) continue;
    const { x, y, s } = posGarrafa(i, t), lida = progresso.garrafas.has(i);
    ctx.save();
    ctx.globalAlpha = Math.min(espera, 1) * (lida ? .55 : 1);
    if (!lida) oval(x, y, s * (1.7 + Math.sin(t * 4 + i) * .2), s * 1.3, 'rgba(255,245,170,.35)');
    ctx.translate(x, y);
    ctx.rotate(-.35 + Math.sin(t * 1.4 + i) * .15);
    oval(-s * .2, 0, s * .85, s * .46, 'rgba(190,255,225,.85)');
    ret(s * .45, -s * .18, s * .55, s * .36, 'rgba(190,255,225,.85)');
    ret(s * .98, -s * .2, s * .24, s * .4, '#a9754a');
    ret(-s * .7, -s * .2, s * .9, s * .4, '#fff1d0');
    ret(-s * .3, -s * .22, s * .12, s * .44, '#e86d9f');
    oval(-s * .35, -s * .28, s * .45, s * .07, 'rgba(255,255,255,.8)');
    ctx.restore();
  }
}
function casaDela(t) {
  const x = W / 2, chao = H * .80, l = U * .34, a = U * .2, n = progresso.casa;
  oval(x, chao + 2, l * .72, U * .024, 'rgba(20,70,50,.35)'); // sombra da casa
  if (!n) { // terreno com plaquinha
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - l / 2, chao - a, l, a);
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff';
    ctx.font = `italic ${Math.max(13, U * .042)}px Georgia`;
    ctx.textAlign = 'center';
    ctx.fillText('sua casa', x, chao - a / 2 + Math.sin(t * 3) * 3);
    return;
  }
  const surge = parte => { // cada peça "brota" ao ser colocada
    const k = parte === n ? Math.min((t - progresso.casaEm) / .5, 1) : 1;
    return 1 + Math.sin(k * Math.PI) * .18 - (1 - k) * .8;
  };
  ctx.save();
  ctx.translate(x, chao);
  ctx.scale(1, surge(1));
  ret(-l / 2, -a, l, a, '#fff3e6');
  ret(l * .28, -a, l * .22, a, '#f0dcd4');
  ctx.restore();
  if (n >= 2) {
    ctx.save();
    ctx.translate(x, chao - a);
    ctx.scale(1, surge(2));
    ret(l * .2, -a * .7, l * .09, a * .45, '#8a3f58');
    forma([[-l * .58, 2], [0, -a * .78], [l * .58, 2]], '#d9567f');
    oval(0, -a * .27, l * .07, l * .07, n >= 4 ? '#ffe58a' : '#7fb6e8');
    ctx.restore();
  }
  if (n >= 3) {
    ctx.save();
    ctx.translate(x, chao);
    ctx.scale(surge(3), surge(3));
    ogiva(0, 0, l * .2, a * .68, '#3f6fb5');
    oval(l * .05, -a * .28, 2.5, 2.5, '#ffe58a');
    for (const k of [-1, 1]) {
      const px = k * l * .31;
      if (n >= 4) oval(px, -a * .5, l * .18, l * .18, 'rgba(255,225,130,.35)');
      ogiva(px, -a * .28, l * .17, a * .48, n >= 4 ? '#ffe58a' : '#7fb6e8');
      ret(px - 1, -a * .74, 2, a * .46, '#fff3e6');
      ret(px - l * .11, -a * .28, l * .22, a * .07, '#8a3f58');
    }
    ctx.restore();
  }
  if (n >= 4) { // jardim florido
    for (let i = 0; i < 18; i++) {
      const lado = i % 2 ? 1 : -1, fx = x + lado * (l * .16 + (i * 13 % 40) / 40 * l * .62);
      const fy = chao + (i * 7 % 5) - 2;
      ret(fx - 1, fy - 7, 2, 9, '#2f7a4c');
      oval(fx, fy - 9 + Math.sin(t * 2 + i), 4, 4, ['#ff9fc6', '#fff', '#ffd23f'][i % 3]);
      oval(fx, fy - 9 + Math.sin(t * 2 + i), 1.4, 1.4, '#b4447c');
    }
  }
}
function desejoNoCeu(t) {
  if (!progresso.desejo) return;
  const x = W * .5 + Math.sin(t * .4) * W * .06, y = H * .2 + Math.sin(t * .9) * 6, s = U * .035;
  lanterna(x, y, s);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  let tam = Math.max(15, U * .048);
  ctx.font = `italic ${tam}px Georgia`;
  const largura = ctx.measureText(progresso.desejo).width;
  if (largura > W * .9) ctx.font = `italic ${tam * W * .9 / largura}px Georgia`;
  ctx.fillText(progresso.desejo, W / 2, y + s * 3);
}

/* ---------- 1. Mar e casinhas brancas ---------- */
function nuvem(x, y, s) {
  const tufos = [[-1, .1, .6], [-.3, -.25, .85], [.5, -.1, .72], [1.15, .15, .5], [0, .2, .9]];
  for (const [dx, dy, r] of tufos) oval(x + dx * s, y + dy * s + s * .14, r * s, r * s * .6, 'rgba(255,185,200,.6)');
  for (const [dx, dy, r] of tufos) oval(x + dx * s, y + dy * s, r * s, r * s * .6, '#fff');
}
function casa(x, y, l, a, cupula) {
  ret(x, y - a, l, a, '#fffdf8');
  ret(x + l * .74, y - a, l * .26, a, '#dfe5f2');
  if (cupula) {
    ctx.fillStyle = '#1f4ed8';
    ctx.beginPath(); ctx.arc(x + l / 2, y - a, l * .36, Math.PI, 0); ctx.fill();
    ret(x + l / 2 - 1, y - a - l * .5, 2, l * .16, '#fffdf8');
  }
  ctx.fillStyle = '#2f62d9';
  for (const px of [.18, .55]) {
    ctx.beginPath();
    ctx.arc(x + l * (px + .09), y - a * .55, l * .09, Math.PI, 0);
    ctx.lineTo(x + l * (px + .18), y - a * .25);
    ctx.lineTo(x + l * px, y - a * .25);
    ctx.fill();
  }
}
function cenaMar(t) {
  ceu(['#2f5fbf', '#7db8ee', '#ffc2cf', '#ffd9a0']);
  const sx = W / 2, sy = H * .55, sr = U * .13;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(t * .05);
  for (let i = 0; i < 16; i++) { // raios de sol
    ctx.rotate(TAU / 16);
    forma([[0, 0], [U * .9, -U * .05], [U * .9, U * .05]], 'rgba(255,240,190,.12)');
  }
  ctx.restore();
  const brilho = ctx.createRadialGradient(sx, sy, sr * .5, sx, sy, sr * 3);
  brilho.addColorStop(0, 'rgba(255,230,160,.8)');
  brilho.addColorStop(1, 'rgba(255,230,160,0)');
  oval(sx, sy, sr * 3, sr * 3, brilho);
  oval(sx, sy, sr, sr, '#fff0b8');
  for (let i = 0; i < 3; i++)
    gaivota((i * W * .23 + t * (16 + i * 3)) % (W + 80) - 40, H * (.28 + (i % 3) * .06) + Math.sin(t + i) * 8, U * (.022 + (i % 2) * .008), t, i);
  for (let i = 0; i < 2; i++)
    nuvem((i * W * .34 + t * (7 + i * 2)) % (W + 240) - 120, H * (.12 + (i % 3) * .09), U * (.06 + (i % 2) * .025));
  const h = H * .58, c = U * .15;
  agua(h, '#48b9d2', '#0c3f8e', t);
  for (let i = 0; i < 18; i++) { // caminho dourado do sol na água
    ctx.globalAlpha = .65 - i * .03;
    const l = U * (.08 + i * .018) + Math.sin(t * 2.5 + i) * 9;
    ret(sx - l / 2 + Math.sin(t * 1.5 + i * 2) * 5, h + 4 + i * (H - h) / 22, l, 2.5, '#ffe9a0');
  }
  ctx.globalAlpha = 1;
  for (const [fx, fy, e] of [[.64, .016, .65]]) { // veleiros
    const x = W * fx + Math.sin(t * .2 + fx * 9) * W * .05, y = h + H * fy, s = U * .075 * e;
    forma([[x, y - s * 1.7], [x, y - s * .15], [x + s, y - s * .15]], '#fff');
    forma([[x - s * .1, y - s * 1.3], [x - s * .1, y - s * .15], [x - s * .75, y - s * .15]], '#ffc3da');
    forma([[x - s, y], [x + s * 1.2, y], [x + s * .8, y + s * .35], [x - s * .7, y + s * .35]], '#7a3f5c');
  }
  for (let n = 0; n < 4; n++) { // ondas em camadas
    ctx.fillStyle = `rgba(255,255,255,${.05 + n * .018})`;
    const y0 = h + (H - h) * (.12 + n * .22);
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 6; x += 6)
      ctx.lineTo(x, y0 + Math.sin(x * .03 + t * (1.1 + n * .35) + n * 2) * (4 + n * 2) + Math.sin(x * .011 - t) * 3);
    ctx.lineTo(W, H);
    ctx.fill();
  }
  const volta = Math.floor(t / 14);
  golfinho(W * (volta % 2 ? .4 : .6), h + H * .06, U * .048, t % 14 - 5, volta % 2 ? 1 : -1);
  forma([[0, H * .70], [0, h - c * .7], [c * 1.3, h - c * .5], [c * 2.5, H * .66], [c * 2, H * .70]], '#c9a98f');
  casa(0, h - c * .55, c * .85, c * 1.05, true);
  casa(c * .8, h - c * .3, c * .75, c * .7, false);
  casa(c * .35, h + c * .2, c * .9, c * .65, true);
  casa(c * 1.4, h + c * .25, c * .7, c * .55, false);
  forma([[W, H * .66], [W, h - c * .5], [W - c * 1.4, h - c * .2], [W - c * 2, H * .66]], '#c9a98f');
  casa(W - c * .85, h - c * .3, c * .85, c * .9, true);
  casa(W - c * 1.5, h + c * .1, c * .7, c * .6, false);
  for (let i = 0; i < 60; i++) { // primaveras floridas
    const lado = i % 2 ? W - c * 1.6 + (i * 17 % 90) / 90 * c * 1.6 : (i * 23 % 90) / 90 * c * 2;
    oval(lado, h + c * .15 + (i * 31 % 40) / 40 * c * .7 + Math.sin(t * 2 + i), c * .055, c * .045, ['#e8438c', '#ff79b0', '#c92f7a', '#3f8a5c'][i % 4]);
  }


  /* a patinha de lacinho no barquinho de papel */
  const x = W * .58 + Math.sin(t * .35) * W * .14, y = H * .76 + Math.sin(t * 1.6) * 4, s = U * .085;
  pato(x, y - s * .15, s, true, t, 0, false, 1);
  forma([[x - s * 1.9, y - s * .45], [x + s * 1.9, y - s * .45], [x + s, y + s * .5], [x - s, y + s * .5]], '#ffc3da');
  forma([[x, y - s * .45], [x + s, y + s * .5], [x - s, y + s * .5]], '#f79cc0');
  garrafas(t);
}

/* ---------- 2. São Paulo geométrica ---------- */
function predio(x, base, l, a, cor, t, i) {
  ret(x, base - a, l, a, cor);
  for (let y = base - a + 8; y < base - 10; y += 13)
    for (let px = x + 6; px < x + l - 8; px += 12)
      ret(px, y, 5, 7, (Math.floor(px + y + i) % 5 === 0 && Math.sin(t + px + y) > -.5) ? '#fff0a8' : 'rgba(255,255,255,.3)');
}
function cenaCidade(t) {
  ceu(['#5b3a8e', '#e0668d', '#ffc58a']);
  oval(W * .5, H * .34, U * .16, U * .16, '#ffe3a3');
  const base = H * .70;
  for (let i = 0; i < 9; i++)
    predio(i * W / 9, base, W / 9 - 4, U * (.16 + (i * .37 % 1) * .3), ['#4b3370', '#5e3d7d', '#3d2b63'][i % 3], t, i);

  /* prédio ondulado, no estilo do Copan */
  const cx = W * .01, cl = Math.min(W * .36, U * .5), ca = U * .42;
  const onda = x => Math.sin((x - cx) / cl * TAU) * U * .025;
  ctx.fillStyle = '#e9dccd';
  ctx.beginPath();
  for (let x = cx; x <= cx + cl; x += 4) ctx.lineTo(x, base - ca + onda(x));
  ctx.lineTo(cx + cl, base); ctx.lineTo(cx, base);
  ctx.fill();
  ctx.strokeStyle = '#8b6f86';
  ctx.lineWidth = 3;
  for (let k = 1; k < 13; k++) {
    ctx.beginPath();
    for (let x = cx; x <= cx + cl; x += 4) ctx.lineTo(x, base - ca + k * ca / 13 + onda(x) * (1 - k / 14));
    ctx.stroke();
  }

  /* museu suspenso nas colunas vermelhas, no estilo do MASP */
  const ml = Math.min(W * .52, U * .72), mx = W - ml - W * .02, my = base - U * .27, ma = U * .13;
  ret(mx + ml * .04, my, ml * .92, ma, '#2d3050');
  for (let i = 0; i < 12; i++) ret(mx + ml * (.06 + i * .075), my + ma * .12, ml * .058, ma * .76, '#9ed0e8');
  const verm = '#d8232f', e = ml * .055;
  ret(mx + ml * .02, my - e, e, base - my + e, verm);
  ret(mx + ml * .98 - e, my - e, e, base - my + e, verm);
  ret(mx + ml * .02, my - e * 1.6, ml * .96, e * .8, verm);

  /* rua ao fundo, junto aos prédios */
  const rua = H * .032;
  ret(0, base, W, rua, '#6d5a78');
  ret(0, base, W, 3, '#d9c7d2');
  for (let x = -((t * 25) % 44); x < W; x += 44) ret(x, base + rua * .52, 20, 2, 'rgba(255,255,255,.4)');
  /* bairro com gramado: é aqui que fica a casa */
  const verde = ctx.createLinearGradient(0, base + rua, 0, H);
  verde.addColorStop(0, '#6fb37a');
  verde.addColorStop(1, '#2f6b55');
  ret(0, base + rua, W, H - base - rua, verde);
  ret(0, base + rua, W, 4, '#e8d9c4');
  for (let i = 0; i < 90; i++) { // tufos e florzinhas
    const x = (i * 83.7) % W, y = base + rua + 10 + (i * 47.3) % Math.max(H - base - rua - 14, 1);
    if (i % 9 === 0) oval(x, y, 2.6, 2.6, ['#fff', '#ffd23f', '#ff9fc6'][i % 3]);
    else ret(x, y, 2, 5, 'rgba(190,235,180,.35)');
  }

  for (const [fx, e] of [[.06, .95], [.94, .85]]) { // ipês floridos
    const x = W * fx, s = U * .09 * e;
    ret(x - s * .1, base - s * 1.3, s * .2, s * 1.5, '#5a3a32');
    for (let i = 0; i < 26; i++)
      oval(x + Math.cos(i * 2.4) * s * (i % 9) / 9 + Math.sin(t + i) * 1.5, base - s * 1.7 + Math.sin(i * 2.4) * s * (i % 9) / 11, s * .28, s * .24, ['#ffd23f', '#ffc107', '#ffe36e'][i % 3]);
  }
  for (const [y0, barriga] of [[.085, .06]]) { // varal de luzes
    ctx.strokeStyle = 'rgba(40,20,60,.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, H * y0);
    ctx.quadraticCurveTo(W / 2, H * (y0 + barriga * 2), W, H * y0);
    ctx.stroke();
    for (let i = 1; i < 13; i++) {
      const q = i / 13, y = H * (y0 + barriga * 4 * q * (1 - q));
      const cor = ['#ffe36e', '#ff7aa8', '#7ee0ff', '#a6f08f'][i % 4];
      ctx.globalAlpha = .25 + .2 * Math.sin(t * 3 + i);
      oval(W * q, y + 5, 9, 9, cor);
      ctx.globalAlpha = 1;
      oval(W * q, y + 5, 3, 4, cor);
    }
  }

  const porta = H * .80; // caminho da porta até a calçada
  forma([[W / 2 - U * .03, porta], [W / 2 + U * .03, porta], [W / 2 + U * .12, H], [W / 2 - U * .12, H]], '#e8d2b0');
  for (const k of [-1, 1]) // cerquinha
    for (let i = 0; i < 6; i++) {
      const x = W / 2 + k * (U * .22 + i * U * .042), y = porta - U * .012;
      ret(x - 2, y - U * .045, 4, U * .05, '#fff3e6');
      if (i < 5) ret(Math.min(x, x + k * U * .042), y - U * .03, U * .042, 2.5, '#fff3e6');
    }
  for (const k of [-1, 1]) { // arbustos
    const x = W / 2 + k * U * .44;
    for (const [dx, dy, r] of [[-.03, 0, .035], [.025, .004, .03], [0, -.025, .036]])
      oval(x + dx * U, porta + dy * U, r * U, r * U * .85, '#3f8a5c');
  }
  casaDela(t);

  /* passeio com a malinha; com a casa pronta, ela para na porta */
  const s = U * .08, pronta = progresso.casa >= 4;
  const x = pronta ? W / 2 - U * .3 : (t * 34) % (W + s * 10) - s * 2, y = H * .835;
  familia(x, y, t, !pronta, 1);
  ret(x + s * 1.55, y - s * .45, s * .85, s * .7, '#4cc9c0');
  ctx.strokeStyle = '#2a2a45';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + s * 1.75, y - s * .75, s * .45, s * .3);
  oval(x + s * 1.7, y + s * .33, s * .1, s * .1, '#2a2a45');
  oval(x + s * 2.25, y + s * .33, s * .1, s * .1, '#2a2a45');
}

/* ---------- 3. Catedral de vitrais ---------- */
function ogiva(x, y, l, a, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(x - l / 2, y);
  ctx.lineTo(x - l / 2, y - a * .6);
  ctx.quadraticCurveTo(x - l / 2, y - a * .88, x, y - a);
  ctx.quadraticCurveTo(x + l / 2, y - a * .88, x + l / 2, y - a * .6);
  ctx.lineTo(x + l / 2, y);
  ctx.fill();
}
function cenaNoite(t) {
  ceu(['#05061c', '#171448', '#4a2a68']);
  estrelas(t);
  const lua = ctx.createRadialGradient(W * .85, H * .16, U * .05, W * .85, H * .16, U * .24);
  lua.addColorStop(0, 'rgba(255,240,220,.4)');
  lua.addColorStop(1, 'rgba(255,240,220,0)');
  oval(W * .85, H * .16, U * .24, U * .24, lua);
  oval(W * .85, H * .16, U * .055, U * .055, '#fff3e0');
  for (const [a, b, r] of [[-.3, -.2, .2], [.3, .25, .15], [-.1, .45, .1]])
    oval(W * .85 + a * U * .055, H * .16 + b * U * .055, r * U * .055, r * U * .055, 'rgba(200,170,190,.35)');
  const x = W / 2, base = H * .68, s = Math.min(U * .5, H * .26), pedra = '#2b2450', clara = '#3a3066';
  for (const k of [-1, 1]) { // torres
    const tx = x + k * s * .66;
    ret(tx - s * .17, base - s * 1.05, s * .34, s * 1.05, pedra);
    forma([[tx - s * .2, base - s * 1.05], [tx, base - s * 1.65], [tx + s * .2, base - s * 1.05]], clara);
    for (let i = 0; i < 3; i++) ogiva(tx, base - s * (.12 + i * .3), s * .11, s * .22, '#ffd98a');
  }
  ret(x - s * .5, base - s * .9, s, s * .9, clara);
  forma([[x - s * .54, base - s * .9], [x, base - s * 1.3], [x + s * .54, base - s * .9]], pedra);

  ctx.strokeStyle = 'rgba(190,170,255,.14)'; // blocos de pedra
  ctx.lineWidth = 1;
  for (let i = 1; i < 14; i++) {
    const yy = base - i * s * .064;
    ctx.beginPath(); ctx.moveTo(x - s * .5, yy); ctx.lineTo(x + s * .5, yy); ctx.stroke();
  }
  for (const k of [-1, -.5, .5, 1]) { // pináculos
    const px = x + k * s * .5, py = base - s * (.9 + (1 - Math.abs(k)) * .36);
    forma([[px - s * .035, py], [px, py - s * .2], [px + s * .035, py]], '#51468a');
    oval(px, py - s * .2, s * .014, s * .014, '#ffe9a0');
  }
  ret(x - s * .006, base - s * 1.46, s * .012, s * .17, '#ffe9a0');
  ret(x - s * .045, base - s * 1.42, s * .09, s * .012, '#ffe9a0');

  const ry = base - s * .68, r = s * .26, vidro = ['#ff6f9f', '#4d7cff', '#ffd166', '#8be0c8', '#c492ff', '#ffc3da'];
  const luz = ctx.createRadialGradient(x, ry, r * .5, x, ry, r * 3);
  luz.addColorStop(0, `rgba(255,170,220,${.35 + Math.sin(t * 1.2) * .1})`);
  luz.addColorStop(1, 'rgba(255,170,220,0)');
  ret(x - r * 3, ry - r * 3, r * 6, r * 6, luz);
  for (let i = 0; i < 12; i++) { // rosácea
    ctx.fillStyle = vidro[i % 6];
    ctx.globalAlpha = .75 + .25 * Math.sin(t * 1.5 + i);
    ctx.beginPath(); ctx.moveTo(x, ry); ctx.arc(x, ry, r, i * TAU / 12, (i + 1) * TAU / 12); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#1b1638';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.moveTo(x, ry);
    ctx.lineTo(x + Math.cos(i * TAU / 12) * r, ry + Math.sin(i * TAU / 12) * r); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(x, ry, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) { // pétalas de vidro
    const a = (i + .5) * TAU / 12;
    oval(x + Math.cos(a) * r * .64, ry + Math.sin(a) * r * .64, r * .2, r * .09, 'rgba(255,255,255,.35)', a);
  }
  for (const raio of [1.09, .38]) { ctx.beginPath(); ctx.arc(x, ry, r * raio, 0, TAU); ctx.stroke(); }
  oval(x, ry, r * .22, r * .22, '#fff0c8');
  ogiva(x, base, s * .3, s * .38, '#ffca70');
  ogiva(x, base, s * .2, s * .3, '#8a4a5e');
  for (const k of [-1, 1]) ogiva(x + k * s * .32, base, s * .13, s * .3, '#ffd98a');

  agua(base, '#2a2866', '#0a0f33', t);
  for (let i = 0; i < 14; i++) { // reflexo dos vitrais
    ctx.globalAlpha = .4 - i * .025;
    const l = s * (.5 - i * .02);
    ret(x - l / 2 + Math.sin(t * 2 + i) * 6, base + 8 + i * 9, l, 2.5, vidro[i % 6]);
  }
  ctx.globalAlpha = 1;
  const d = Math.cos(t * .3) >= 0 ? 1 : -1;
  for (let i = 0; i < 5; i++) { // poucas lanternas ao longe
    const k = (t * (.018 + (i % 4) * .004) + i * .191) % 1;
    ctx.globalAlpha = Math.sin(k * Math.PI);
    lanterna(((i * .347) % 1) * W + Math.sin(t * .5 + i) * 15, H * (.72 - k * .72), U * (.011 + (i % 3) * .004));
  }
  ctx.globalAlpha = 1;
  if (atual === 2) desejoNoCeu(t);
  familia(x + Math.sin(t * .3) * W * .24 + d * U * .1, H * .80, t, false, d);
}

/* ---------- Despedida: avião e fogos delicados ---------- */
function aviao(t) {
  const k = (t % 14) / 14, x = -80 + k * (W + 160), y = H * (.2 - k * .1);
  const s = U * .045;
  ctx.setLineDash([3, 9]);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - s * 7, y + s * .9); ctx.lineTo(x - s * 1.6, y + s * .2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.1);
  forma([[0, 0], [-s * .7, -s * 1.1], [-s * .2, -s * 1.1], [s * .6, 0]], '#d8d2ee');
  oval(0, 0, s * 1.5, s * .34, '#fff');
  forma([[-s * 1.1, 0], [-s * 1.6, -s * .75], [-s * 1.2, -s * .75], [-s * .6, 0]], '#ffc3da');
  forma([[-s * .1, 0], [-s * .8, s * 1.1], [-s * .3, s * 1.1], [s * .6, 0]], '#e9e4fa');
  for (let i = 0; i < 4; i++) oval(s * (.9 - i * .35), -s * .05, s * .07, s * .07, '#3a4a9a');
  ctx.restore();
}
function fogos(t) {
  for (let i = 0; i < 3; i++) {
    const c = t / 3.2 + i / 3, k = c % 1, n = Math.floor(c) * 3 + i;
    const x = W * (.15 + (n * .381 % 1) * .7), y = H * (.12 + (n * .271 % 1) * .28);
    ctx.globalAlpha = 1 - k;
    for (let j = 0; j < 16; j++) {
      const a = j * TAU / 16, d = U * .11 * (1 - Math.pow(1 - k, 3));
      oval(x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 25, 1.8, 1.8, ['#ffc3da', '#ffe9a0', '#a9c4ff'][n % 3]);
    }
  }
  ctx.globalAlpha = 1;
}
/* a patinha de lacinho no meio, com a família em volta */
function familiaNaSala(t) {
  const chao = H * .72, s = Math.min(U, H * .5), py = chao + (H - chao) * .14, x = W / 2;
  pato(x - s * .3, py, s * .1, false, t, 1.3, false, 1, 'gravata');
  pato(x + s * .3, py, s * .098, false, t, 2.9, false, -1, 'cachecol');
  pato(x, py + s * .012, s * .085, true, t, 0, false, -1);
  pato(x - s * .15, py + s * .075, s * .052, false, t, 4.1, false, 1);
  pato(x + s * .15, py + s * .075, s * .052, false, t, 5.5, false, -1);
}

/* ---------- 4. Sala de Natal (paisagem do recado) ---------- */
function cenaDespedida(t) {
  const chao = H * .72, s = Math.min(U, H * .5);
  const parede = ctx.createLinearGradient(0, 0, 0, chao);
  parede.addColorStop(0, '#5a2438');
  parede.addColorStop(1, '#a4535a');
  ret(0, 0, W, chao, parede);
  for (let x = 14; x < W; x += 34) ret(x, 0, 8, chao, 'rgba(255,220,200,.05)');
  ret(0, chao, W, H - chao, '#6b3f2a');
  for (let i = 1; i < 6; i++) ret(0, chao + i * (H - chao) / 6, W, 2, 'rgba(40,15,10,.4)');
  ret(0, chao - 7, W, 9, '#e8c9a8');

  /* janela com o avião passando lá fora */
  const jl = s * .5, ja = s * .46, jx = W * .5 - jl / 2, jy = H * .13;
  ret(jx - 9, jy - 9, jl + 18, ja + 18, '#f3dcc0');
  ctx.save();
  ctx.beginPath(); ctx.rect(jx, jy, jl, ja); ctx.clip();
  const noite = ctx.createLinearGradient(0, jy, 0, jy + ja);
  noite.addColorStop(0, '#111a4d');
  noite.addColorStop(1, '#5a3f8a');
  ret(jx, jy, jl, ja, noite);
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t + i));
    oval(jx + (i * 47 % 101) / 101 * jl, jy + (i * 31 % 89) / 89 * ja, 1.3, 1.3, '#fff');
  }
  ctx.globalAlpha = 1;
  oval(jx + jl * .8, jy + ja * .22, s * .035, s * .035, '#fff3e0');
  const k = (t % 9) / 9;
  ctx.translate(jx - 40 + k * (jl + 80), jy + ja * (.7 - k * .35));
  forma([[0, 0], [-s * .05, -s * .05], [-s * .02, -s * .05], [s * .03, 0]], '#d8d2ee');
  oval(0, 0, s * .07, s * .015, '#fff');
  forma([[-s * .05, 0], [-s * .08, -s * .035], [-s * .06, -s * .035], [-s * .03, 0]], '#ffc3da');
  ctx.restore();
  ret(jx + jl / 2 - 3, jy, 6, ja, '#f3dcc0');
  ret(jx, jy + ja / 2 - 3, jl, 6, '#f3dcc0');
  for (const d of [-1, 1]) { // cortinas
    const cx = d < 0 ? jx - 9 : jx + jl + 9;
    forma([[cx + d * s * .11, jy - 16], [cx - d * s * .05, jy - 16], [cx + d * s * .02, jy + ja * .6], [cx + d * s * .11, jy + ja + 24]], '#d9667f');
  }

  /* lareira */
  const lx = W * .02, ll = s * .42, la = s * .42;
  ret(lx, chao - la, ll, la, '#c98b6b');
  ret(lx - 5, chao - la - 11, ll + 10, 13, '#f3dcc0');
  ret(lx + ll * .18, chao - la * .66, ll * .64, la * .66, '#2b1210');
  const calor = ctx.createRadialGradient(lx + ll / 2, chao - la * .2, 4, lx + ll / 2, chao - la * .2, s * .6);
  calor.addColorStop(0, `rgba(255,160,60,${.45 + Math.sin(t * 7) * .06})`);
  calor.addColorStop(1, 'rgba(255,160,60,0)');
  oval(lx + ll / 2, chao - la * .2, s * .6, s * .6, calor);
  for (let i = 0; i < 9; i++) { // chamas em camadas
    const fx = lx + ll * (.28 + (i % 5) * .11), alto = la * (.24 + .2 * Math.abs(Math.sin(t * (4 + i % 3) + i * 1.7))) * (i < 5 ? 1 : .62);
    const vento = Math.sin(t * 5 + i) * ll * .05;
    ctx.fillStyle = i < 5 ? '#ff7a1f' : '#ffd84a';
    ctx.beginPath();
    ctx.moveTo(fx - ll * .09, chao - 4);
    ctx.quadraticCurveTo(fx - ll * .11, chao - alto * .5, fx + vento, chao - alto);
    ctx.quadraticCurveTo(fx + ll * .12, chao - alto * .45, fx + ll * .09, chao - 4);
    ctx.fill();
  }
  ret(lx + ll * .22, chao - 9, ll * .56, 7, '#4a2416');
  for (let i = 0; i < 12; i++) { // faíscas
    const k = (t * .6 + i * .083) % 1;
    ctx.globalAlpha = 1 - k;
    oval(lx + ll * (.3 + (i * .37 % .4)) + Math.sin(t * 4 + i) * 4, chao - la * (.2 + k * .4), 1.4, 1.4, '#ffe9a0');
  }
  ctx.globalAlpha = 1;
  for (const [i, cor] of ['#d92f45', '#2f8f6a', '#ffc3da'].entries()) { // meias
    const mx = lx + ll * (.14 + i * .3), my = chao - la + 2;
    ret(mx, my, ll * .12, la * .2, cor);
    oval(mx + ll * .1, my + la * .2, ll * .11, la * .05, cor);
    ret(mx - 2, my, ll * .12 + 4, 5, '#fff');
  }

  /* árvore de Natal e presentes */
  const ax = W - s * .24, as = s * .24;
  ret(ax - as * .13, chao - as * .35, as * .26, as * .4, '#5a3320');
  for (let i = 0; i < 4; i++)
    forma([[ax - as * (1 - i * .17), chao - as * (.3 + i * .55)], [ax, chao - as * (1.35 + i * .55)], [ax + as * (1 - i * .17), chao - as * (.3 + i * .55)]], i % 2 ? '#247a55' : '#1d6848');
  for (let i = 0; i < 22; i++) {
    const h = (i + .5) / 22;
    const x = ax + Math.sin(i * 2.4) * as * .75 * (1 - h), y = chao - as * (.4 + h * 2.2);
    const cor = ['#ffe36e', '#ff7aa8', '#7ee0ff', '#fff'][i % 4];
    ctx.globalAlpha = .3; oval(x, y, 7, 7, cor);
    ctx.globalAlpha = .65 + .35 * Math.sin(t * 3 + i); oval(x, y, 3, 3, cor);
    ctx.globalAlpha = 1;
  }
  forma([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => {
    const a = i * TAU / 10 - TAU / 4, r = as * (i % 2 ? .09 : .22);
    return [ax + Math.cos(a) * r, chao - as * 3.05 + Math.sin(a) * r];
  }), '#ffe36e');
  for (const [dx, l, cor] of [[-1.15, .45, '#d92f45'], [-.6, .34, '#4c7cf0'], [.45, .4, '#ffc3da']]) {
    const x = ax + as * dx, t2 = as * l;
    ret(x, chao - t2 * .5, t2, t2, cor);
    ret(x + t2 * .42, chao - t2 * .5, t2 * .16, t2, '#fff2a8');
  }

  [...progresso.enfeites].forEach(i => { // enfeites que ela conquistou
    const [dx, dy] = [[-.42, .85], [.38, 1.3], [-.1, 1.95]][i];
    const x = ax + as * dx + Math.sin(t * 1.5 + i) * 2, y = chao - as * dy, r = Math.max(11, as * .2);
    oval(x, y, r * 1.9, r * 1.9, 'rgba(255,235,150,.3)');
    ret(x - 1, y - r * 1.5, 2, r * .6, '#ffe36e');
    oval(x, y, r, r, ['#4c9cf0', '#e8598c', '#f0a030'][i]);
    ctx.font = `${r * 1.1}px Georgia`;
    ctx.textAlign = 'center';
    ctx.fillText(['🌊', '🏠', '🏮'][i], x, y + r * .4);
  });
  if (progresso.enfeites.size === 3) // árvore completa: a estrela acende
    for (let i = 0; i < 8; i++) {
      const g = i * TAU / 8 + t * .5, cy = chao - as * 3.05, d = as * (.4 + Math.sin(t * 4 + i) * .08);
      oval(ax + Math.cos(g) * d, cy + Math.sin(g) * d, 2.4, 2.4, '#fff6b0');
    }

  /* tapete, mala pronta e a patinha descansando */
  const py = chao + (H - chao) * .14;
  oval(W * .5, py + s * .03, s * .5, s * .09, '#e7a1b4');
  oval(W * .5, py + s * .03, s * .38, s * .062, '#f6c9d5');
  const mx = W * .04, m = s * .13;
  ctx.strokeStyle = '#2a2a45';
  ctx.lineWidth = 3;
  ctx.strokeRect(mx + m * .32, py - m * .98, m * .36, m * .28);
  ret(mx, py - m * .72, m, m * .78, '#4cc9c0');
  ret(mx + m * .2, py - m * .72, m * .08, m * .78, '#2f9f98');
  ret(mx + m * .72, py - m * .72, m * .08, m * .78, '#2f9f98');
  familiaNaSala(t);
}

const DESENHOS = [cenaMar, cenaCidade, cenaNoite, cenaDespedida];
let atual = 0, anterior = null, troca = -9, sentido = 1;
const ORDEM = [0, 2, 1, 3]; // Mar, Noite, Cidade (a casa dela) e a Sala
const lugar = cena => ORDEM.indexOf(cena);
const passo = d => { const n = ORDEM[lugar(atual) + d]; if (n !== undefined) ir(n); };
let entrada = null, chegouPelaPorta = 0, abreCarta, mostraPorta;

function montar() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  U = Math.min(W, H * .62);
  tela.width = W * dpr;
  tela.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function desenhar(ms) {
  const t = ms / 1000, k = Math.min((t - troca) / 1.6, 1);
  if (anterior !== null && k < 1) { // a paisagem desliza para o lado
    const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    for (const [cena, desloc] of [[anterior, -sentido * W * e], [atual, sentido * W * (1 - e)]]) {
      ctx.save();
      ctx.translate(desloc, 0);
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      DESENHOS[cena](t);
      ctx.restore();
    }
  } else if (entrada !== null) {
    const q = Math.min((t - entrada) / 1.5, 1), z = 1 + q * q * 6;
    const px = W / 2, py = H * .80 - U * .06; // a porta
    ctx.save();
    ctx.translate(px + (W / 2 - px) * q, py + (H / 2 - py) * q);
    ctx.scale(z, z);
    ctx.translate(-px, -py);
    DESENHOS[1](t);
    ctx.restore();
    ctx.fillStyle = `rgba(255,228,190,${Math.pow(q, 2.5)})`;
    ctx.fillRect(0, 0, W, H);
  } else DESENHOS[atual](t);
  if (chegouPelaPorta && t - chegouPelaPorta < 1.2) { // a luz se desfaz
    ctx.fillStyle = `rgba(255,228,190,${1 - (t - chegouPelaPorta) / 1.2})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (despedida !== null && atual === 3) {
    ctx.fillStyle = `rgba(20,8,45,${Math.min((t - despedida) / 2.5, 1) * .6})`;
    ctx.fillRect(0, 0, W, H);
    const forca = Math.min((t - despedida) / 2.5, 1), ry = H * .72 + H * .03, s = Math.min(U, H * .5);
    const luz = ctx.createRadialGradient(W / 2, ry, s * .1, W / 2, ry, s * .62);
    luz.addColorStop(0, `rgba(255,205,150,${.38 * forca})`);
    luz.addColorStop(1, 'rgba(255,205,150,0)');
    oval(W / 2, ry, s * .62, s * .34, luz);
    familiaNaSala(t); // a família fica iluminada na despedida
    aviao(t - despedida + 2);
  }
  desenharEfeitos(t);
  requestAnimationFrame(desenhar);
}

/* ---------- Músicas, passaporte e mala ---------- */
const $ = id => document.getElementById(id);
const musica = $('musica'), som = $('som'), cartao = $('cartao'), recado = $('recado');
const carimbos = [...document.querySelectorAll('[data-c]')];
let embarcou = false, querSom = true, relogio, some, proximo = 0;

function tocar() { if (querSom) musica.play().catch(() => {}); }

const FRASES = ['Respira fundo. O descanso começou.', 'Que o seu Natal seja cheio de abraços.', 'Olha tudo o que você conseguiu.', ''];
const DICAS = ['toque nas garrafas', 'toque para construir sua casa', 'faça um desejo', ''];
let ritmo, vez = 0, somemDica;

function falar() {
  clearTimeout(ritmo);
  const el = $('frase');
  el.classList.remove('visivel');
  if (!FRASES[atual]) return;
  ritmo = setTimeout(() => {
    el.textContent = FRASES[atual];
    el.classList.add('visivel');
    ritmo = setTimeout(() => el.classList.remove('visivel'), 7000);
  }, 1400);
}
function mostrarDica() { // um sussurro, depois da frase
  clearTimeout(somemDica);
  const el = $('dica'), texto = DICAS[atual];
  el.classList.remove('visivel');
  const feito = () => (atual === 0 && progresso.garrafas.size === 3) || (atual === 1 && progresso.casa >= 4) || (atual === 2 && progresso.desejo);
  if (!texto || feito()) return;
  somemDica = setTimeout(() => {
    if (feito()) return;
    el.textContent = texto;
    el.classList.toggle('alta', atual === 2);
    el.classList.add('visivel');
    somemDica = setTimeout(() => el.classList.remove('visivel'), 5000);
  }, 4000);
}

/* deslizar o dedo troca de paisagem; um toque faz a mágica */
let comeco = null;
let premioSome;
function ganhar(i) {
  if (progresso.enfeites.has(i)) return;
  progresso.enfeites.add(i);
  const n = progresso.enfeites.size;
  $('premio').textContent = n < 3 ? `✨ um enfeite para a sua árvore · ${n}/3` : '🌟 sua árvore está completa';
  $('premio').classList.add('visivel');
  $('frase').classList.remove('visivel');
  clearTimeout(premioSome);
  premioSome = setTimeout(() => $('premio').classList.remove('visivel'), 4000);
}
const fecharBilhete = () => {
  $('bilhetinho').classList.remove('visivel');
  if (progresso.garrafas.size === 3) ganhar(0);
};
$('bilhetinho').addEventListener('click', fecharBilhete);
$('escrever').addEventListener('click', () => {
  $('caixaDesejo').classList.add('visivel');
  $('frase').classList.remove('visivel');
  clearTimeout(ritmo);
  $('meuDesejo').focus();
});
function fecharCaixa() {
  $('caixaDesejo').classList.remove('visivel');
  $('meuDesejo').blur();
}
$('cancelarDesejo').addEventListener('click', () => { fecharCaixa(); falar(); });
$('caixaDesejo').addEventListener('submit', ev => {
  ev.preventDefault();
  const texto = $('meuDesejo').value.trim();
  if (!texto) return $('meuDesejo').focus();
  progresso.desejo = texto;
  clearTimeout(somemDica);
  $('dica').classList.remove('visivel');
  try { localStorage.setItem('desejoDaBuby', texto); } catch (e) {}
  fecharCaixa();
  $('escrever').textContent = '✍️ mudar meu desejo';
  ganhar(2);
  const t = performance.now() / 1000;
  for (let i = 0; i < 3; i++)
    efeitos.push({ tipo: 'lanterna', t: t + i * .35, dura: 8, x: W * (.25 + i * .25), y: H * .74 });
});
try { // o desejo fica guardado no aparelho dela
  progresso.desejo = localStorage.getItem('desejoDaBuby') || '';
  if (progresso.desejo) $('escrever').textContent = '✍️ mudar meu desejo';
} catch (e) {}

tela.addEventListener('pointerdown', ev => { comeco = { x: ev.clientX, y: ev.clientY }; });
tela.addEventListener('pointercancel', () => { comeco = null; });
tela.addEventListener('pointerup', ev => {
  if (!embarcou || !comeco) return;
  const dx = ev.clientX - comeco.x, dy = ev.clientY - comeco.y;
  comeco = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    passo(dx < 0 ? 1 : -1);
    return;
  }
  const t = performance.now() / 1000, x = ev.clientX, y = ev.clientY;
  convidar();
  const cores = ['#ff7aa8', '#ffd23f', '#7ee0ff', '#c9a0ff', '#8ff0b0'];
  const novo = (tipo, dura, extra) => efeitos.push({ tipo, t, dura, x, y, ...extra });
  if (atual === 0) {
    const i = [0, 1, 2].find(n => {
      const g = posGarrafa(n, t);
      return t - chegada > 1 + n * 4 && Math.hypot(x - g.x, y - g.y) < Math.max(g.s * 1.8, 30);
    });
    if (i !== undefined) {
      progresso.garrafas.add(i);
      $('textoBilhete').textContent = BILHETES[i];
      $('bilhetinho').classList.add('visivel');
      $('frase').classList.remove('visivel');
      return;
    }
  }
  if (atual === 1 && progresso.casa >= 4 && Math.abs(x - W / 2) < U * .09 && y > H * .80 - U * .16 && y < H * .80 + 8) return entrar();
  if (atual === 1 && progresso.casa < 4) { // cada toque coloca uma peça
    progresso.casa++;
    progresso.casaEm = t;
    if (progresso.casa === 4) {
      portaVisivel(2200);
      ganhar(1);
      // show de fogos para a casa nova
      [[.2, .3], [.78, .24], [.5, .16], [.33, .2], [.66, .34], [.12, .18], [.88, .38], [.42, .3], [.6, .2]].forEach(([px, py], i) =>
        efeitos.push({ tipo: 'rojao', t: t + i * .38, dura: 2.9, x: W * px, y: H * py, tam: i % 3 ? .85 : 1.15, cor: cores[i % 5] }));
    }
    $('dica').classList.remove('visivel');
    return;
  }
  if (atual === 0) {
    if (y > H * .58) novo('golfinho', 2.6, { dir: x < W / 2 ? 1 : -1 });
    else for (const vx of [-45, 0, 45]) novo('gaivota', 4, { vx, x: x + vx * .6 });
  } else if (atual === 1) {
    novo('rojao', 2.7, { y: Math.min(y, H * .6), tam: 1, cor: cores[(desejo++) % 5] });
  } else if (atual === 2) {
    novo('lanterna', 9, { palavra: DESEJOS[desejo++ % DESEJOS.length] });
  } else novo('fogo', 1.8, { cor: cores[desejo++ % 5] });
  if (efeitos.length > 60) efeitos.splice(0, efeitos.length - 60);
  $('dica').classList.remove('visivel');
});

let despedida = null;

const paginas = [...cartao.querySelectorAll('p')];
let pagina = 0;
function virar(n) {
  pagina = n;
  paginas.forEach((p, i) => p.classList.toggle('atual', i === n));
  [...$('pontos').children].forEach((d, i) => d.classList.toggle('on', i <= n));
  const fim = n === paginas.length - 1;
  $('continuar').hidden = fim;
  $('fechar').hidden = !fim;
}
function mostrarCarta() {
  clearTimeout(ritmo);
  clearTimeout(somemDica);
  $('envelope').classList.remove('visivel');
  $('adeus').classList.remove('visivel');
  $('dica').classList.remove('visivel');
  $('frase').classList.remove('visivel');
  $('reler').style.display = 'none';
  $('mala').style.display = 'none';
  despedida = null;
  efeitos = [];
  virar(0); // ela lê no próprio ritmo, um trecho por vez
  cartao.classList.add('visivel');
}
function despedir() {
  cartao.classList.remove('visivel');
  $('dica').classList.remove('visivel');
  $('adeus').classList.add('visivel');
  $('reler').style.display = 'block';
  $('mala').style.display = '';
  const t = performance.now() / 1000;
  despedida = t;
  for (let i = 0; i < 6; i++) // lanternas sobem, uma depois da outra
    efeitos.push({ tipo: 'lanterna', t: t + 1 + i * .8, dura: 10, x: W * [.16, .82, .3, .7, .1, .9][i], y: H * .8 });
  // e o desejo dela sobe junto
  if (progresso.desejo) efeitos.push({ tipo: 'lanterna', t: t + 3, dura: 14, x: W / 2, y: H * .84, palavra: progresso.desejo });
}

/* a porta: a câmera entra na casa e chega na sala */
function entrar() {
  if (entrada !== null) return;
  entrada = performance.now() / 1000;
  $('entrar').style.display = 'none';
  $('dica').classList.remove('visivel');
  $('frase').classList.remove('visivel');
  setTimeout(() => {
    chegouPelaPorta = performance.now() / 1000;
    entrada = null;
    ir(3, true);
  }, 1500);
}
function portaVisivel(espera) {
  clearTimeout(mostraPorta);
  $('entrar').style.display = 'none';
  if (atual === 1 && progresso.casa >= 4)
    mostraPorta = setTimeout(() => { if (atual === 1 && entrada === null) $('entrar').style.display = 'block'; }, espera);
}
$('entrar').addEventListener('click', entrar);

function ir(i, pelaPorta) {
  if (entrada !== null) return;
  clearTimeout(abreCarta);
  if (i !== atual) { sentido = lugar(i) > lugar(atual) ? 1 : -1; anterior = atual; atual = i; troca = performance.now() / 1000; }
  $('legenda').textContent = CENAS[i].legenda;
  carimbos.forEach(b => {
    const n = Number(b.dataset.c);
    if (n === i) b.classList.add('carimbado');
    b.classList.toggle('atual', n === i);
  });
  despedida = null;
  $('adeus').classList.remove('visivel');
  cartao.classList.remove('visivel');
  $('envelope').classList.remove('visivel');
  $('aviaozinho').style.left = 12.5 + lugar(i) * 25 + '%';
  $('aviaozinho').style.transform = `translateX(-50%) rotate(45deg) scaleY(1)`;
  $('antes').disabled = lugar(i) === 0;
  $('depois').disabled = lugar(i) === 3;
  $('reler').style.display = 'none';
  $('mala').style.display = i === 3 ? 'none' : '';
  efeitos = [];
  vez = 0;
  chegada = performance.now() / 1000;
  $('bilhetinho').classList.remove('visivel');
  $('caixaDesejo').classList.remove('visivel');
  $('premio').classList.remove('visivel');
  if (progresso.garrafas.size === 3) ganhar(0);
  if (i === 2 && progresso.desejo) ganhar(2); // desejo guardado de outra visita também vale enfeite
  $('escrever').style.display = i === 2 ? 'block' : 'none';
  portaVisivel(600);
  falar();
  mostrarDica();
  tocar();
  convidar();
  if (i === 3) {
    $('dica').classList.remove('visivel');
    if (pelaPorta) anterior = null; // sem deslizar: ela já está dentro
    $('mala').style.display = 'none';
    // primeiro ela vê a família; depois chega o envelope
    abreCarta = setTimeout(() => { if (atual === 3) $('envelope').classList.add('visivel'); }, pelaPorta ? 2200 : 900);
  }
}
/* depois de um tempo, a seta pisca para lembrar que dá para continuar */
function convidar() {
  clearTimeout(relogio);
  $('depois').classList.remove('chama');
  if (lugar(atual) < 3) relogio = setTimeout(() => $('depois').classList.add('chama'), 18000);
}
musica.addEventListener('playing', () => { som.textContent = '🎵'; som.setAttribute('aria-label', 'Pausar música'); som.classList.remove('parado'); });
musica.addEventListener('pause', () => { som.textContent = '🔇'; som.setAttribute('aria-label', 'Tocar música'); som.classList.add('parado'); });
/* se o arquivo ainda tiver o nome original, também funciona */
function outroNome() {
  if (musica.getAttribute('src') !== 'musica.mp3') { som.style.display = 'none'; return; } // sem arquivo, sem botão
  musica.src = 'caribbean-blue.mp3';
  if (embarcou) tocar();
}
musica.addEventListener('error', outroNome);
if (musica.error) outroNome();

som.addEventListener('click', () => {
  querSom = musica.paused;
  if (querSom) tocar();
  else musica.pause();
});
$('embarcar').addEventListener('click', () => {
  embarcou = true;
  $('abertura').classList.add('sumir');
  ir(0);
});
carimbos.forEach(b => b.addEventListener('click', () => ir(Number(b.dataset.c))));
$('envelope').addEventListener('click', mostrarCarta);
cartao.addEventListener('click', () => { if (pagina < paginas.length - 1) virar(pagina + 1); });
$('fechar').addEventListener('click', ev => { ev.stopPropagation(); despedir(); });
$('reler').addEventListener('click', mostrarCarta);
$('antes').addEventListener('click', () => passo(-1));
$('depois').addEventListener('click', () => passo(1));
window.addEventListener('keydown', ev => {
  if (!embarcou || ev.target.tagName === 'INPUT') return;
  if (ev.key === 'ArrowLeft') passo(-1);
  if (ev.key === 'ArrowRight') passo(1);
});

const RECADOS = [
  'Não esquece o carregador! 🔌',
  'Leva um casaquinho, só por garantia. 🧥',
  'Aproveita o celular novo e tira várias fotos! 📸',
  'Abraça bastante a sua família. 🤗',
  'Descansa sem culpa, você merece. 🌷',
  'Avisa quando chegar! ✈️'
];
$('mala').addEventListener('click', () => {
  recado.textContent = RECADOS[proximo++ % RECADOS.length];
  recado.classList.add('visivel');
  clearTimeout(some);
  some = setTimeout(() => recado.classList.remove('visivel'), 3500);
});

window.addEventListener('resize', montar);
montar();
requestAnimationFrame(desenhar);