// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA DE CAÍDA LIBRE
//  Cada objeto del boceto aprobado (capturas/escena-caida-libre/boceto.html),
//  pasado a p5 con sus mismas coordenadas, contornos, degradados y brillos.
//  Una sola perspectiva: todo de frente (alzado), con la luz desde arriba
//  a la izquierda. Usa las primitivas de js/dibujo-comun.js (forma, R, E, T…).
//  Todo se dibuja sobre cx2(): así vale también para el lienzo auxiliar del
//  fondo (que se guarda en caché) y para los iconos de los botones.
// ═══════════════════════════════════════════════════════════════════

const INK = '#071a2b';

// Colores fijos de los objetos y de las magnitudes dentro de la escena
// (x y sus derivadas en lila, y en naranja, velocidad total en verde, aceleración en rosa)
Object.assign(CF, {
    X: '#c99bff', Y: '#ffab5c', V: '#5ee89a', A: '#ff7d8a',
    headBg: '#0e2238', headEdge: '#9fb9cc', chip: '#0b2236',
    sello: '#a5281b', selloFondo: '#fff6d6', papelTinta: '#3b2a05',
});

// Degradados del boceto (en unidades de la caja de cada forma)
Object.assign(GR, {
    cielo:    ['l', [0, 0, 0, 1], [[0, '#2a6b9e'], [0.62, '#5f9fcb'], [1, '#a7d2ec']]],
    cieloL:   ['l', [0, 0, 0, 1], [[0, '#03050b'], [0.7, '#0b1222'], [1, '#18233a']]],
    cieloM:   ['l', [0, 0, 0, 1], [[0, '#a8705c'], [0.55, '#d79f80'], [1, '#efc9a5']]],
    cieloJ:   ['l', [0, 0, 0, 1], [[0, '#120f24'], [0.5, '#3b2f4a'], [1, '#a78463']]],
    halo:     ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]],
    haloSol:  ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,246,226,.9)'], [0.35, 'rgba(255,240,214,.35)'], [1, 'rgba(255,240,214,0)']]],
    fachada:  ['l', [0, 0, 1, 0], [[0, '#d48e6c'], [0.22, '#c47a58'], [1, '#a65d44']]],
    pilastra: ['l', [0, 0, 1, 0], [[0, '#b86b4d'], [1, '#8f4c37']]],
    vidrio:   ['l', [0, 0, 1, 1], [[0, '#cfeaff'], [0.45, '#7fb8e0'], [1, '#3c7aa8']]],
    piedra:   ['l', [0, 0, 0, 1], [[0, '#f6efe4'], [1, '#cfc3b2']]],
    puerta:   ['l', [0, 0, 1, 0], [[0, '#7a4a2c'], [1, '#4f2f1c']]],
    bordillo: ['l', [0, 0, 0, 1], [[0, '#d9e0e6'], [1, '#9aa8b4']]],
    asfalto:  ['l', [0, 0, 0, 1], [[0, '#3d4a56'], [1, '#28323c']]],
    cinta:    ['l', [0, 0, 0, 1], [[0, '#ffe066'], [0.5, '#ffd23f'], [1, '#e9b405']]],
    cintaV:   ['l', [0, 0, 1, 0], [[0, '#ffe066'], [0.5, '#ffd23f'], [1, '#e9b405']]],
    carcasa:  ['l', [0, 0, 0, 1], [[0, '#ffd84a'], [1, '#e2a300']]],
    cromoV:   ['l', [0, 0, 1, 0], [[0, '#6f879b'], [0.35, '#f2f8fc'], [0.6, '#b6c7d5'], [1, '#58708a']]],
    cromoH:   ['l', [0, 0, 0, 1], [[0, '#6f879b'], [0.35, '#f2f8fc'], [0.6, '#b6c7d5'], [1, '#58708a']]],
    crono:    ['l', [0, 0, 0, 1], [[0, '#fbfdff'], [0.6, '#e3ebf2'], [1, '#c3d0dc']]],
    tenis:    ['r', [0.36, 0.32, 0.8], [[0, '#f6ff9e'], [0.5, '#d4ea2e'], [1, '#93ad12']]],
    acero:    ['r', [0.35, 0.3, 0.85], [[0, '#ffffff'], [0.35, '#d5dee6'], [0.8, '#7d8e9c'], [1, '#55636f']]],
    pingpong: ['r', [0.36, 0.32, 0.8], [[0, '#ffffff'], [0.6, '#f3f1ea'], [1, '#c9c3b5']]],
    basket:   ['r', [0.36, 0.32, 0.8], [[0, '#ffb46a'], [0.55, '#ea7a22'], [1, '#b3530e']]],
    papel:    ['r', [0.4, 0.35, 0.8], [[0, '#ffffff'], [1, '#cfd6de']]],
    pluma:    ['l', [0, 0, 1, 1], [[0, '#ffffff'], [0.6, '#e9eef3'], [1, '#b9c6d2']]],
    roca:     ['l', [0, 0, 1, 0], [[0, '#a3a7ad'], [0.3, '#8b9097'], [1, '#5f646b']]],
    regolito: ['l', [0, 0, 0, 1], [[0, '#9da1a6'], [1, '#5e6369']]],
    rocaM:    ['l', [0, 0, 1, 0], [[0, '#c98258'], [0.3, '#b06a43'], [1, '#7c4128']]],
    regolitoM:['l', [0, 0, 0, 1], [[0, '#b8653c'], [1, '#6e3420']]],
    tierraP:  ['r', [0.35, 0.35, 0.8], [[0, '#8fd0ff'], [0.6, '#2f7fc4'], [1, '#16497a']]],
    sol:      ['r', [0.4, 0.38, 0.6], [[0, '#ffffff'], [1, '#f6e7cf']]],
    io:       ['r', [0.36, 0.34, 0.75], [[0, '#fff3b0'], [0.6, '#e8c45a'], [1, '#b07a2a']]],
    chapa:    ['l', [0, 0, 0, 1], [[0, '#c4d0da'], [0.35, '#9aaab8'], [1, '#5f7183']]],
    acero2:   ['l', [0, 0, 1, 0], [[0, '#8193a3'], [0.4, '#dbe5ee'], [1, '#56687a']]],
    bandaJ:   ['l', [0, 0, 0, 1], [[0, '#e9d6b4'], [0.5, '#d2ad7e'], [1, '#a8754a']]],
});

// ── Utilidades ─────────────────────────────────────────────────────
const fx = (n, d = 2) => i18n.num(n, d);
// Número con el signo menos tipográfico («−19,6»)
const n1 = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '−' : '') + i18n.num(Math.abs(v), d);
function hexA(hex, a) {
    if (!hex || hex[0] !== '#') return hex;
    let h = hex.slice(1); if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
// Grupo con transformación propia (sobre cx2(), sin p5: vale para el lienzo auxiliar)
function grupo(o, fn) {
    const c = cx2(); c.save();
    if (o.x || o.y) c.translate(o.x || 0, o.y || 0);
    if (o.rot) c.rotate(o.rot * Math.PI / 180);
    if (o.s && o.s !== 1) c.scale(o.s, o.s);
    if (o.op != null) c.globalAlpha *= o.op;
    fn(); c.restore();
}
function TL(x, y, s, o) {
    const ctx = cx2(), ls = o.ls || 0;
    if (ls && 'letterSpacing' in ctx) { ctx.letterSpacing = ls + 'px'; T(x, y, s, o); ctx.letterSpacing = '0px'; }
    else T(x, y, s, o);
}
function caber(s, w, o) { let fs = o.fs; while (fs > 9 && anchoT(s, Object.assign({}, o, { fs })) > w) fs -= 0.5; return fs; }
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).split(/[ \t\n]+/), out = []; let l = '';
    for (const p of pal) { const pr = l ? l + ' ' + p : p; if (l && anchoT(pr, o) > w) { out.push(l); l = p; } else l = pr; }
    if (l) out.push(l);
    return out;
}
// Texto con subíndices en línea: «vₓ» ya es un carácter; esto es para h₀ y otros

// ── Piezas de interfaz dibujadas ───────────────────────────────────
function card(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function chispaB(x, y, r) {
    let p = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, rr = i % 2 ? r * 0.42 : r; p += `${i ? 'L' : 'M'}${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`; }
    forma(p + 'Z', { f: CF.cam, s: INK, sw: 1.8, lj: 'round' });
}
// Rótulo en píldora oscura (dentro de la escena: colores fijos)
function chip(x, y, lab, col, fs = 14.5) {
    const w = anchoT(lab, { fs, w: 600 }) + 18, h = fs + 9;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: CF.chip, fo: 0.92, s: col, sw: 1.8 });
    T(x, y + fs * 0.36, lab, { fs, w: 600, a: 'middle', c: col });
    return w;
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9, borde) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t) => [x2 - hd * Math.cos(a + t), y2 - hd * Math.sin(a + t)];
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a);
    const tri = P([x2, y2], p(0.45), p(-0.45));
    if (borde) {
        forma(`M${x1} ${y1}L${ex} ${ey}`, { s: INK, sw: w + 3.5, lc: 'round' });
        forma(tri, { f: INK, s: INK, sw: 3.5, lj: 'round' });
    }
    forma(`M${x1} ${y1}L${ex} ${ey}`, { s: col, sw: w, lc: 'round' });
    forma(tri, { f: col, s: col, sw: 1, lj: 'round' });
}
// Vector con borde de tinta y rótulo con halo (discontinuo: componentes)
function vector(x, y, dx, dy, col, lab, lx = 0, ly = 0, disc) {
    if (Math.hypot(dx, dy) < 4) return;
    if (disc) {
        forma(`M${x} ${y}L${x + dx} ${y + dy}`, { s: col, sw: 2.4, dash: [5, 4] });
        const a = Math.atan2(dy, dx);
        forma(P([x + dx, y + dy], [x + dx - 8 * Math.cos(a - 0.45), y + dy - 8 * Math.sin(a - 0.45)], [x + dx - 8 * Math.cos(a + 0.45), y + dy - 8 * Math.sin(a + 0.45)]), { f: col });
    } else flecha(x, y, x + dx, y + dy, col, 3.6, 12, true);
    if (lab) T(x + dx + lx, y + dy + ly, lab, { fs: 15, w: 700, a: 'middle', c: col, borde: INK, bw: 4 });
}
// Sello del momento clave (doble borde, girado −5°)
function selloEsc(x, y, t, sub, m, t0) {
    const w = m ? 250 : 316, h = m ? 68 : 82;
    const k = salto(t0);
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5, s: k }, () => {
        grupo({ x: -w / 2, y: -h / 2 }, () => {
            forma(R(3, 4, w, h, 10), { f: INK, op: 0.35 });
            forma(R(0, 0, w, h, 10), { f: CF.selloFondo, s: CF.sello, sw: 3.5 });
            forma(R(5, 5, w - 10, h - 10, 7), { s: CF.sello, sw: 1.2 });
            TL(w / 2, m ? 31 : 38, t, { fs: caber(t, w - 24, { fs: m ? 19 : 23, w: 700 }), w: 700, a: 'middle', c: CF.sello, ls: 1.2 });
            T(w / 2, m ? 53 : 63, sub, { fs: caber(sub, w - 22, { fs: m ? 14 : 16.5, w: 600 }), w: 600, a: 'middle', c: CF.sello });
        });
    });
    chispaB(x - 4, y + 12, m ? 7 : 9); chispaB(x + w + 6, y + 6, m ? 6 : 7);
}
// Anillo amarillo con dos chispas (punto más alto)
function anillo(x, y, r) {
    forma(E(x, y, r, r), { s: INK, sw: 7 });
    forma(E(x, y, r, r), { s: CF.cam, sw: 3.5 });
    chispaB(x + r * 0.95, y - r * 0.85, 8); chispaB(x - r * 0.95, y + r * 0.6, 6);
}
// Rótulo gris de la escena (condiciones)
function rotuloEsc(x, y, t, fs = 13.5) {
    const w = anchoT(t, { fs, sys: true }) + 22, h = fs + 14;
    forma(R(x, y, w, h, h / 2), { f: '#0b2236', fo: 0.72 });
    T(x + 11, y + h / 2 + fs * 0.36, t, { fs, c: '#cfe3f3', sys: true });
}
// Cronómetro de pizarra, de frente. En pausa, su pantalla lo dice.
function cronometro(x, y, t, sc = 1, nota) {
    grupo({ x, y, s: sc }, () => {
        forma(R(22, -7, 18, 9, 3), { f: '#9aaab8', s: INK, sw: 2.2 });
        forma(R(72, -7, 18, 9, 3), { f: '#ff8a6a', s: INK, sw: 2.2 });
        forma(R(4, 5, 112, 58, 14), { f: INK, op: 0.5 });
        forma(R(0, 0, 112, 58, 14), { f: 'g:crono', bb: [0, 0, 112, 58], s: INK, sw: 3 });
        forma(R(10, 9, 92, 40, 8), { f: CF.headBg, s: CF.headEdge, sw: 2 });
        forma(R(14, 12, 34, 4, 2), { f: '#fff', op: 0.12 });
        if (nota) {
            T(56, 31, t, { fs: 18, w: 700, a: 'middle', c: '#fff' });
            T(56, 45, nota, { fs: caber(nota, 92, { fs: 12, w: 700, sys: true }), w: 700, a: 'middle', c: '#ffd84a', sys: true });
        } else T(56, 37, t, { fs: 22, w: 700, a: 'middle', c: '#fff' });
    });
}

// ═════════ OBJETOS QUE SE LANZAN ═════════
// Se dibujan más grandes que a escala (lo dice el rótulo de la escena).
function pelota(tipo, x, y, r, op = 1, rot = 0) {
    grupo({ x, y, rot, op }, () => {
        if (tipo === 'pluma') {         // pluma de ave: raquis curvo, estandarte asimétrico con muescas y plumón
            const L = r * 2.4;
            forma(`M${-L * .05} ${L * .55}C${-L * .42} ${L * .38} ${-L * .46} ${-L * .2} ${-L * .2} ${-L * .62}L${-L * .24} ${-L * .42}L${-L * .08} ${-L * .78}C${-L * .02} ${-L * .92} ${L * .06} ${-L * 1.02} ${L * .1} ${-L * 1.04}C${L * .3} ${-L * .7} ${L * .34} ${-L * .1} ${L * .22} ${L * .12}L${L * .12} ${L * .02}L${L * .16} ${L * .32}C${L * .12} ${L * .44} ${L * .04} ${L * .52} ${-L * .05} ${L * .55}Z`,
                { f: 'g:pluma', bb: [-L * .46, -L * 1.04, L * .8, L * 1.6], s: INK, sw: 1.9, lj: 'round' });
            let barbas = '';
            for (let i = -5; i <= 3; i++) {
                const yy = i * L * .13;
                barbas += `M${L * .03 - i * L * .008} ${yy}Q${L * .14} ${yy - L * .08} ${L * .24 - Math.abs(i + 1) * L * .012} ${yy - L * .15}M${L * .01 - i * L * .008} ${yy + L * .02}Q${-L * .16} ${yy - L * .06} ${-L * .3 + Math.abs(i + 1) * L * .015} ${yy - L * .1}`;
            }
            forma(barbas, { s: '#9fb0bf', sw: 0.9, op: 0.85 });
            forma(`M${-L * .02} ${L * .5}C${-L * .16} ${L * .62} ${-L * .26} ${L * .6} ${-L * .3} ${L * .5}M0 ${L * .52}C${L * .1} ${L * .66} ${L * .22} ${L * .66} ${L * .26} ${L * .56}M${-L * .04} ${L * .56}C${-L * .08} ${L * .72} ${-L * .02} ${L * .8} ${L * .04} ${L * .82}`, { s: '#e9eef3', sw: 2.2, lc: 'round' });
            const raquis = `M${-L * .02} ${L * 1.02}C0 ${L * .4} ${L * .04} ${-L * .3} ${L * .1} ${-L * 1.0}`;
            forma(raquis, { s: INK, sw: 3.2, lc: 'round' });
            forma(raquis, { s: '#f3e7cf', sw: 1.6, lc: 'round' });
            forma(`M${-L * .3} ${-L * .18}C${-L * .28} ${-L * .42} ${-L * .18} ${-L * .62} ${-L * .12} ${-L * .7}`, { s: '#fff', sw: 1.5, op: 0.95, lc: 'round' });
            return;
        }
        if (tipo === 'papel') {         // bola de papel arrugada
            let p = '';
            for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, rr = r * (i % 2 ? 0.86 : 1.04); p += `${i ? 'L' : 'M'}${Math.cos(a) * rr} ${Math.sin(a) * rr}`; }
            forma(p + 'Z', { f: 'g:papel', bb: [-r, -r, 2 * r, 2 * r], s: INK, sw: 2, lj: 'round' });
            forma(`M${-r * .5} ${-r * .1}L${r * .1} ${r * .2}L${r * .5} ${-r * .3}M${-r * .2} ${r * .6}L0 ${r * .2}`, { s: '#9aa7b4', sw: 1.1 });
            return;
        }
        const g = tipo === 'baloncesto' ? 'basket' : tipo;
        forma(E(0, 0, r, r), { f: 'g:' + g, bb: [-r, -r, 2 * r, 2 * r], s: INK, sw: Math.max(1.6, r * 0.2) });
        if (tipo === 'tenis') forma(`M${-r * .92} ${-r * .35}C${-r * .3} ${-r * .2} ${-r * .25} ${r * .55} ${-r * .45} ${r * .85}M${r * .92} ${r * .35}C${r * .3} ${r * .2} ${r * .25} ${-r * .55} ${r * .45} ${-r * .85}`, { s: '#fbfff0', sw: r * 0.17, lc: 'round' });
        if (tipo === 'baloncesto') forma(`M${-r} 0H${r}M0 ${-r}V${r}M${-r * .7} ${-r * .7}C${-r * .2} ${-r * .3} ${-r * .2} ${r * .3} ${-r * .7} ${r * .7}M${r * .7} ${-r * .7}C${r * .2} ${-r * .3} ${r * .2} ${r * .3} ${r * .7} ${r * .7}`, { s: '#3a1a06', sw: r * 0.1 });
        if (tipo === 'pingpong') forma(`M${-r * .5} ${r * .1}h${r * .5}`, { s: '#ff8a3c', sw: r * 0.14, lc: 'round', op: 0.8 });
        grupo({ x: -r * 0.36, y: -r * 0.4, rot: -35 }, () => forma(E(0, 0, r * 0.32, r * 0.2), { f: '#fff', op: 0.7 }));
    });
}

// ═════════ CINTAS MÉTRICAS ═════════
// Paso de los números de una cinta: que no queden a menos de ~44 px
const pasoNumeros = (PX) => [5, 10, 20, 50, 100].find(p => p * PX >= 44) || 100;
const pasoMarcas = (PX) => PX >= 5 ? 1 : PX >= 1.2 ? 5 : 10;
// Cinta amarilla vertical (pegada a la esquina o al mástil): desde el suelo hasta hM metros
function cintaV(x, yG, PX, hM, w = 18) {
    const yT = yG - hM * PX;
    forma(R(x + 2, yT + 3, w, yG - yT, 0), { f: INK, op: 0.35 });
    forma(R(x, yT, w, yG - yT, 0), { f: 'g:cintaV', bb: [x, yT, w, yG - yT], s: INK, sw: 2 });
    forma(`M${x + 2.5} ${yT + 2}V${yG - 2}`, { s: '#fff6c2', sw: 1.4, op: 0.8 });
    const pm = pasoMarcas(PX), pn = pasoNumeros(PX);
    let fina = '', gruesa = '';
    for (let m = pm; m < hM - 0.2; m += pm) {
        const yy = yG - m * PX, larga = m % 5 === 0, L = larga ? w * 0.62 : w * 0.32;
        if (larga) gruesa += `M${x + w} ${yy}H${x + w - L}`; else fina += `M${x + w} ${yy}H${x + w - L}`;
    }
    forma(fina, { s: CF.papelTinta, sw: 1 }); forma(gruesa, { s: CF.papelTinta, sw: 1.6 });
    for (let m = pn; m < hM - 0.2; m += pn) {
        const yy = yG - m * PX;
        grupo({ x: x + w / 2 - 1, y: yy - 3, rot: -90 }, () => T(0, 0, String(m), { fs: 12.5, w: 700, a: 'middle', c: CF.papelTinta, sys: true }));
    }
    // gancho de chapa arriba
    const g = `M${x - 2} ${yT - 1}H${x + w + 3}V${yT + 6}`;
    forma(g, { s: INK, sw: 4.5, lj: 'round' });
    forma(g, { s: '#c9d6e1', sw: 2, lj: 'round' });
}
// Cinta horizontal en el bordillo: del gancho (x0, 0 m) hacia la derecha
function cintaH(x0, x1, y, PX, h = 18) {
    forma(R(x0 + 2, y + 3, x1 - x0, h, 0), { f: INK, op: 0.35 });
    forma(R(x0, y, x1 - x0, h, 0), { f: 'g:cinta', bb: [x0, y, x1 - x0, h], s: INK, sw: 2 });
    forma(`M${x0 + 2} ${y + 2.5}H${x1 - 2}`, { s: '#fff6c2', sw: 1.4, op: 0.8 });
    const pm = pasoMarcas(PX), pn = pasoNumeros(PX);
    let fina = '', gruesa = '';
    for (let m = pm; x0 + m * PX < x1 - 6; m += pm) {
        const xx = x0 + m * PX, larga = m % 5 === 0, L = larga ? h * 0.62 : h * 0.32;
        if (larga) gruesa += `M${xx} ${y + h}V${y + h - L}`; else fina += `M${xx} ${y + h}V${y + h - L}`;
    }
    forma(fina, { s: CF.papelTinta, sw: 1 }); forma(gruesa, { s: CF.papelTinta, sw: 1.6 });
    for (let m = pn; x0 + m * PX < x1 - 16; m += pn) T(x0 + m * PX + 3, y + 11.5, String(m), { fs: 12.5, w: 700, c: CF.papelTinta, sys: true });
    const g = `M${x0 + 1} ${y - 3}V${y + h + 3}`;
    forma(g, { s: INK, sw: 4.5, lc: 'round' });
    forma(g, { s: '#c9d6e1', sw: 2, lc: 'round' });
}
// Carcasa de la cinta: caja redonda amarilla con manivela
function carcasa(cx, cy, r = 17) {
    forma(E(cx + 2, cy + 3, r, r), { f: INK, op: 0.45 });
    forma(E(cx, cy, r, r), { f: 'g:carcasa', bb: [cx - r, cy - r, 2 * r, 2 * r], s: INK, sw: 2.5 });
    forma(E(cx, cy, r * 0.55, r * 0.55), { f: '#22303c', s: INK, sw: 2 });
    forma(E(cx, cy, r * 0.18, r * 0.18), { f: '#c9d6e1', s: INK, sw: 1.2 });
    forma(`M${cx} ${cy}L${cx + r * 0.42} ${cy - r * 0.36}`, { s: '#c9d6e1', sw: 2.4, lc: 'round' });
    forma(`M${cx - r * 0.62} ${cy - r * 0.62}A${r * 0.88} ${r * 0.88} 0 0 1 ${cx + r * 0.1} ${cy - r * 0.86}`, { s: '#fff6c2', sw: 2, op: 0.8, lc: 'round' });
}
// Mástil metálico para medir por encima del punto de salida (sujeto al pretil o al suelo)
function mastil(xc, yT, yM, sujeto) {
    forma(R(xc + 4, yM, 7, yT - yM + 14, 2), { f: 'g:cromoV', bb: [xc + 4, yM, 7, yT - yM + 14], s: INK, sw: 2 });
    if (sujeto) forma(R(xc - 3, yT - 2, 21, 9, 2), { f: '#2f4558', s: INK, sw: 2 });
}
// Marca de la «sombra» sobre una cinta y su rótulo
function marcaY(x, y, lab, arriba, der, fs = 15) {
    forma(`M${x} ${y}l-11 -7v14z`, { f: CF.Y, s: INK, sw: 2, lj: 'round' });
    if (!lab) return;
    const w = anchoT(lab, { fs, w: 600 }) / 2 + 9;
    if (der) chip(x + 30 + w, y - 16, lab, CF.Y, fs); else chip(x - 14 - w, y - (arriba ? 44 : 0), lab, CF.Y, fs);
}
function marcaX(x, y, lab, fs = 15) {
    forma(`M${x} ${y}l-7 11h14z`, { f: CF.X, s: INK, sw: 2, lj: 'round' });
    if (lab) chip(x, y + 24, lab, CF.X, fs);
}
// Marca pequeña de un punto de la estela sobre la cinta
function rayaV(xc, yy, col) {
    forma(`M${xc + 3} ${yy}h22`, { s: INK, sw: 4.6, lc: 'round' });
    forma(`M${xc + 3} ${yy}h22`, { s: col, sw: 2.4, lc: 'round' });
}
function rayaH(xx, yG, col) {
    forma(`M${xx} ${yG + 3}v21`, { s: INK, sw: 4.6, lc: 'round' });
    forma(`M${xx} ${yG + 3}v21`, { s: col, sw: 2.4, lc: 'round' });
}

// ═════════ LA TIERRA: EDIFICIO, CIUDAD, SUELO ═════════
// Edificio de ladrillo en alzado: plantas de 3 m, ventanas con marco y alféizar,
// pilastra de esquina sin ventanas (ahí va la cinta) y pretil con albardilla.
// Por debajo de 2,6 m es un muro de ladrillo (sin puerta ni ventanas).
function edificio(xL, xR, yG, PX, hM) {
    if (hM <= 0.05) return;
    const yT = yG - hM * PX, pil = Math.min(20, Math.max(10, PX * 1.3)), H = yG - yT;
    forma(R(xL + 5, yT + 6, xR - xL, H - 6, 0), { f: INK, op: 0.4 });
    forma(R(xL, yT, xR - xL, H, 0), { f: 'g:fachada', bb: [xL, yT, xR - xL, H] });
    let hil = '';
    for (let yy = yT + 6; yy < yG; yy += Math.max(4, PX * 0.28)) hil += `M${xL} ${yy.toFixed(1)}H${xR - pil}`;
    forma(hil, { s: '#7d3f2b', sw: 0.8, op: 0.22 });
    const bw2 = Math.max(1, xR - xL - pil - 20), bh2 = Math.max(1, H - 30);
    let sueltos = '';
    for (let i = 0; i < 28; i++) {
        if (H < 34) break;
        const bx = xL + 8 + ((i * 53) % bw2), by = yT + 16 + ((i * 97) % bh2);
        sueltos += R(bx, by, Math.max(6, PX * 0.6), Math.max(3, PX * 0.24), 0);
    }
    if (sueltos) forma(sueltos, { f: '#e3a283', op: 0.35 });
    forma(R(xR - pil, yT, pil, H, 0), { f: 'g:pilastra', bb: [xR - pil, yT, pil, H] });
    const nP = Math.floor((hM - 1) / 3);
    for (let p = 1; p <= nP; p++) {
        const yy = yG - p * 3 * PX;
        forma(R(xL, yy - 2.5, xR - xL, 5, 0), { f: '#e8d9c7', op: 0.85 });
        forma(`M${xL} ${yy + 2.5}H${xR}`, { s: '#7d3f2b', sw: 1, op: 0.5 });
    }
    const ww = Math.max(11, 1.5 * PX), wh = Math.max(13, 1.6 * PX);
    const nV = Math.max(1, Math.floor((xR - pil - xL - 10) / (ww + Math.max(10, 1.4 * PX))));
    const gap = (xR - pil - xL - nV * ww) / (nV + 1);
    const conPuerta = hM >= 2.6;
    if (hM >= 3.6) {
        for (let p = 0; p <= Math.floor((hM - 3.6) / 3); p++) {
            const base = yG - p * 3 * PX - 0.9 * PX;
            for (let i = 0; i < nV; i++) {
                const wx = xL + gap + i * (ww + gap), wy = base - wh;
                if (p === 0 && i === 0 && conPuerta) continue;
                forma(R(wx - 2, wy - 2, ww + 4, wh + 4, 1.5), { f: '#f1ece4', s: INK, sw: 1.6 });
                forma(R(wx + 1, wy + 1, ww - 2, wh - 2, 0), { f: 'g:vidrio', bb: [wx + 1, wy + 1, ww - 2, wh - 2] });
                forma(R(wx + 1, wy + 1, ww - 2, Math.max(2, wh * 0.12), 0), { f: '#1d3f5c', op: 0.45 });
                forma(`M${wx + ww / 2} ${wy + 1}V${wy + wh - 1}`, { s: '#f1ece4', sw: Math.max(1.4, PX * 0.12) });
                forma(`M${wx + 2} ${wy + wh * 0.55}L${wx + ww * 0.42} ${wy + 2}`, { s: '#fff', sw: Math.max(1.6, PX * 0.16), op: 0.45, lc: 'round' });
                forma(R(wx - 3.5, wy + wh + 1.5, ww + 7, Math.max(3, PX * 0.22), 0), { f: 'g:piedra', bb: [wx - 3.5, wy + wh + 1.5, ww + 7, 4], s: INK, sw: 1.2 });
            }
        }
    }
    if (conPuerta) {
        const wx = xL + gap, dw = Math.max(14, 1.6 * PX), dh = Math.min(H - 10, Math.max(22, 2.3 * PX));
        forma(R(wx - 2, yG - dh - 2, dw + 4, dh + 2, 0), { f: '#f1ece4', s: INK, sw: 1.6 });
        forma(R(wx + 1, yG - dh + 1, dw - 2, dh - 1, 0), { f: 'g:puerta', bb: [wx + 1, yG - dh + 1, dw - 2, dh] });
        forma(E(wx + dw - 5, yG - dh / 2, 1.6, 1.6), { f: '#f3d27a' });
    }
    const zh = Math.min(H * 0.3, Math.max(6, 0.7 * PX));
    forma(R(xL, yG - zh, xR - xL, zh, 0), { f: 'g:piedra', bb: [xL, yG - zh, xR - xL, zh], op: 0.9 });
    forma(`M${xL} ${yG - zh}H${xR}`, { s: INK, sw: 1.4, op: 0.6 });
    forma(R(xL, yT, (xR - xL) * 0.12, H, 0), { f: '#fff', op: 0.08 });
    if (H > 40) forma(R(xL - 2, yT + Math.max(7, 0.8 * PX), xR - xL + 4, Math.max(3, 0.25 * PX), 0), { f: '#e8d9c7', s: INK, sw: 1 });
    forma(R(xL - 4, yT - 6, xR - xL + 9, 8, 1.5), { f: 'g:piedra', bb: [xL - 4, yT - 6, xR - xL + 9, 8], s: INK, sw: 2 });
    forma(`M${xL} ${yT - 4}H${xR + 2}`, { s: '#fff', sw: 1.3, op: 0.8 });
    forma(`M${xL} ${yG}V${yT}M${xR} ${yT}V${yG}`, { s: INK, sw: 3 });
}
// Balcón en la fachada izquierda de un edificio (reto «Hasta el balcón»)
function balcon(xL, yB, w = 46) {
    forma(R(xL - w, yB - 2, w + 4, 7, 1.5), { f: 'g:piedra', bb: [xL - w, yB - 2, w + 4, 7], s: INK, sw: 2 });
    let b = '';
    for (let i = 0; i <= 6; i++) b += `M${xL - w + 4 + i * (w - 8) / 6} ${yB - 2}V${yB - 24}`;
    forma(b, { s: INK, sw: 3.2 }); forma(b, { s: '#9fb0bf', sw: 1.4 });
    const pas = `M${xL - w + 1} ${yB - 25}H${xL + 2}`;
    forma(pas, { s: INK, sw: 5, lc: 'round' }); forma(pas, { s: '#c9d6e1', sw: 2.6, lc: 'round' });
}
// Persona de referencia (1,7 m), de frente
function persona(x, yG, h) {
    const k = h / 170;
    grupo({ x, y: yG, s: k }, () => {
        forma(E(0, 0, 26, 4), { f: INK, op: 0.35 });
        forma('M-12 -82L-11 -4H-2L0 -70L2 -4H11L12 -82Z', { f: '#2a3d66', s: INK, sw: 3, lj: 'round' });
        forma('M-14 -4H-1V2H-17Z M1 -4H14L17 2H1Z', { f: '#1b2430', s: INK, sw: 2.5, lj: 'round' });
        forma('M-17 -136C-24 -134 -27 -126 -27 -116L-26 -78H-20L-17 -110L-14 -80H14L17 -110L20 -78H26L27 -116C27 -126 24 -134 17 -136Z', { f: '#2f8f9d', s: INK, sw: 3, lj: 'round' });
        forma('M-23 -122L-22 -88', { s: '#6cc3cf', sw: 2.5, lc: 'round', op: 0.7 });
        forma(E(-23, -74, 5, 5), { f: '#f1c7a5', s: INK, sw: 2.2 });
        forma(E(23, -74, 5, 5), { f: '#f1c7a5', s: INK, sw: 2.2 });
        forma(R(-5, -146, 10, 11, 0), { f: '#e8b48f', s: INK, sw: 2 });
        forma(E(0, -157, 13, 14), { f: '#f1c7a5', s: INK, sw: 3 });
        forma('M-13 -158C-14 -172 -4 -176 4 -173C11 -172 15 -166 13 -156C9 -162 2 -164 -6 -163C-9 -162 -12 -160 -13 -158Z', { f: '#3a2a22', s: INK, sw: 2.5, lj: 'round' });
        forma(E(-4.5, -155, 1.6, 1.6), { f: INK }); forma(E(4.5, -155, 1.6, 1.6), { f: INK });
        forma('M-3 -148Q0 -146 3 -148', { s: INK, sw: 1.6, lc: 'round' });
    });
}
// Ciudad lejana (sin contorno: perspectiva aérea)
function ciudad(x0, x1, yG, k = 1) {
    const alts = [58, 92, 70, 120, 64, 104, 80, 140, 72, 96, 60, 118, 84];
    let x = x0, i = 0, cuerpos = '', ventanas = '';
    while (x < x1) {
        const w = (46 + ((i * 37) % 30)) * k, h = alts[i % alts.length] * k;
        cuerpos += R(x, yG - h, w, h, 0);
        for (let yy = yG - h + 10 * k; yy < yG - 10 * k; yy += 14 * k) for (let xx = x + 7 * k; xx < x + w - 8 * k; xx += 11 * k) ventanas += R(xx, yy, 5 * k, 6 * k, 0);
        x += w + 6 * k; i++;
    }
    forma(cuerpos, { f: '#7fb0d4', op: 0.55 });
    forma(ventanas, { f: '#cfe6f6', op: 0.35 });
}
function arbol(x, yG, h) {
    forma(R(x - 3, yG - h * 0.42, 6, h * 0.42, 0), { f: '#5a3d28', s: INK, sw: 2 });
    nube([[x, yG - h * 0.62, h * 0.3], [x - h * 0.2, yG - h * 0.5, h * 0.2], [x + h * 0.2, yG - h * 0.52, h * 0.21]], '#2f7a5d', 1.2);
    forma(E(x, yG - h * 0.6, h * 0.27, h * 0.27), { f: '#3a8c6b' });
    forma(E(x - h * 0.08, yG - h * 0.72, h * 0.1, h * 0.1), { f: '#6fbf8f', op: 0.6 });
}
function nubeCielo(x, y, k) {
    grupo({ x, y, s: k, op: 0.75 }, () => {
        forma('M0 0H120C128 0 132 -10 124 -16C126 -30 108 -36 98 -28C94 -44 70 -48 60 -34C52 -42 34 -40 32 -26C18 -28 6 -18 10 -8C2 -8 -4 0 0 0Z', { f: '#f4fbff' });
        forma('M14 -4H112', { s: '#d6e9f6', sw: 3, lc: 'round' });
    });
}
function sueloCiudad(W, yG, H) {
    forma(R(0, yG, W, 26, 0), { f: 'g:bordillo', bb: [0, yG, W, 26] });
    forma(`M0 ${yG}H${W}`, { s: INK, sw: 3 });
    forma(`M0 ${yG + 3}H${W}`, { s: '#f4f8fb', sw: 1.6, op: 0.9 });
    let j = '';
    for (let x = 60; x < W; x += 120) j += `M${x} ${yG + 2}V${yG + 25}`;
    forma(j, { s: '#7f8e9b', sw: 1.2, op: 0.7 });
    forma(R(0, yG + 26, W, H - yG - 26, 0), { f: 'g:asfalto', bb: [0, yG + 26, W, H - yG - 26] });
    forma(`M0 ${yG + 26}H${W}`, { s: INK, sw: 2 });
    let g = '';
    for (let i = 0; i < 70; i++) { const r = 1 + (i % 3) * 0.5; g += E((i * 131) % W, yG + 32 + ((i * 47) % Math.max(1, H - yG - 36)), r, r); }
    forma(g, { f: '#6c7a87', op: 0.5 });
}
// Polvo al llegar al suelo (solo con aire: en la Tierra)
function polvo(x, yG) {
    grupo({ op: 0.85 }, () => {
        forma(E(x - 16, yG - 4, 14, 6), { f: '#d9e1e8' });
        forma(E(x + 17, yG - 5, 15, 7), { f: '#d9e1e8' });
        forma(E(x, yG - 3, 10, 4), { f: '#eef3f7' });
    });
}

// ═════════ LA LUNA Y MARTE: CIELO, ESCARPE Y SUELO ═════════
const PIEDRA = {
    luna:  { roca: 'roca', reg: 'regolito', luz: '#c4c8cc', luz2: '#b3b7bc', sombra: '#7d828a', sombra2: '#4f545b', estrato: '#5b6067', borde: '#eef1f4',
             crater: '#4f545a', craterLuz: '#c3c7cc', piedra: '#8a8f95', piedraLuz: '#d0d4d8', grano: '#c3c7cc', pie: ['#8d9298', '#777c83'], pieLuz: '#d6dadd' },
    marte: { roca: 'rocaM', reg: 'regolitoM', luz: '#e3a477', luz2: '#cf8a5e', sombra: '#8a4a2c', sombra2: '#5e2c18', estrato: '#7a3d22', borde: '#f6d2b3',
             crater: '#7a3a1e', craterLuz: '#e0a07a', piedra: '#8e4a2b', piedraLuz: '#e6a983', grano: '#e2a27c', pie: ['#9a5233', '#7d3f25'], pieLuz: '#f0b894' },
};
function cieloLuna(W, H) {
    forma(R(0, 0, W, H, 0), { f: 'g:cieloL', bb: [0, 0, W, H] });
    const grupos = [[], [], [], [], []];
    for (let i = 0; i < 90; i++) {
        const x = (i * 173) % W, y = (i * 89) % (H * 0.8), r = i % 7 === 0 ? 1.6 : i % 3 === 0 ? 1.1 : 0.7;
        grupos[i % 5].push(E(x, y, r, r));
    }
    grupos.forEach((g, k) => forma(g.join(''), { f: '#fff', op: 0.4 + k * 0.12 }));
}
// La Tierra vista desde la Luna, en fase gibosa
function tierraEnCielo(x, y, r) {
    forma(E(x, y, r * 1.6, r * 1.6), { f: 'g:halo', bb: [x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2], op: 0.3 });
    forma(E(x, y, r, r), { f: 'g:tierraP', bb: [x - r, y - r, 2 * r, 2 * r] });
    recortar(E(x, y, r, r), () => {
        forma(`M${x - r * .7} ${y - r * .75}C${x - r * .3} ${y - r * .95} ${x + r * .05} ${y - r * .55} ${x - r * .12} ${y - r * .2}C${x - r * .05} ${y + r * .1} ${x - r * .32} ${y + r * .3} ${x - r * .42} ${y + r * .05}C${x - r * .6} ${y - r * .2} ${x - r * .9} ${y - r * .35} ${x - r * .7} ${y - r * .75}Z`, { f: '#6cbf72' });
        forma(`M${x + r * .15} ${y + r * .15}C${x + r * .45} ${y + r * .05} ${x + r * .6} ${y + r * .4} ${x + r * .4} ${y + r * .75}C${x + r * .2} ${y + r * .85} ${x + r * .05} ${y + r * .5} ${x + r * .15} ${y + r * .15}Z`, { f: '#c9b27a' });
        forma(`M${x - r} ${y + r * .35}C${x - r * .5} ${y + r * .2} ${x - r * .1} ${y + r * .5} ${x + r * .5} ${y + r * .3}M${x - r * .6} ${y - r * .45}C${x - r * .1} ${y - r * .6} ${x + r * .4} ${y - r * .3} ${x + r} ${y - r * .5}`, { s: '#fff', sw: r * 0.13, op: 0.8, lc: 'round' });
        forma(`M${x - r * .9} ${y + r * .8}h${r * 2}`, { s: '#fff', sw: r * 0.35, op: 0.85 });
        forma(`M${x - r * .9} ${y - r * .88}h${r * 2}`, { s: '#fff', sw: r * 0.3, op: 0.85 });
        forma(`M${x + r * .35} ${y - r * 1.05}A${r * .75} ${r * 1.05} 0 0 1 ${x + r * .35} ${y + r * 1.05}H${x + r * 1.1}V${y - r * 1.05}Z`, { f: '#02050c', op: 0.62 });
    });
    forma(E(x, y, r, r), { s: INK, sw: 2.5 });
    forma(E(x, y, r + 2.5, r + 2.5), { s: '#8fd0ff', sw: 1.5, op: 0.5 });
}
function sueloPiedra(W, yG, H, pal) {
    const k = W / 880;
    forma(`M0 ${yG}H${W}V${H}H0Z`, { f: 'g:' + pal.reg, bb: [0, yG, W, H - yG] });
    forma(`M0 ${yG}C${120 * k} ${yG - 3} ${200 * k} ${yG + 2} ${330 * k} ${yG}S${560 * k} ${yG - 2} ${640 * k} ${yG}S${800 * k} ${yG + 3} ${W} ${yG}`, { s: INK, sw: 3 });
    [[520, 10, 40], [700, 22, 26], [300, 30, 30], [820, 40, 20]].forEach(([cx, dy, r]) => {
        cx *= k; r *= Math.max(0.6, k);
        if (yG + dy > H - 4) return;
        forma(E(cx, yG + dy, r, r * 0.22), { f: pal.crater, op: 0.7 });
        forma(`M${cx - r} ${yG + dy}A${r} ${r * 0.22} 0 0 0 ${cx + r} ${yG + dy}`, { s: pal.craterLuz, sw: 1.6, op: 0.8 });
    });
    [[420, 4, 7], [610, 6, 5], [760, 3, 9], [250, 12, 6]].forEach(([cx, dy, r]) => {
        cx *= k;
        forma(E(cx, yG + dy - r * 0.5, r, r * 0.7), { f: pal.piedra, s: INK, sw: 2 });
        forma(E(cx - r * 0.3, yG + dy - r * 0.8, r * 0.35, r * 0.2), { f: pal.piedraLuz, op: 0.7 });
    });
    let g = '';
    for (let i = 0; i < 60; i++) { const r = 0.8 + (i % 3) * 0.5; g += E((i * 137) % W, yG + 8 + ((i * 53) % Math.max(1, H - yG - 12)), r, r); }
    forma(g, { f: pal.grano, op: 0.35 });
}
// Escarpe de roca, de frente: caras con luz arriba a la izquierda (Luna o Marte)
function escarpe(xL, xR, yG, PX, hM, pal) {
    if (hM <= 0.05) return;
    const yT = yG - hM * PX, H = yG - yT;
    const kh = Math.min(1, Math.max(0.3, (xR - xL) / 340)), kv = Math.min(1, H / 200);
    const X = (d) => xL + d * kh, XR = (d) => xR - d * kh, Yt = (d) => yT + d * kv;
    const cresta = `L${X(34)} ${Yt(30)}L${X(70)} ${Yt(34)}L${X(118)} ${Yt(12)}L${X(160)} ${Yt(18)}L${XR(58)} ${Yt(2)}L${XR(22)} ${Yt(6)}L${xR} ${yT}`;
    const borde = `M${xL} ${yG}V${Yt(46)}${cresta}L${xR + 3} ${yT + H * .18}L${xR - 3} ${yT + H * .3}L${xR + 2} ${yT + H * .46}L${xR - 4} ${yT + H * .6}L${xR + 3} ${yT + H * .78}L${xR} ${yG}Z`;
    forma(borde, { f: 'g:' + pal.roca, bb: [xL, yT, xR - xL, H] });
    recortar(borde, () => {
        const caras = [
            [`M${xL} ${Yt(46)}${cresta}L${XR(6)} ${Yt(26)}L${XR(70)} ${Yt(30)}L${X(150)} ${Yt(44)}L${X(90)} ${Yt(52)}L${X(40)} ${Yt(60)}L${xL} ${Yt(72)}Z`, pal.luz, 0.85],
            [`M${xL} ${yT + H * .42}L${X(80)} ${yT + H * .36}L${X(170)} ${yT + H * .4}L${XR(6)} ${yT + H * .34}L${XR(4)} ${yT + H * .4}L${X(170)} ${yT + H * .47}L${X(80)} ${yT + H * .44}L${xL} ${yT + H * .5}Z`, pal.luz2, 0.7],
            [`M${xL} ${yT + H * .72}L${X(110)} ${yT + H * .66}L${XR(4)} ${yT + H * .62}L${XR(2)} ${yT + H * .68}L${X(110)} ${yT + H * .73}L${xL} ${yT + H * .79}Z`, pal.luz2, 0.6],
            [`M${xL} ${Yt(72)}L${X(40)} ${Yt(60)}L${X(90)} ${Yt(52)}L${X(150)} ${Yt(44)}L${XR(70)} ${Yt(30)}L${XR(6)} ${Yt(26)}L${XR(4)} ${yT + H * .34}L${X(170)} ${yT + H * .4}L${X(80)} ${yT + H * .36}L${xL} ${yT + H * .42}Z`, pal.sombra, 0.35],
            [`M${xL} ${yT + H * .79}L${X(110)} ${yT + H * .73}L${XR(2)} ${yT + H * .68}L${xR} ${yG}L${xL} ${yG}Z`, pal.sombra2, 0.4],
        ];
        caras.forEach(([d, f, op]) => forma(d, { f, op }));
        let est = '';
        for (let k = 1; k < 9; k++) { const yy = Yt(60) + k * (H - 60 * kv) / 9; est += `M${xL} ${yy + ((k * 7) % 5)}C${X(70)} ${yy - 5} ${X(150)} ${yy + 6} ${xR - 2} ${yy - 2}`; }
        forma(est, { s: pal.estrato, sw: 1.1, op: 0.55 });
        forma(`M${XR(46)} ${Yt(30)}L${XR(58)} ${Yt(74)}L${XR(44)} ${yT + H * .33}M${X(120)} ${yT + H * .47}L${X(132)} ${yT + H * .56}L${X(124)} ${yT + H * .64}M${X(60)} ${yT + H * .8}L${X(52)} ${yG - 6}`, { s: INK, sw: 1.8, op: 0.55, lc: 'round' });
    });
    grupo({ y: 2.5 }, () => forma(`M${xL} ${Yt(46)}${cresta}`, { s: pal.borde, sw: 2.4, lj: 'round', op: 0.9 }));
    forma(borde, { s: INK, sw: 3, lj: 'round' });
    [[40, 14, 1], [96, 9, 0], [150, 18, 1], [214, 11, 0], [-30, 13, 1]].forEach(([d, r, b]) => {
        const cx = d < 0 ? xR + d * kh : X(d);
        if (cx < xL + 4 && d >= 0) return;
        r *= Math.max(0.6, kh);
        forma(`M${cx - r} ${yG}C${cx - r} ${yG - r * .9} ${cx - r * .2} ${yG - r * 1.2} ${cx + r * .3} ${yG - r * 1.05}C${cx + r} ${yG - r * .8} ${cx + r * 1.1} ${yG - r * .2} ${cx + r} ${yG}Z`, { f: pal.pie[b ? 0 : 1], s: INK, sw: 2, lj: 'round' });
        forma(`M${cx - r * .6} ${yG - r * .6}C${cx - r * .4} ${yG - r * .95} ${cx} ${yG - r * 1.05} ${cx + r * .2} ${yG - r * .98}`, { s: pal.pieLuz, sw: 1.6, lc: 'round' });
    });
}
// Cielo de Marte: polvo en suspensión (de día, ocre rosado), Sol pequeño y pálido,
// mesetas lejanas sin contorno (perspectiva aérea)
function cieloMarte(W, H, yG) {
    const k = W / 880;
    forma(R(0, 0, W, H, 0), { f: 'g:cieloM', bb: [0, 0, W, H] });
    const sx = 520 * k, sy = 66;
    forma(E(sx, sy, 46, 46), { f: 'g:haloSol', bb: [sx - 46, sy - 46, 92, 92] });
    forma(E(sx, sy, 9.5, 9.5), { f: 'g:sol', bb: [sx - 9.5, sy - 9.5, 19, 19] });
    // mesetas lejanas en dos planos
    forma(`M0 ${yG}V${yG - 70}L${60 * k} ${yG - 78}L${140 * k} ${yG - 76}L${170 * k} ${yG - 104}L${300 * k} ${yG - 108}L${330 * k} ${yG - 80}L${450 * k} ${yG - 74}L${520 * k} ${yG - 96}L${640 * k} ${yG - 98}L${670 * k} ${yG - 70}L${W} ${yG - 66}V${yG}Z`, { f: '#cf9478', op: 0.55 });
    forma(`M0 ${yG}V${yG - 34}L${110 * k} ${yG - 40}L${240 * k} ${yG - 30}L${380 * k} ${yG - 46}L${430 * k} ${yG - 58}L${560 * k} ${yG - 60}L${600 * k} ${yG - 40}L${760 * k} ${yG - 34}L${W} ${yG - 44}V${yG}Z`, { f: '#bd7d5e', op: 0.6 });
    forma(R(0, yG - 22, W, 22, 0), { f: '#e7b896', op: 0.25 });
}

// ═════════ JÚPITER: NO TIENE SUELO ═════════
// Cielo de la alta atmósfera, mar de nubes en bandas y una plataforma imaginada
// sobre ellas (la rejilla de acero hace de suelo). Se lanza desde una torre de celosía.
function cieloJupiter(W, H, yG) {
    const k = W / 880;
    forma(R(0, 0, W, H, 0), { f: 'g:cieloJ', bb: [0, 0, W, H] });
    const est = [[], []];
    for (let i = 0; i < 40; i++) { const x = (i * 211) % W, y = (i * 67) % (yG * 0.45), r = i % 5 === 0 ? 1.2 : 0.7; est[i % 2].push(E(x, y, r, r)); }
    forma(est[0].join(''), { f: '#fff', op: 0.5 }); forma(est[1].join(''), { f: '#fff', op: 0.3 });
    // Ío, pequeña, en lo alto
    const ix = 560 * k, iy = 74, ir = 11;
    forma(E(ix, iy, ir, ir), { f: 'g:io', bb: [ix - ir, iy - ir, 2 * ir, 2 * ir], s: INK, sw: 2 });
    forma(E(ix + 3, iy - 2, 2.4, 2), { f: '#b06a1e', op: 0.7 }); forma(E(ix - 4, iy + 4, 1.8, 1.5), { f: '#8a5a1a', op: 0.6 });
    // nubes altas lejanas, en bandas suaves sobre el horizonte
    const bandas = [[yG - 96, 10, '#d9bf98', 0.35], [yG - 70, 14, '#e6d2b0', 0.45], [yG - 44, 18, '#cfa77a', 0.55], [yG - 20, 22, '#ead9bb', 0.7]];
    bandas.forEach(([y, a, c, op], j) => {
        let d = `M0 ${y}`;
        for (let x = 0; x <= W + 40; x += 40) d += `Q${x + 20} ${y - a * (j % 2 ? 0.5 : -0.4)} ${x + 40} ${y}`;
        d += `V${yG}H0Z`;
        forma(d, { f: c, op });
    });
}
// Plataforma: rejilla de acero con borde de franjas y, debajo, el mar de nubes
function sueloJupiter(W, yG, H) {
    // mar de nubes por debajo de la plataforma
    forma(R(0, yG, W, H - yG, 0), { f: 'g:bandaJ', bb: [0, yG, W, H - yG] });
    [[yG + 30, '#f3e6cc', 0.8], [yG + 48, '#b9845a', 0.55], [yG + 62, '#e7d3b0', 0.7]].forEach(([y, c, op], j) => {
        let d = `M0 ${y}`;
        for (let x = 0; x <= W + 60; x += 60) d += `Q${x + 30} ${y + (j % 2 ? 6 : -6)} ${x + 60} ${y}`;
        d += `V${y + 10}`;
        for (let x = W + 60; x >= 0; x -= 60) d += `Q${x - 30} ${y + 10 + (j % 2 ? -5 : 5)} ${x - 60} ${y + 10}`;
        forma(d + 'Z', { f: c, op });
    });
    // tablero de la plataforma
    forma(R(0, yG, W, 16, 0), { f: 'g:chapa', bb: [0, yG, W, 16] });
    let rej = '';
    for (let x = 6; x < W; x += 12) rej += `M${x} ${yG + 3}l6 10`;
    forma(rej, { s: '#4d5f70', sw: 1.2, op: 0.7 });
    forma(`M0 ${yG}H${W}`, { s: INK, sw: 3 });
    forma(`M0 ${yG + 2.5}H${W}`, { s: '#eef4f9', sw: 1.4, op: 0.9 });
    // borde de seguridad con franjas
    forma(R(0, yG + 16, W, 8, 0), { f: '#ffd23f' });
    recortar(R(0, yG + 16, W, 8, 0), () => {
        let fr = '';
        for (let x = -8; x < W; x += 16) fr += `M${x} ${yG + 24}l8 -8h8l-8 8Z`;
        forma(fr, { f: '#1b2430' });
    });
    forma(`M0 ${yG + 16}H${W}M0 ${yG + 24}H${W}`, { s: INK, sw: 2 });
    // jácenas que bajan hacia las nubes
    for (let x = 70; x < W; x += 180) {
        forma(`M${x} ${yG + 24}L${x - 14} ${H}M${x + 24} ${yG + 24}L${x + 38} ${H}`, { s: INK, sw: 6 });
        forma(`M${x} ${yG + 24}L${x - 14} ${H}M${x + 24} ${yG + 24}L${x + 38} ${H}`, { s: '#8a9cad', sw: 3 });
        forma(`M${x - 6} ${yG + 44}L${x + 31} ${yG + 64}M${x + 31} ${yG + 44}L${x - 6} ${yG + 64}`, { s: '#6d8094', sw: 1.6 });
    }
}
// Torre de celosía de acero hasta la altura de salida, con plataforma arriba
function torre(xL, xR, yG, PX, hM) {
    if (hM <= 0.05) return;
    const yT = yG - hM * PX, w = xR - xL;
    const pa = xL + w * 0.18, pb = xR - 4;
    // diagonales de la celosía
    let d = '';
    const paso = Math.max(18, Math.min(46, w * 0.5));
    for (let y = yG; y > yT + 8; y -= paso) d += `M${pa} ${y}L${pb} ${Math.max(yT + 8, y - paso)}M${pb} ${y}L${pa} ${Math.max(yT + 8, y - paso)}M${pa} ${y}H${pb}`;
    forma(d, { s: INK, sw: 4 });
    forma(d, { s: '#9fb0bf', sw: 2 });
    // montantes
    [pa, pb].forEach(x => {
        forma(R(x - 4, yT + 6, 8, yG - yT - 6, 1), { f: 'g:acero2', bb: [x - 4, yT, 8, yG - yT], s: INK, sw: 2 });
    });
    // plataforma de salida con barandilla a la izquierda
    forma(R(xL - 4, yT - 2, w + 6, 9, 2), { f: 'g:chapa', bb: [xL - 4, yT - 2, w + 6, 9], s: INK, sw: 2 });
    forma(`M${xL} ${yT - 2}V${yT - 22}H${xL + w * 0.5}M${xL + w * 0.25} ${yT - 2}V${yT - 22}`, { s: INK, sw: 4.5, lc: 'round' });
    forma(`M${xL} ${yT - 2}V${yT - 22}H${xL + w * 0.5}M${xL + w * 0.25} ${yT - 2}V${yT - 22}`, { s: '#ffd23f', sw: 2.2, lc: 'round' });
}

// ═════════ RETOS DE «CALCULA Y COMPRUEBA» ═════════
// Diana en el suelo (alzado): disco de 1 m con anillos y banderín
function diana(X, yG, PX) {
    const w = Math.max(1 * PX, 16) / 2;
    forma(E(X, yG + 1, w + 2, 5), { f: INK, op: 0.4 });
    forma(E(X, yG, w, 4.5), { f: '#e83a4c', s: INK, sw: 2 });
    forma(E(X, yG, w * 0.66, 3), { f: '#fff6d6' });
    forma(E(X, yG, w * 0.33, 1.6), { f: '#e83a4c' });
    forma(`M${X} ${yG}V${yG - 36}`, { s: INK, sw: 4.5, lc: 'round' });
    forma(`M${X} ${yG}V${yG - 36}`, { s: '#c9d6e1', sw: 2, lc: 'round' });
    forma(`M${X + 1} ${yG - 36}L${X + 19} ${yG - 30}L${X + 1} ${yG - 24}Z`, { f: '#e83a4c', s: INK, sw: 2, lj: 'round' });
}
