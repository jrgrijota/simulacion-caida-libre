// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE CAÍDA LIBRE Y TIRO PARABÓLICO (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física: js/fisica.js (sin cambios). Problemas de «Calcula y comprueba»: js/calcula.js.
//  Dibujos del boceto aprobado: js/dibujo.js. Retos: js/retos.js.
//
//  Retícula «escena grande» (aprobada por Juanra el 29-11-2026): tarjeta de la
//  escena de 880 × 680 a la izquierda (mundo de 540 arriba y mandos debajo) y
//  columna de 434 a la derecha con el panel de estado y las dos gráficas,
//  siempre visibles. Móvil: una columna de 370 (escena → mandos → panel → gráficas).
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const S = {
    modo: 'vertical',              // vertical | parab | calcula
    obj: 'tenis', obj2: 'pluma', lugar: 'tierra', aire: false,
    comparar: false, soltar: false, conservar: false,
    vectores: true, comp: true, estela: 0.2, pausaCima: false, ocultar: false,
    trays: { main: null, otro: null, soltada: null, vacio: null },
    fantasmas: [], fantasmaHecho: false,
    t: 0, estado: 'listo', tLlegada: -1e9, tCimaReal: -1e9,
    tag: '', tagT0: 0,
    calc: { tipo: 'balcon', r: null, x: null, intentos: 0, ok: null },
    lanzamientos: [],              // para el reto de los ángulos gemelos
    V: null,                       // vista del mundo (escala y posiciones)
    graf: [],                      // zonas de las gráficas (para arrastrar el instante)
    arrastre: false,
    zoom: null,                    // gráfica ampliada sobre la escena: 'g1' | 'g2' | null
};

// Objetos: nombre corto (leyendas) y con artículo (mensajes)
const OBJ_TXT = {
    acero:      { get corto() { return i18n.t('bola'); },      get art() { return i18n.t('la bola de acero'); } },
    baloncesto: { get corto() { return i18n.t('balón'); },     get art() { return i18n.t('el balón'); } },
    tenis:      { get corto() { return i18n.t('tenis'); },     get art() { return i18n.t('la pelota de tenis'); } },
    pingpong:   { get corto() { return i18n.t('ping-pong'); }, get art() { return i18n.t('la pelota de ping-pong'); } },
    papel:      { get corto() { return i18n.t('papel'); },     get art() { return i18n.t('la bola de papel'); } },
    pluma:      { get corto() { return i18n.t('pluma'); },     get art() { return i18n.t('la pluma'); } },
};
const R_OBJ = { acero: 8.5, baloncesto: 12, tenis: 9, pingpong: 7.5, papel: 9, pluma: 12 };
const LUGAR_COL = { tierra: '#3fa7e0', luna: '#c9ced4', marte: '#e0703c', jupiter: '#d9b27a' };
// Lo que se dice del aire en cada lugar (errores corregidos: Marte sí tiene una atmósfera tenue; Júpiter no tiene suelo)
// Versión corta para la fila de contexto (la larga va en el rótulo de la escena)
const AIRE_FRASE = {
    luna: 'sin aire en la Luna',
    marte: 'aire muy tenue: no se tiene en cuenta',
    jupiter: 'sin suelo: plataforma imaginada, sin aire',
};
const AIRE_LUGAR = {
    luna: 'sin aire en la Luna',
    marte: 'aire muy tenue: no lo tenemos en cuenta',
    jupiter: 'no tiene suelo: imaginamos una plataforma y quitamos el aire',
};

// Colores de cada tema para lo que rodea a la escena (texto del panel, curvas en el papel)
const TEMA_PROPIO = {
    pizarra:   { X: '#c99bff', Y: '#ffab5c', V: '#5ee89a', A: '#ff7d8a', cam: '#ffd84a', mut: '#b5d3ec', linea: '#2d6996', panelBg: '#15395a',
                 gX: '#7a3fd0', gY: '#d0690c', gV: '#178a55', g2: '#24323f', ejePapel: '#6f8aa1', cursor: '#00c8ff', tagNeutro: '#9fc4e0' },
    dia:       { X: '#7c3aed', Y: '#b45309', V: '#0f7a46', A: '#c2364a', cam: '#92400e', mut: '#3f5f7a', linea: '#a9c6de', panelBg: '#f7fbff',
                 gX: '#7a3fd0', gY: '#d0690c', gV: '#178a55', g2: '#24323f', ejePapel: '#6f8aa1', cursor: '#0369a1', tagNeutro: '#9fc4e0' },
    marca:     { X: '#7c3aed', Y: '#c2410c', V: '#047857', A: '#e11d48', cam: '#6d28d9', mut: '#475569', linea: '#cbd5e1', panelBg: '#ffffff',
                 gX: '#7c3aed', gY: '#c2410c', gV: '#047857', g2: '#1e293b', ejePapel: '#94a3b8', cursor: '#0369a1', tagNeutro: '#cbd5e1' },
    contraste: { X: '#d9a8ff', Y: '#ffaa00', V: '#00ff88', A: '#ff7777', cam: '#ffff00', mut: '#dddddd', linea: '#ffff00', panelBg: '#000000',
                 gX: '#d9a8ff', gY: '#ffaa00', gV: '#00ff88', g2: '#ffffff', ejePapel: '#ffffff', cursor: '#00ffff', tagNeutro: '#ffffff' },
};

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    if (S.trays.main) calcularVista();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    const hp = S.modo === 'calcula' ? 330 : 306;
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 540 },
        mandos: { x: 0, y: 540, w: 880, h: 140 }, panel: { x: 896, y: 0, w: 434, h: hp }, graf: { x: 896, y: hp + 16, w: 434, h: 680 - hp - 16 } };
}
function retMovil() {
    const HE = 336, calc = S.modo === 'calcula';
    const hM = calc ? 204 : S.modo === 'parab' ? 268 : 220, hP = calc ? 330 : 280, hG = 420;
    const y1 = HE + 16, y2 = y1 + hM + 16, y3 = y2 + hP + 16;
    return { W: 370, H: y3 + hG + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        mandos: { x: 0, y: y1, w: 370, h: hM }, panel: { x: 0, y: y2, w: 370, h: hP }, graf: { x: 0, y: y3, w: 370, h: hG } };
}
function colocarMandos() {
    if (!LAY) return;
    const m = LAY.movil, M = LAY.mandos, P = LAY.panel, G = LAY.graf;
    if (m) colocarSobreLienzo($('mandos'), { x: M.x + 14, y: M.y + 14, w: M.w - 28 }, CV_W, CV_H);
    else colocarSobreLienzo($('mandos'), { x: 24, y: M.y + 14, w: M.w - 48 }, CV_W, CV_H);
    colocarSobreLienzo($('instante'), m ? { x: G.x + 120, y: G.y + 12, w: G.w - 134 } : { x: G.x + 150, y: G.y + 12, w: G.w - 164 }, CV_W, CV_H);
    colocarSobreLienzo($('calcula-caja'), { x: P.x + 24, y: P.y + (m ? 176 : 182), w: P.w - 48 }, CV_W, CV_H);
    colocarZoom();
}
function esParab() { return S.modo === 'parab' || (S.modo === 'calcula' && ['diana', 'angulos'].includes(S.calc.tipo)); }

// ═════════ VISTA DEL MUNDO: escala (px por metro) y posiciones ═════════
function trayectoriasVisibles() {
    const t = S.trays;
    return [t.main, t.otro, t.soltada, t.vacio, ...(S.modo === 'parab' ? S.fantasmas.map(f => f.tr) : [])].filter(Boolean);
}
function calcularVista() {
    const m = LAY.movil, W = LAY.mundo.w, H = LAY.mundo.h;
    const yG = m ? H - 58 : 470, top = m ? 46 : 58;
    const parab = esParab(), calc = S.modo === 'calcula', c = S.calc;
    const main = S.trays.main;
    const h0 = main ? main.p.h : 0;
    const trs = trayectoriasVisibles().filter(t => t.valido);
    let hMax = Math.max(3, h0, ...trs.map(t => t.yMax));
    let xMax = 4;
    if (parab) xMax = Math.max(4, ...trs.map(t => t.xf));
    if (calc && c.r) {
        if (c.tipo === 'balcon') hMax = Math.max(hMax, c.r.H + 3);
        if (c.r.D) xMax = Math.max(xMax, c.r.D + 3);
    }
    const hT = hMax > h0 + 0.01 ? Math.ceil((hMax + 0.5) / 5) * 5 : h0;
    const X0 = parab ? (m ? 62 : 150) : calc && c.tipo === 'balcon' ? (m ? 110 : 300) : (m ? 168 : 360);
    let PX = (yG - top - 12) / Math.max(hT, 3);
    if (parab) PX = Math.min(PX, (W - (m ? 44 : 60) - X0) / xMax);
    PX = Math.min(PX, m ? 22 : 30);
    const hB = h0 > 0.05 ? Math.max(h0 * 0.5, h0 - 3.5 / PX) : 0;
    const anchoE = parab ? Math.min(150, Math.max(100, 10 * PX)) : Math.min(260, Math.max(120, 26 * PX));
    let xEdif = Math.max(m ? -4 : -10, X0 - 16 - (m ? Math.min(anchoE, X0 + 4 - 16) : anchoE));
    if (S.lugar === 'jupiter' && !calc) xEdif = X0 - 16 - Math.min(90, Math.max(50, 6 * PX));
    const lugar = calc ? 'tierra' : S.lugar;
    let personaX = null;
    if (lugar === 'tierra' && !m && !calc) personaX = parab ? (h0 > 0.5 ? 3.4 : -70 / PX) : 6.5;
    S.V = { W, H, yG, PX, X0, h0, hB, hT, xEdif, lugar, m, parab, calc,
        cintaH: parab, persona: personaX, arbol: lugar === 'tierra' && !parab && !calc && !m ? 810 : null,
        dx2: m ? 100 : 120, tx: m ? 300 : 600 };
}
const Xw = (x) => S.V.X0 + x * S.V.PX, Yw = (y) => S.V.yG - y * S.V.PX;

// ═════════ FONDO EN CACHÉ (lo que no se mueve) ═════════
let FONDO = { clave: '', cv: null };
function claveFondo() {
    const V = S.V, c = S.calc;
    return [V.lugar, V.W, V.H, V.yG, V.PX.toFixed(4), V.X0, V.hB.toFixed(3), V.hT, V.h0, V.xEdif.toFixed(1), V.cintaH, V.persona, V.arbol,
        V.calc ? c.tipo + JSON.stringify(c.r) : '', pixelDensity(), temaActual()].join('|');
}
function pintarFondo() {
    const V = S.V, { W, H, yG, PX, X0, m } = V;
    if (V.lugar === 'luna' || V.lugar === 'marte') {
        const pal = PIEDRA[V.lugar];
        if (V.lugar === 'luna') { cieloLuna(W, H); tierraEnCielo(V.tx, m ? 58 : 92, m ? 20 : 30); }
        else cieloMarte(W, H, yG);
        sueloPiedra(W, yG, H, pal);
        escarpe(-10, X0 - 16, yG, PX, V.hB, pal);
    } else if (V.lugar === 'jupiter') {
        cieloJupiter(W, H, yG);
        sueloJupiter(W, yG, H);
        torre(V.xEdif, X0 - 16, yG, PX, V.hB);
    } else {
        forma(R(0, 0, W, H, 0), { f: 'g:cielo', bb: [0, 0, W, H] });
        const k = W / 880;
        nubeCielo(470 * k, 120 * (m ? 0.6 : 1), 0.9 * (m ? 0.6 : 1)); nubeCielo(690 * k, 200 * (m ? 0.45 : 1), 0.6 * (m ? 0.6 : 1)); nubeCielo(250 * k, 70 * (m ? 0.8 : 1), 0.5 * (m ? 0.7 : 1));
        ciudad(-20, W + 20, yG, m ? 0.62 : 1);
        sueloCiudad(W, yG, H);
        if (V.arbol) arbol(V.arbol, yG, 62);
        if (!(V.calc && S.calc.tipo === 'balcon')) edificio(V.xEdif, X0 - 16, yG, PX, V.hB);
        if (V.calc && S.calc.tipo === 'balcon' && S.calc.r) {
            const xL = X0 + (m ? 70 : 110), xR = Math.min(W - 24, xL + (m ? 150 : 300));
            edificio(xL, xR, yG, PX, S.calc.r.H + 3);
            balcon(xL, Yw(S.calc.r.H), m ? 36 : 50);
        }
    }
    // cinta vertical en la esquina (o en un mástil), con su carcasa en el suelo
    const xc = X0 - 36;
    if (V.hT > V.h0 + 0.01) mastil(xc, V.h0 > 0.05 ? Yw(V.h0) - 4 : yG - 4, Yw(V.hT) - 10, V.h0 > 0.05);
    cintaV(xc, yG, PX, V.hT);
    carcasa(xc - 6, yG - 14, m ? 12 : 15);
    if (V.cintaH) { cintaH(X0, W - (m ? 30 : 36), yG + 6, PX); carcasa(W - (m ? 20 : 26), yG + 14, m ? 12 : 15); }
    if (V.persona != null) {
        persona(Xw(V.persona), yG, 1.7 * PX);
        T(Xw(V.persona) + 1.7 * PX * 0.24 + 8, yG - 1.7 * PX + 8, i18n.num(1.7, 1) + ' m', { fs: 14, w: 600, c: '#e8f2fa', sys: true });
    }
    if (V.calc && S.calc.r && S.calc.r.D) diana(Xw(S.calc.r.D), yG, PX);
}
function dibujarFondo() {
    const V = S.V, clave = claveFondo(), pd = pixelDensity();
    if (FONDO.clave !== clave) {
        const cv = FONDO.cv || document.createElement('canvas');
        cv.width = Math.ceil(V.W * pd); cv.height = Math.ceil(V.H * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        ctx.clearRect(0, 0, V.W, V.H);
        CTX_FUERA = ctx;
        try { pintarFondo(); } finally { CTX_FUERA = null; }
        FONDO = { clave, cv };
    }
    drawingContext.drawImage(FONDO.cv, 0, 0, V.W, V.H);
}

// ═════════ LO QUE SE MUEVE ═════════
function objetosEnEscena() {
    const calc = S.modo === 'calcula', m = LAY.movil, k = m ? 0.78 : 1;
    const tipo = calc ? 'tenis' : S.obj;
    const lista = [];
    if (S.trays.main) lista.push({ tr: S.trays.main, tipo, r: R_OBJ[tipo] * k, dx: 0, principal: true, nombre: OBJ_TXT[tipo].corto });
    if (S.trays.otro) lista.push({ tr: S.trays.otro, tipo: S.obj2, r: R_OBJ[S.obj2] * k, dx: S.V.dx2, nombre: OBJ_TXT[S.obj2].corto });
    return lista;
}
function posBola(o, e) {
    const V = S.V;
    return { x: Xw(e.x) + o.dx, y: Math.min(Yw(e.y), V.yG - o.r) };
}
function trazadoTray(tr, t1, dx = 0) {
    let d = '';
    for (const q of tr.pts) { if (q.t > t1) break; d += (d ? 'L' : 'M') + (Xw(q.x) + dx).toFixed(1) + ' ' + Yw(q.y).toFixed(1); }
    const e = tr.estadoEn(t1);
    return new Path2D(d + (d ? 'L' : 'M') + (Xw(e.x) + dx).toFixed(1) + ' ' + Yw(e.y).toFixed(1));
}
// Puntos de la estela de una trayectoria (instantes k·estela), calculados una sola vez
function puntosEstela(tr, est) {
    let c = tr._est;
    if (!c || c.est !== est) c = tr._est = { est, arr: [] };
    const n = Math.ceil((tr.tf + 1e-6) / est);
    for (let k = c.arr.length; k <= n; k++) c.arr.push(tr.estadoEn(k * est));
    return c.arr;
}
// Pelota de la estela: sprite pre-renderizado (tipo, radio, giro, densidad y color de tinta)
const SPRITES = new Map();
function pelotaEstela(tipo, x, y, r, op, rot) {
    const pd = pixelDensity(), clave = tipo + '|' + r.toFixed(2) + '|' + rot + '|' + pd + '|' + INK;
    let sp = SPRITES.get(clave);
    if (!sp) {
        if (SPRITES.size > 60) SPRITES.clear();
        const m = Math.ceil(tipo === 'pluma' ? r * 3.4 + 4 : r * 1.25 + 3), cv = document.createElement('canvas');
        cv.width = cv.height = Math.ceil(2 * m * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        CTX_FUERA = ctx;
        try { pelota(tipo, m, m, r, 1, rot); } finally { CTX_FUERA = null; }
        sp = { cv, m }; SPRITES.set(clave, sp);
    }
    const c = drawingContext, a0 = c.globalAlpha;
    c.globalAlpha = a0 * op;
    c.drawImage(sp.cv, x - sp.m, y - sp.m, 2 * sp.m, 2 * sp.m);
    c.globalAlpha = a0;
}
function dibujarMundo() {
    const V = S.V, m = V.m, W = V.W, H = V.H, yG = V.yG, xc = V.X0 - 36;
    const clip = m ? R(0, 0, W, H, 22) : `M0 24A24 24 0 0 1 24 0H${W - 24}A24 24 0 0 1 ${W} 24V${H}H0Z`;
    recortar(clip, () => {
        dibujarFondo();
        const t = S.t, oc = S.ocultar && S.estado === 'fin';
        // trayectorias conservadas de lanzamientos anteriores
        if (S.modo === 'parab') S.fantasmas.forEach(f => {
            forma(trazadoTray(f.tr, f.tr.tf), { s: '#ffffff', sw: 2.2, dash: [2, 6], lc: 'round', op: 0.7 });
            const ap = f.tr.estadoEn(f.tr.tCima != null ? f.tr.tCima : 0);
            chip(Math.min(W - 90, Xw(ap.x) + (m ? 40 : 78)), Yw(ap.y) - 2, f.etiqueta, '#dbe9f5', m ? 12.5 : 14);
        });
        // el mismo tiro sin aire, como referencia
        if (S.trays.vacio && V.parab) {
            forma(trazadoTray(S.trays.vacio, S.trays.vacio.tf), { s: '#ffffff', sw: 1.8, dash: [6, 6], op: 0.6 });
            const f = S.trays.vacio.estadoEn(S.trays.vacio.tf);
            chip(Math.min(W - 50, Xw(f.x)), yG - 18, i18n.t('sin aire'), '#dbe9f5', m ? 12.5 : 14);
        }
        // balcón y diana: línea de la altura pedida
        if (V.calc && S.calc.r && S.calc.tipo === 'balcon') {
            const yb = Yw(S.calc.r.H);
            forma(`M${xc + 16} ${yb}H${V.X0 + (m ? 70 : 110) - (m ? 36 : 50)}`, { s: CF.cam, sw: 1.8, dash: [6, 5] });
            chip(V.X0 + (m ? 70 : 110) + (m ? 34 : 56), yb - (m ? 34 : 40), `H = ${i18n.num(S.calc.r.H)} m`, CF.cam, m ? 13.5 : 15.5);
        }
        if (V.calc && S.calc.r && S.calc.r.D) chip(Xw(S.calc.r.D), yG - 52, `D = ${i18n.num(S.calc.r.D)} m`, '#ff8f8f', m ? 13.5 : 15.5);
        // la bola soltada a la vez (Parabólico): su estela y las parejas a la misma altura
        const sol = S.trays.soltada, objs = objetosEnEscena();
        if (sol && objs[0]) {
            const o = objs[0], tA = Math.min(t, sol.tf), rr = o.r;
            const pe = puntosEstela(sol, S.estela);
            for (let i = 0; i * S.estela < tA - 1e-6; i++) { const p = posBola(o, pe[i]); pelotaEstela(o.tipo, p.x, p.y, rr, 0.38, 0); }
            const n = Math.floor(Math.min(t, sol.tf, o.tr.tf) / S.estela + 1e-6);
            const pa = puntosEstela(o.tr, S.estela);
            let par = '';
            for (let i = 1; i <= n; i++) { const a = pa[i], b = pe[i]; par += `M${Xw(b.x)} ${Yw(b.y)}L${Xw(a.x)} ${Yw(a.y)}`; }
            if (par) forma(new Path2D(par), { s: CF.cam, sw: 1.4, dash: [2, 4], op: 0.9 });
            const e = sol.estadoEn(tA), p = posBola(o, e);
            pelota(o.tipo, p.x, p.y, rr);
        }
        // objetos: camino, estela, marcas en las cintas, la pelota y sus vectores
        objs.forEach((o, k) => {
            const tr = o.tr, tA = Math.min(t, tr.tf);
            if (V.parab && k === 0 && tr.valido) forma(trazadoTray(tr, tA), { s: '#ffffff', sw: 1.6, op: 0.45 });
            if (tr.valido) {
                const pe = puntosEstela(tr, S.estela), rot = o.tipo === 'pluma' ? 18 : 0;
                let rv = '', rh = '';
                for (let i = 0; i * S.estela < tA - 1e-6; i++) {
                    const e = pe[i], p = posBola(o, e);
                    pelotaEstela(o.tipo, p.x, p.y, o.r, S.lugar === 'luna' ? 0.5 : 0.38, rot);
                    if (k === 0) { rv += `M${xc + 3} ${Yw(e.y)}h22`; if (V.cintaH) rh += `M${Xw(e.x)} ${yG + 3}v21`; }
                }
                if (rv) { const pv = new Path2D(rv); forma(pv, { s: INK, sw: 4.6, lc: 'round' }); forma(pv, { s: CF.Y, sw: 2.4, lc: 'round' }); }
                if (rh) { const ph = new Path2D(rh); forma(ph, { s: INK, sw: 4.6, lc: 'round' }); forma(ph, { s: CF.X, sw: 2.4, lc: 'round' }); }
            }
            const e = tr.estadoEn(tA), p = posBola(o, e);
            if (k === 0) {
                const lab = oc ? 'y = ?' : 'y = ' + n1(Math.abs(e.y) < 0.05 ? 0 : e.y) + ' m';
                forma(`M${p.x} ${Yw(e.y)}H${xc + 15}`, { s: CF.Y, sw: 1.6, dash: [5, 4], op: 0.95 });
                marcaY(xc, Yw(e.y), lab, e.y < (m ? 3 : 1.5) * 9 / V.PX, m && V.parab, m ? 13.5 : 15);
                if (V.cintaH) {
                    forma(`M${p.x} ${p.y}V${yG + 6}`, { s: CF.X, sw: 1.6, dash: [5, 4] });
                    marcaX(p.x, yG + 21, oc ? 'x = ?' : 'x = ' + n1(e.x) + ' m', m ? 13.5 : 15);
                }
            }
            // punto más alto: anillo y «vᵧ = 0» (o «v = 0» en vertical)
            if (k === 0 && tr.valido && tr.tCima != null && t >= tr.tCima - 1e-6) {
                const c = tr.estadoEn(tr.tCima), cx = Xw(c.x) + o.dx, cy = Yw(c.y);
                forma(`M${cx - o.r - 12} ${cy}H${xc + 15}`, { s: CF.Y, sw: 1.4, dash: [2, 4] });
                anillo(cx, cy, o.r + 9);
                const vtxt = V.parab && Math.abs(c.vx) > 0.05 ? 'vᵧ = 0' : 'v = 0';
                const lab = m ? vtxt : i18n.t('altura máxima') + ' ' + (S.ocultar ? '?' : n1(c.y) + ' m') + ' · ' + vtxt;
                const lx = V.parab ? cx : cx + (m ? 56 : 120);
                chip(lx, V.parab ? cy + o.r + (m ? 24 : 30) : cy, lab, CF.cam, m ? 13.5 : 15);
            }
            // polvo al llegar (solo en la Tierra; sin aire no se levanta nube)
            if (tr.valido && t >= tr.tf - 1e-9 && V.lugar === 'tierra') {
                const dt = (millis() - S.tLlegada) / 1000;
                if (dt >= 0 && dt < 1.6) grupo({ op: 1 - dt / 1.6 }, () => polvo(p.x, yG));
            }
            pelota(o.tipo, p.x, p.y, o.r, 1, o.tipo === 'pluma' ? 18 : 0);
            // vectores
            if (S.vectores && k === 0 && tr.valido && tA < tr.tf - 1e-6) dibujarVectores(o, e, p);
            if (S.trays.otro) chip(p.x + (k ? (m ? 22 : 32) : (m ? -24 : -36)), yG + (m ? 30 : 42), o.nombre, '#dbe9f5', m ? 13 : 14.5);
        });
        rotuloEsc(m ? 12 : 16, m ? 12 : 14, textoRotulo(), m ? 13 : 15);
        const cs = m ? 0.66 : 1, oc2 = S.ocultar && S.estado === 'fin';
        cronometro(W - cs * 112 - (m ? 14 : 20), m ? 16 : 18, oc2 ? '? s' : fx(S.t, 2) + ' s', cs, S.estado === 'pausa' ? i18n.t('en pausa') : null);
        dibujarSello();
    });
}
function dibujarVectores(o, e, p) {
    const V = S.V, m = V.m, kv = m ? 0.6 : 1, KV = 2.6 * kv, KA = 4.2 * kv, bx = p.x, by = p.y;
    const vx = e.vx * KV, vy = -e.vy * KV, conAire = S.trays.main.aire;
    const ax = (conAire ? e.ax : 0) * KA, ay = -(conAire ? e.ay : -S.trays.main.g) * KA;
    const labA = conAire ? 'a' : 'a = g';
    if (V.parab) {
        if (S.comp && Math.abs(e.vx) > 0.1) { vector(bx, by, vx, 0, CF.X, 'vₓ', 0, -12, true); vector(bx, by, 0, vy, CF.Y, 'vᵧ', -18, -4, true); }
        vector(bx, by, vx, vy, CF.V, 'v', 16, 8);
        vector(bx, by, ax, ay, CF.A, labA, -30, 12);
    } else {
        vector(bx, by, 0, vy, CF.V, 'v', 0, vy > 0 ? 20 : -8);
        forma(`M${bx + o.r} ${by}H${bx + 26}`, { s: CF.A, sw: 1.4, dash: [2, 3] });
        vector(bx + 26, by, 0, ay, CF.A, labA, 30, -2);
    }
}
function textoRotulo() {
    const calc = S.modo === 'calcula', l = LUGARES[calc ? 'tierra' : S.lugar], m = LAY.movil;
    const g = calc ? G_RETO : l.g;
    const aire = calc ? i18n.t('sin aire') : S.lugar === 'tierra' ? i18n.t(S.aire ? 'con aire' : 'sin aire') : i18n.t(AIRE_LUGAR[S.lugar]);
    const varios = !!(S.trays.otro || S.trays.soltada);
    const pelota = calc || ['tenis', 'pingpong'].includes(S.obj);
    const escala = i18n.t(varios ? 'objetos más grandes que a escala' : pelota ? 'pelota más grande que a escala' : 'objeto más grande que a escala');
    const base = `${i18n.t(l.nombre)} · g = ${i18n.num(g, 1)} m/s²`;
    const o = { fs: m ? 13 : 15, sys: true }, max = m ? 250 : 700;
    if (m) {
        const corto = S.lugar === 'jupiter' && !calc ? i18n.t('sin suelo ni aire') : S.lugar === 'marte' && !calc ? i18n.t('aire tenue: no cuenta') : aire;
        const c = [`${base} · ${aire}`, `${base} · ${corto}`, `${base}`];
        return c.find(s => anchoT(s, o) <= max) || c[c.length - 1];
    }
    const est = i18n.t('estela: un punto cada {e} s', { e: i18n.num(S.estela, 1) });
    const c = [[base, aire, est, escala], [base, aire, est], [base, aire]].map(a => a.join(' · '));
    return c.find(s => anchoT(s, o) <= max) || c[c.length - 1];
}

// ═════════ MOMENTO CLAVE: SELLO AL LLEGAR ═════════
function datosSello() {
    const m = S.trays.main;
    if (!m || !m.valido || S.estado !== 'fin' || S.modo === 'calcula') return null;
    const q = (s) => S.ocultar ? '?' : s;
    const o = S.trays.otro, sol = S.trays.soltada;
    if (o && o.valido) {
        if (Math.abs(o.tf - m.tf) < 0.005) return { t: i18n.t('¡A LA VEZ!'), sub: i18n.t('{a} y {b}: {t}', { a: OBJ_TXT[S.obj].corto, b: OBJ_TXT[S.obj2].corto, t: q(fx(m.tf, 2) + ' s') }) };
        const [a, ta] = m.tf < o.tf ? [S.obj, m.tf] : [S.obj2, o.tf];
        return { t: i18n.t('¡AL SUELO!'), sub: i18n.t('llega antes: {o}, {t}', { o: OBJ_TXT[a].corto, t: q(fx(ta, 2) + ' s') }) };
    }
    if (sol && sol.valido && Math.abs(sol.tf - m.tf) < 0.005) return { t: i18n.t('¡A LA VEZ!'), sub: i18n.t('lanzada y soltada: {t}', { t: q(fx(m.tf, 2) + ' s') }) };
    if (S.modo === 'parab') return { t: i18n.t('¡AL SUELO!'), sub: `${q(fx(m.tf, 2) + ' s')} · ${i18n.t('alcance')} ${q(fx(m.xf, 1) + ' m')}` };
    return { t: i18n.t('¡AL SUELO!'), sub: `${i18n.t('tiempo de vuelo')} ${q(fx(m.tf, 2) + ' s')}` };
}
function dibujarSello() {
    const d = datosSello();
    if (!d) return;
    const dt = millis() - S.tLlegada;
    if (dt > 4600) return;
    const V = S.V, m = V.m, w = m ? 250 : 316;
    let x, y;
    if (m) { x = (V.W - w) / 2; y = V.parab ? 112 : 96; }
    else if (V.parab) { x = 250; y = 262; }
    else { x = Math.min(V.W - w - 40, V.X0 + (S.trays.otro ? V.dx2 : 0) + 80); y = 190; }
    grupo({ op: dt > 4200 ? (4600 - dt) / 400 : 1 }, () => selloEsc(x, y, d.t, d.sub, m, S.tLlegada));
}

// ═════════ PANEL DE ESTADO ═════════
// Nombre del movimiento y aviso si hay aire
function tipoMovimiento(p, aire) {
    let tipo;
    if (p.v0 === 0) tipo = 'caida';
    else if (p.ang === 90) tipo = 'arriba';
    else if (p.ang === -90) tipo = 'abajo';
    else if (p.ang === 0) tipo = 'horizontal';
    else tipo = p.ang > 0 ? 'oblicuo' : 'oblicuo-abajo';
    const nombres = {
        caida: aire ? i18n.t('Caída con aire') : i18n.t('Caída libre'),
        arriba: i18n.t('Tiro vertical hacia arriba'),
        abajo: i18n.t('Tiro vertical hacia abajo'),
        horizontal: i18n.t('Tiro horizontal'),
        oblicuo: i18n.t('Tiro oblicuo'),
        'oblicuo-abajo': i18n.t('Tiro oblicuo hacia abajo'),
    };
    let aviso = '';
    if (aire) {
        const recto = tipo === 'caida' || tipo === 'arriba' || tipo === 'abajo';
        aviso = tipo === 'caida' ? i18n.t('con aire ya no es caída libre')
              : recto ? i18n.t('con aire ya no es un MRUA')
                      : i18n.t('con aire la trayectoria ya no es una parábola');
    }
    return [nombres[tipo], aviso];
}
const nombreTipo = (p, aire) => {
    const t = tipoMovimiento(p, aire)[0];
    return t.charAt(0).toLowerCase() + t.slice(1);
};
function estadoPanel() {
    const COLN = THEME.tagNeutro, Y = CF.Y, CAM = CF.cam;
    const main = S.trays.main, calc = S.modo === 'calcula';
    if (calc) {
        const c = S.calc, def = RETOS[c.tipo];
        const nivel = { balcon: 'tiro vertical · 4.º ESO', tarda: 'caída libre · 4.º ESO', diana: 'tiro horizontal · Bachillerato', angulos: 'tiro oblicuo · Bachillerato' }[c.tipo];
        let tag = i18n.t('CALCULA'), col = '#9ec9ff';
        if (S.estado === 'vuelo' || S.estado === 'pausa') { tag = i18n.t('COMPROBANDO'); col = Y; }
        else if (c.ok === true) { tag = i18n.t('¡ACIERTO!'); col = CF.V; }
        else if (c.ok === false) { tag = i18n.t('OTRA VEZ'); col = CF.A; }
        return { tag, col, tag2: i18n.t(nivel), msg: def.enunciado(c.r), dato: null };
    }
    if (!main) return { tag: '', col: COLN, tag2: '', msg: '', dato: null };
    const g = fx(main.g, 1), est = fx(S.estela, 1), aire = main.aire, parab = S.modo === 'parab';
    const tag2 = `${nombreTipo(main.p, aire)} · ${i18n.t(aire ? 'con aire' : 'sin aire')}`;
    const dato = S.trays.otro ? 'comparar' : parab ? 'parab' : 'vertical';
    const r = (tag, col, msg) => ({ tag, col, tag2, msg, dato });
    if (!main.valido) return r(i18n.t('SIN MOVIMIENTO'), COLN, i18n.t('Desde el suelo y sin velocidad no hay movimiento. Sube la altura inicial o lánzalo hacia arriba.'));
    const p = main.p, tipo = tipoMov(p), pluma = (S.obj === 'pluma' || (S.trays.otro && S.obj2 === 'pluma')) && aire;
    const notaPluma = pluma ? ' ' + i18n.t('En la realidad, además se balancea; aquí solo tenemos en cuenta cómo la frena el aire.') : '';
    if (S.estado === 'listo') {
        const msg = tipo === 'caida' ? i18n.t('Pulsa «Lanzar» (o la barra espaciadora) para soltarla desde {h} m. La estela marcará dónde está cada {e} s.', { h: i18n.num(p.h), e: est })
            : parab ? i18n.t('Pulsa «Lanzar» para lanzarla a {v} m/s con un ángulo de {a}°. La estela marcará dónde está cada {e} s.', { v: i18n.num(p.v0, p.v0 % 1 ? 1 : 0), a: i18n.num(p.ang), e: est })
            : i18n.t(tipo === 'arriba' ? 'Pulsa «Lanzar» para lanzarla hacia arriba a {v} m/s. La estela marcará dónde está cada {e} s.' : 'Pulsa «Lanzar» para lanzarla hacia abajo a {v} m/s. La estela marcará dónde está cada {e} s.', { v: i18n.num(p.v0, p.v0 % 1 ? 1 : 0), e: est });
        return r(i18n.t('LISTO'), COLN, msg);
    }
    const e = main.estadoEn(Math.min(S.t, main.tf));
    const o = S.trays.otro, fin = S.estado === 'fin';
    // comparar dos objetos (Vertical)
    if (o && o.valido) {
        const A = OBJ_TXT[S.obj].art, B = OBJ_TXT[S.obj2].art;
        const igual = Math.abs(o.tf - main.tf) < 0.005;
        if (fin) {
            if (igual) {
                const [pes, lig] = OBJETOS[S.obj].masa >= OBJETOS[S.obj2].masa ? [S.obj, S.obj2] : [S.obj2, S.obj];
                const ratio = OBJETOS[pes].masa / OBJETOS[lig].masa;
                let msg = i18n.t('Sin aire, {a} y {b} caen igual.', { a: A, b: B });
                if (ratio >= 1.5) msg = i18n.t('Sin aire, {a} y {b} caen igual, aunque {p} pesa {n} veces más.', { a: A, b: B, p: OBJ_TXT[pes].art, n: numRedondo(ratio) });
                if (S.lugar === 'luna') msg += ' ' + i18n.t('En la Luna no hay aire que frene a ninguno.');
                return r(i18n.t('¡A LA VEZ!'), CAM, msg);
            }
            const rap = main.tf < o.tf ? A : B;
            return r(i18n.t('¡AL SUELO!'), CAM, i18n.t('Con aire, {a} llega antes. El aire frena a los dos, pero a un objeto ligero y grande le afecta más: el rozamiento es grande comparado con su peso. Sin aire llegarían a la vez.', { a: rap }) + notaPluma);
        }
        if (igual) return r(i18n.t('CAEN'), Y, i18n.t('Los dos caen a la par: sin aire, la masa no influye. Mira las estelas: siempre a la misma altura.'));
        const lento = main.vl < o.vl ? A : B;
        return r(i18n.t('CAEN'), Y, i18n.t('El aire frena más a {a}: se va quedando atrás. En un objeto ligero y grande, el rozamiento con el aire es grande comparado con su peso.', { a: lento }) + notaPluma);
    }
    const cerca = main.tCima != null && Math.abs(S.t - main.tCima) < 0.12;
    if (fin) {
        if (S.ocultar) return r(i18n.t('¡AL SUELO!'), CAM, i18n.t('Ha llegado al suelo. Calcula el tiempo de vuelo y lo demás, y quita «Ocultar resultados» en ⚙ para comprobarlo.'));
        const sol = S.trays.soltada;
        if (sol && sol.valido && Math.abs(sol.tf - main.tf) < 0.005) return r(i18n.t('¡A LA VEZ!'), CAM, i18n.t('La lanzada y la soltada llegan a la vez: el movimiento vertical no depende del horizontal. Las líneas punteadas unen puntos a la misma altura.'));
        if (aire) {
            const v = S.trays.vacio;
            if (parab) return r(i18n.t('¡AL SUELO!'), CAM, i18n.t('Con aire llega a {x} m en {t} s; sin aire habría llegado a {xv} m. El aire la frena en horizontal y en vertical.', { x: fx(main.xf, 1), t: fx(main.tf, 2), xv: fx(v.xf, 1) }));
            return r(i18n.t('¡AL SUELO!'), CAM, i18n.t('Con aire tarda {t} s y llega a {v} m/s; sin aire tardaría {tv} s y llegaría a {vv} m/s.', { t: fx(main.tf, 2), v: fx(Math.hypot(main.vfx, main.vfy), 1), tv: fx(v.tf, 2), vv: fx(Math.hypot(v.vfx, v.vfy), 1) }) + notaPluma);
        }
        if (parab) return r(i18n.t('¡AL SUELO!'), CAM, i18n.t('En horizontal avanza lo mismo cada {e} s (MRU); en vertical, cada vez más (MRUA). Las dos cosas a la vez dibujan una parábola.', { e: est }));
        return r(i18n.t('¡AL SUELO!'), CAM, i18n.t('Ha llegado al suelo en {t} s, con una rapidez de {v} m/s. La pendiente de la gráfica v–t es siempre la misma: −{g} m/s².', { t: fx(main.tf, 2), v: fx(Math.abs(main.vfy), 1), g }));
    }
    if (cerca) {
        if (parab && Math.abs(e.vx) > 0.05) return r(i18n.t('PUNTO MÁS ALTO'), CAM, i18n.t('La velocidad no es cero: vale vₓ = {vx} m/s, en horizontal. Solo vᵧ = 0. La aceleración sigue siendo g hacia abajo.', { vx: fx(e.vx, 1) }));
        return r(i18n.t('PUNTO MÁS ALTO'), CAM, aire ? i18n.t('Arriba, v = 0 solo un instante. Ahí el aire no la frena (va parada) y la aceleración es justo g hacia abajo.')
            : i18n.t('Arriba, v = 0 solo durante un instante, pero a = g: la aceleración sigue siendo {g} m/s² hacia abajo, y por eso vuelve a bajar.', { g }));
    }
    const sube = e.vy > 0.05;
    if (aire) {
        if (parab) return r(i18n.t(sube ? 'SUBE' : 'BAJA'), Y, i18n.t('Con aire, la trayectoria ya no es una parábola: el aire la frena en horizontal y en vertical. La línea discontinua es el mismo tiro sin aire.'));
        return r(i18n.t(sube ? 'SUBE' : 'CAE'), Y, i18n.t(sube ? 'El aire y la gravedad la frenan a la vez: mientras sube, la aceleración (hacia abajo) es mayor que g.' : 'El aire la frena: cuanto más deprisa va, más la frena. La aceleración ya no es g; se acerca a cero y la velocidad, a un límite.') + notaPluma);
    }
    if (parab) {
        const sol = S.trays.soltada;
        if (sol && sol.valido) return r(i18n.t(sube ? 'SUBE' : 'BAJA'), Y, i18n.t('La lanzada y la soltada bajan a la par: en cada instante están a la misma altura (líneas punteadas). El movimiento vertical no depende del horizontal.'));
        if (sube) return r(i18n.t('SUBE'), Y, i18n.t('En horizontal avanza lo mismo cada {e} s (MRU); en vertical sube cada vez más despacio (MRUA).', { e: est }));
        if (main.tCima != null) return r(i18n.t('BAJA'), Y, i18n.t('Ya ha pasado el punto más alto. En horizontal sigue a {vx} m/s; en vertical baja cada vez más deprisa.', { vx: fx(e.vx, 1) }));
        if (Math.abs(p.ang) < 0.5) return r(i18n.t('BAJA'), Y, i18n.t('Sale en horizontal: avanza a {vx} m/s sin cambiar (MRU) y, a la vez, cae como si la soltaras (MRUA).', { vx: fx(e.vx, 1) }));
        return r(i18n.t('BAJA'), Y, i18n.t('En horizontal avanza a {vx} m/s sin cambiar (MRU); en vertical baja cada vez más deprisa (MRUA).', { vx: fx(e.vx, 1) }));
    }
    if (sube) return r(i18n.t('SUBE'), Y, i18n.t('Sube cada vez más despacio: su rapidez disminuye {g} m/s en cada segundo. La aceleración es g hacia abajo también mientras sube.', { g }));
    return r(i18n.t('CAE'), Y, i18n.t('Cae cada vez más deprisa: su rapidez aumenta {g} m/s en cada segundo. Mira la estela: los puntos se separan cada vez más.', { g }));
}
function numRedondo(x) {
    const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1));
    const n = Math.round(x / p) * p;
    return i18n.num(n, 0).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1 ');
}
function tipoMov(p) {
    if (p.v0 === 0) return 'caida';
    if (p.ang === 90) return 'arriba';
    if (p.ang === -90) return 'abajo';
    return 'parab';
}
function dibujarPanel() {
    const Pn = LAY.panel, m = LAY.movil, x = Pn.x, y = Pn.y, w = Pn.w, px = x + 24, iw = w - 48;
    card(x, y, w, Pn.h, m ? 22 : 24, THEME.panelBg);
    const st = estadoPanel();
    if (st.tag !== S.tag) { S.tag = st.tag; S.tagT0 = millis(); }
    if (st.tag) anunciar({ tag: st.tag, txt: st.msg });
    const fsT = m ? 16 : 17;
    const tw = anchoT(st.tag, { fs: fsT, w: 700 }) + (m ? 30 : 34), th = m ? 32 : 34;
    grupo({ x: px + tw / 2, y: y + (m ? 32 : 36), s: salto(S.tagT0) }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -th / 2 + 3, tw, th, th / 2), { f: INK });
        forma(R(-tw / 2, -th / 2, tw, th, th / 2), { f: st.col, s: INK, sw: 2.5 });
        TL(0, fsT * 0.36, st.tag, { fs: fsT, w: 700, a: 'middle', c: INK, ls: 0.6 });
    });
    const t2 = st.tag2;
    if (t2) T(px + tw + (m ? 12 : 14), y + (m ? 38 : 42), t2, { fs: caber(t2, iw - tw - 14, { fs: m ? 14.5 : 15.5, w: 600, sys: true }), w: 600, c: THEME.mut, sys: true });
    // mensaje didáctico (hasta 4 líneas)
    const calc = S.modo === 'calcula';
    let fs = m ? 17.5 : calc ? 18.5 : 19, lin;
    do { lin = partir(st.msg, iw, { fs, w: 500 }); if (lin.length > 4) fs -= 0.5; } while (lin.length > 4 && fs > 12);
    const my = m ? 82 : 90, lead = fs * 1.36;
    lin.forEach((t, i) => T(px, y + my + i * lead, t, { fs, w: 500 }));
    if (calc) { forma(`M${px} ${y + (m ? 166 : 172)}H${x + w - 24}`, { s: THEME.linea, sw: 1.4 }); return; }
    const ly = y + (m ? 160 : 190);
    forma(`M${px} ${ly}H${x + w - 24}`, { s: THEME.linea, sw: 1.4 });
    datosPanel(st.dato, px, ly, iw, m);
}
function datosPanel(tipo, px, ly, w, m) {
    const main = S.trays.main;
    if (!main) return;
    const fin = S.estado === 'fin', oc = S.ocultar && fin;
    const e = main.valido ? main.estadoEn(Math.min(S.t, main.tf)) : main.estadoEn(0);
    const q = (s) => oc ? '?' : s, z = (v) => Math.abs(v) < 0.005 ? 0 : v;
    if (tipo === 'comparar') {
        const filas = [[S.obj, main], [S.obj2, S.trays.otro]];
        filas.forEach(([k, tr], i) => {
            const yy = ly + (m ? 30 : 32) + i * (m ? 30 : 34);
            T(px, yy, i18n.t(OBJETOS[k].nombre), { fs: m ? 16 : 17.5, w: 600 });
            T(px + (m ? 172 : 190), yy, textoMasa(OBJETOS[k].masa), { fs: m ? 15 : 16, c: THEME.mut, sys: true });
            const llega = S.t >= tr.tf - 1e-9 && S.estado !== 'listo';
            const txt = llega ? i18n.t('llega en {t}', { t: q(fx(tr.tf, 2) + ' s') }) : S.estado === 'listo' ? '—' : i18n.t('cayendo…');
            T(px + w, yy, txt, { fs: m ? 16 : 17.5, w: 700, a: 'end', c: llega ? THEME.cam : THEME.mut });
        });
        return;
    }
    let items, cols;
    if (tipo === 'parab') {
        items = [['t', fx(S.t, 2) + ' s', THEME.text], ['x', q(n1(z(e.x)) + ' m'), THEME.X], ['y', q(n1(z(e.y)) + ' m'), THEME.Y],
                 ['vₓ', q(n1(z(e.vx)) + ' m/s'), THEME.X], ['vᵧ', q(n1(z(e.vy)) + ' m/s'), THEME.Y], ['|v|', q(fx(Math.hypot(e.vx, e.vy), 1) + ' m/s'), THEME.V]];
        cols = 3;
    } else {
        const a = main.aire ? e.ay : -main.g;
        items = [['t', fx(S.t, 2) + ' s', THEME.text], ['y', q(n1(z(e.y)) + ' m'), THEME.Y], ['v', q(n1(z(main.valido ? e.vy : 0)) + ' m/s'), THEME.V], ['a', n1(a, 1) + ' m/s²', THEME.A]];
        cols = 4;
    }
    const cw = w / cols;
    items.forEach(([sym, val, col], i) => {
        const cx = px + cw * (i % cols), yy = ly + (m ? 28 : 30) + Math.floor(i / cols) * (m ? 48 : 50);
        T(cx, yy, sym, { fs: m ? 17 : 18, w: 700, c: col });
        T(cx, yy + 23, val, { fs: caber(val, cw - 6, { fs: m ? 17.5 : 19, w: 700 }), w: 700 });
    });
}

// ═════════ GRÁFICAS (siempre visibles, en papel) ═════════
const pasoT = (tm) => [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100].find(d => tm / d <= 7) || 100;
function rango(lo, hi, n = 4) {
    if (hi - lo < 1e-6) hi = lo + 1;
    const bruto = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(bruto)));
    const paso = [1, 2, 2.5, 5, 10].map(k => k * p).find(s => s >= bruto - 1e-9);
    return { y0: Math.floor(lo / paso + 1e-9) * paso, y1: Math.ceil(hi / paso - 1e-9) * paso, dy: paso };
}
function papel(x, y, w, h, titulo, grande, reserva) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
    const fs = grande ? 19 : 15.5;
    T(x + (grande ? 22 : 16), y + (grande ? 30 : 23), titulo, { fs: caber(titulo, w - (reserva != null ? reserva : grande ? (w < 500 ? 175 : 260) : 190), { fs, w: 700 }), w: 700, c: THEME.paperInk });
}
// La parte que no se mueve de cada gráfica (papel, cuadrícula, números, títulos y leyenda) se pinta
// una vez en un lienzo auxiliar y se copia en cada fotograma mientras no cambie nada.
const CAPAS_GRAF = new Map();
function capaGrafica(x, y, w, h, o, G, hueco, pinta) {
    const pd = pixelDensity(), M = 8;
    const clave = [w, h, G, hueco, o.tit, o.ud, o.t1, o.dt, o.y0, o.y1, o.dy, o.leyenda ? o.series.map(se => se.lab + se.c + (se.disc ? 'd' : '')).join(',') : '', temaActual(), pd, ESC_MOVIL, typeof factorLetra === 'function' ? factorLetra().toFixed(2) : 1].join('|');
    let c = CAPAS_GRAF.get(x + '|' + y);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil((w + 2 * M) * pd); cv.height = Math.ceil((h + 2 * M) * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, (M - x) * pd, (M - y) * pd);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv };
        CAPAS_GRAF.set(x + '|' + y, c);
        if (CAPAS_GRAF.size > 12) CAPAS_GRAF.delete(CAPAS_GRAF.keys().next().value);
    }
    drawingContext.drawImage(c.cv, x - M, y - M, w + 2 * M, h + 2 * M);
}
// o = { tit, ud, t1, dt, y0, y1, dy, series: [{tr, fn, c, lab, w, disc}], leyenda }
function grafica(x, y, w, h, o, tNow, gr = {}) {
    const G = !!gr.grande, hueco = gr.hueco || 0;
    // Con la letra agrandada (escena encogida, ver LETRA_REAL) el papel deja más sitio arriba para título y unidades
    const fl = typeof factorLetra === 'function' ? factorLetra() : 1;
    const L = x + (G ? 64 : 50), Rr = x + w - (G ? 24 : 16), Tp = y + (G ? 60 : 53) + Math.round((fl - 1) * 40), B = y + h - (G ? 34 : 26);
    const X = (t) => L + t / o.t1 * (Rr - L), Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    const fsL = G ? 16 : 14.5;
    capaGrafica(x, y, w, h, o, G, hueco, () => {
        const anchoLeyenda = o.leyenda ? o.series.reduce((a, se) => a + anchoT(se.lab, { fs: fsL, w: 700, sys: true }) + 30, 0) : 0;
        papel(x, y, w, h, o.tit, G, anchoLeyenda + hueco + (G ? 48 : 36));
        if (G) {   // ampliada: cuadrícula más fina, a medio paso
            let fina = '';
            for (let t = o.dt / 2; t <= o.t1 + 1e-9; t += o.dt) fina += `M${X(t)} ${Tp}V${B}`;
            for (let v = o.y0 + o.dy / 2; v <= o.y1 + 1e-9; v += o.dy) fina += `M${L} ${Y(v)}H${Rr}`;
            forma(fina, { s: THEME.paperGrid, sw: 1, op: 0.55 });
        }
        let rej = '';
        for (let t = 0; t <= o.t1 + 1e-9; t += o.dt) rej += `M${X(t)} ${Tp}V${B}`;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.abs(v) > 1e-9) rej += `M${L} ${Y(v)}H${Rr}`;
        forma(rej, { s: THEME.paperGrid, sw: 1 });
        if (o.y0 < -1e-9 || Math.abs(o.y0) < 1e-9) forma(`M${L} ${Y(0)}H${Rr}`, { s: THEME.ejePapel, sw: 1.8 });
        const dec = o.dt < 1 ? (o.dt < 0.5 ? 2 : 1) : 0, decY = o.dy < 1 ? (o.dy < 0.5 ? 2 : 1) : 0;
        const fsE = G ? 15 : 13;
        for (let t = 0; t <= o.t1 + 1e-9; t += o.dt) if (t < o.t1 - 1e-9) T(X(t), B + (G ? 21 : 17), i18n.num(+t.toFixed(2), Math.abs(t - Math.round(t)) < 1e-9 ? 0 : dec), { fs: fsE, a: 'middle', c: THEME.paperInk, sys: true });
        const saltoY = (B - Tp) / Math.round((o.y1 - o.y0) / o.dy) < (G ? 26 : 22) ? 2 : 1;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.round(v / o.dy) % saltoY === 0) T(L - 7, Y(v) + (G ? 5 : 4), n1(+v.toFixed(3), Math.abs(v - Math.round(v)) < 1e-9 ? 0 : decY), { fs: G ? 15 : 13, a: 'end', c: THEME.paperInk, sys: true });
        T(Rr + 4, B + (G ? 21 : 17), 't (s)', { fs: fsE, w: 700, a: 'end', c: THEME.paperInk, sys: true });
        T(L + 4, Tp - (G ? 9 : 5), o.ud, { fs: fsE, w: 600, c: THEME.paperInk, sys: true });
        if (o.leyenda) {
            const yl = y + (G ? 24 : 18);
            let lx = Rr - hueco;
            o.series.slice().reverse().forEach(se => {
                const ww = anchoT(se.lab, { fs: fsL, w: 700, sys: true }) + 30; lx -= ww;
                forma(`M${lx} ${yl}h18`, { s: se.c, sw: se.disc ? 2.4 : 4, dash: se.disc ? [5, 4] : null });
                T(lx + 22, yl + fsL * 0.35, se.lab, { fs: fsL, w: 700, c: se.c, sys: true });
            });
        }
    });
    recortar(R(L - 6, Tp - 8, Rr - L + 12, B - Tp + 16, 0), () => {
        o.series.forEach(se => {
            const tr = se.tr; if (!tr || !tr.valido) return;
            const t1 = Math.min(tNow, tr.tf);
            let d = '';
            for (const q of tr.pts) { if (q.t > t1) break; d += (d ? 'L' : 'M') + X(q.t).toFixed(1) + ' ' + Y(se.fn(q)).toFixed(1); }
            const e = tr.estadoEn(t1);
            d += (d ? 'L' : 'M') + X(t1).toFixed(1) + ' ' + Y(se.fn(e)).toFixed(1);
            const p = new Path2D(d);
            if (!se.disc) forma(p, { s: INK, sw: 6, lj: 'round', op: 0.3 });
            forma(p, { s: se.c, sw: se.w || 3.6, lj: 'round', lc: 'round', dash: se.disc ? [7, 6] : null });
            forma(E(X(t1), Y(se.fn(e)), G ? 7 : 5.5, G ? 7 : 5.5), { f: se.c, s: INK, sw: 2 });
            if (!o.leyenda && !G) T(X(t1) + 9, Y(se.fn(e)) + 4, se.lab, { fs: 14, w: 700, c: se.c });
        });
    });
    // línea del instante (se arrastra): en el color de lo que se toca
    const xc = X(Math.min(tNow, o.t1));
    forma(`M${xc} ${Tp - 4}V${B}`, { s: THEME.cursor, sw: 2.6 });
    grupo({ x: 1.6 }, () => forma(`M${xc} ${Tp - 4}V${B}`, { s: INK, sw: 1, op: 0.4 }));
    if (G && !S.ocultar) lecturaGrafica(o, tNow, { L, Rr, Tp, B, X, Y, xc });
    S.graf.push({ L, Rr, Tp: Tp - 10, B: B + 6, t1: o.t1 });
}
// Gráfica ampliada: el valor exacto junto a cada punto y el instante sobre la línea
function lecturaGrafica(o, tNow, g) {
    const fs = 15.5;
    const tTxt = 't = ' + fx(Math.min(tNow, o.t1), 2) + ' s';
    const wt = anchoT(tTxt, { fs, w: 600 }) + 18;
    etiquetaPapel(Math.max(g.L + wt / 2, Math.min(g.Rr - wt / 2, g.xc)), g.Tp + 14, tTxt, THEME.cursor, fs);
    const marcas = [];
    o.series.forEach(se => {
        const tr = se.tr; if (!tr || !tr.valido) return;
        const t1 = Math.min(tNow, tr.tf), e = tr.estadoEn(t1), v = se.fn(e);
        const txt = (se.lab.length <= 2 ? se.lab + ' = ' : se.lab + ': ') + n1(Math.abs(v) < 0.05 ? 0 : v) + ' ' + o.u;
        const w = anchoT(txt, { fs, w: 600 }) + 18;
        const px = g.X(t1), py = g.Y(v);
        const der = px + 14 + w <= g.Rr;
        marcas.push({ txt, w, x: der ? px + 14 + w / 2 : px - 14 - w / 2, y: py, c: se.c });
    });
    marcas.sort((a, b) => a.y - b.y);   // que no se monten
    for (let i = 1; i < marcas.length; i++) if (marcas[i].y - marcas[i - 1].y < fs + 14) marcas[i].y = marcas[i - 1].y + fs + 14;
    marcas.forEach(m => { m.y = Math.max(g.Tp + 40, Math.min(g.B - 12, m.y)); etiquetaPapel(m.x, m.y, m.txt, m.c, fs); });
}
// Etiqueta sobre el papel de la gráfica: fondo del papel, borde y texto del color de la serie
function etiquetaPapel(x, y, lab, col, fs) {
    const w = anchoT(lab, { fs, w: 700, sys: true }) + 18, h = fs + 10;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: THEME.paper, s: col, sw: 2 });
    T(x, y + fs * 0.36, lab, { fs, w: 700, a: 'middle', c: col, sys: true });
}
function seriesGraficas() {
    const main = S.trays.main, otro = S.trays.otro, parab = esParab();
    const vy = (q) => q.vy;
    if (parab) return {
        g1: { tit: i18n.t('Posición frente al tiempo'), ud: 'x, y (m)', leyenda: true, series: [{ tr: main, fn: q => q.x, c: THEME.gX, lab: 'x' }, { tr: main, fn: q => q.y, c: THEME.gY, lab: 'y' }] },
        g2: { tit: i18n.t('Velocidad frente al tiempo'), ud: 'vₓ, vᵧ (m/s)', leyenda: true, series: [{ tr: main, fn: q => q.vx, c: THEME.gX, lab: 'vₓ' }, { tr: main, fn: vy, c: THEME.gY, lab: 'vᵧ' }] },
    };
    if (otro) {
        const a = OBJ_TXT[S.obj].corto, b = OBJ_TXT[S.obj2].corto;
        return {
            g1: { tit: i18n.t('Altura frente al tiempo'), ud: 'y (m)', leyenda: true, series: [{ tr: main, fn: q => q.y, c: THEME.gY, lab: a, w: 5 }, { tr: otro, fn: q => q.y, c: THEME.g2, lab: b, w: 2.4, disc: true }] },
            g2: { tit: i18n.t('Velocidad frente al tiempo'), ud: 'v (m/s)', leyenda: true, series: [{ tr: main, fn: vy, c: THEME.gV, lab: a, w: 5 }, { tr: otro, fn: vy, c: THEME.g2, lab: b, w: 2.4, disc: true }] },
        };
    }
    return {
        g1: { tit: i18n.t('Altura frente al tiempo'), ud: 'y (m)', series: [{ tr: main, fn: q => q.y, c: THEME.gY, lab: 'y' }] },
        g2: { tit: i18n.t('Velocidad frente al tiempo'), ud: 'v (m/s)', series: [{ tr: main, fn: vy, c: THEME.gV, lab: 'v' }] },
    };
}
function ejesGraficas(g) {
    g.g1.u = 'm'; g.g2.u = 'm/s';
    const trs = [S.trays.main, S.trays.otro].filter(t => t && t.valido);
    let tMax = Math.max(1, ...trs.map(t => t.tf));
    if (S.ocultar) tMax *= 1.3;
    const dt = pasoT(tMax), t1 = Math.ceil(tMax / dt - 1e-9) * dt;
    const rg = (ser, cero) => {
        let lo = cero ? 0 : Infinity, hi = cero ? 0 : -Infinity;
        ser.forEach(se => { if (se.tr && se.tr.valido) se.tr.pts.forEach(q => { const v = se.fn(q); lo = Math.min(lo, v); hi = Math.max(hi, v); }); });
        if (!isFinite(lo)) { lo = 0; hi = 1; }
        lo = Math.min(lo, 0);
        if (S.ocultar) { const pad = (hi - lo) * 0.15; hi += pad; if (lo < 0) lo -= pad; }
        return rango(lo, hi);
    };
    Object.assign(g.g1, { t1, dt }, rg(g.g1.series, true));
    Object.assign(g.g2, { t1, dt }, rg(g.g2.series, true));
}
function dibujarGraficas() {
    const G = LAY.graf, m = LAY.movil;
    card(G.x, G.y, G.w, G.h, m ? 22 : 24);
    T(G.x + (m ? 18 : 22), G.y + (m ? 32 : 34), i18n.t('Gráficas'), { fs: m ? 17 : 18, w: 700 });
    S.graf = [];
    if (!S.trays.main) return;
    const g = seriesGraficas();
    ejesGraficas(g);
    const px = G.x + (m ? 12 : 22), gw = G.w - (m ? 24 : 44), y0 = G.y + 60;
    const gh = (G.h - 74) / 2 - 6;
    if (S.modo === 'calcula' && S.calc.x === null) {   // sin respuesta no hay lanzamiento que dibujar
        [g.g1, g.g2].forEach((o, i) => {
            const yy = y0 + i * (gh + 12);
            papel(px, yy, gw, gh, o.tit, false, 40);
            T(px + gw / 2, yy + gh / 2 + 14, i18n.t('Aparecerá al comprobar tu respuesta.'), { fs: 15.5, a: 'middle', c: THEME.paperInk, sys: true });
        });
        return;
    }
    const tNow = S.trays.main.valido ? S.t : 0, hueco = 34;
    if (m && S.zoom) {   // móvil: la ampliada ocupa el sitio de las dos
        grafica(px, y0, gw, gh * 2 + 12, g[S.zoom], tNow, { grande: true, hueco });
        return;
    }
    grafica(px, y0, gw, gh, g.g1, tNow, { hueco });
    grafica(px, y0 + gh + 12, gw, gh, g.g2, tNow, { hueco });
    if (S.zoom) {        // escritorio: la ampliada, sobre el mundo de la escena (los mandos siguen a mano)
        const Z = zonaZoom(), Wm = LAY.mundo.w, Hm = LAY.mundo.h;
        forma(`M0 ${Hm}V24Q0 0 24 0H${Wm - 24}Q${Wm} 0 ${Wm} 24V${Hm}Z`, { f: THEME.panelBg });
        grafica(Z.x, Z.y, Z.w, Z.h, g[S.zoom], tNow, { grande: true, hueco: 44 });
    }
}
// Dónde va la gráfica ampliada y dónde los botones ⤢
function zonaZoom() {
    const G = LAY.graf, m = LAY.movil;
    if (m) { const px = G.x + 12, gw = G.w - 24, y0 = G.y + 60, gh = (G.h - 74) / 2 - 6; return { x: px, y: y0, w: gw, h: gh * 2 + 12 }; }
    return { x: 18, y: 18, w: LAY.mundo.w - 36, h: LAY.mundo.h - 36 };
}
function huecosGraficas() {
    const G = LAY.graf, m = LAY.movil;
    const px = G.x + (m ? 12 : 22), gw = G.w - (m ? 24 : 44), y0 = G.y + 60, gh = (G.h - 74) / 2 - 6;
    return { g1: { x: px + gw - 34, y: y0 + 6 }, g2: { x: px + gw - 34, y: y0 + gh + 12 + 6 } };
}
function colocarZoom() {
    if (!LAY) return;
    const h = huecosGraficas(), m = LAY.movil, sin = S.modo === 'calcula' && S.calc.x === null;
    if (sin) S.zoom = null;
    ['g1', 'g2'].forEach(k => {
        const b = $('zoom-' + k); if (!b) return;
        const pos = m && S.zoom === k ? h.g1 : h[k];
        colocarSobreLienzo(b, { x: pos.x, y: pos.y, w: 28 }, CV_W, CV_H);
        b.hidden = sin || (m && S.zoom && S.zoom !== k);
        b.setAttribute('aria-pressed', String(S.zoom === k));
        b.textContent = S.zoom === k && m ? '✕' : '⤢';
    });
    const c = $('zoom-cerrar');
    if (c) {
        const Z = zonaZoom();
        colocarSobreLienzo(c, { x: Z.x + Z.w - 40, y: Z.y + 8, w: 32 }, CV_W, CV_H);
        c.hidden = m || !S.zoom;
    }
}
function ampliar(k) {
    S.zoom = S.zoom === k ? null : k;
    colocarZoom();
    const nom = k === 'g1' ? seriesGraficas().g1.tit : seriesGraficas().g2.tit;
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('{g}, ampliada. Esc para volver.', { g: nom }) : i18n.t('Gráfica de nuevo en su sitio.') });
}

// ═════════ TIEMPO ═════════
function tFinal() {
    const t = S.trays;
    return Math.max(0, ...[t.main, t.otro, t.soltada].filter(x => x && x.valido).map(x => x.tf));
}
const DT_PASO = 1 / 60;   // un paso del transporte (⏮ ⏭): un fotograma
function avanzar() {
    // Pausa, paso a paso y cámara lenta (js/escena-comun.js, apartado 10). En vuelo corre
    // con el ritmo; con la animación parada, cada ⏭ pendiente mueve el instante un paso.
    const dt = dtDelFotograma(Math.min(deltaTime || 16.7, 50) / 1000, DT_PASO);
    if (S.estado !== 'vuelo') { if (dt > 0) irA(S.t + dt); return; }
    const m = S.trays.main, antes = S.t;
    S.t += dt;
    if (m && m.tCima != null && antes < m.tCima && S.t >= m.tCima) {
        if (S.pausaCima) { S.t = m.tCima; setEstado('pausa'); }
        anunciarCima(m);
        if (S.pausaCima) return;
    }
    const tf = tFinal();
    if (S.t >= tf) { S.t = tf; setEstado('fin'); alLlegar(); }
}
function setEstado(e) {
    S.estado = e;
    const calc = S.modo === 'calcula';
    // La pausa y el seguir son del transporte común; este botón lanza y, con el vuelo en marcha, vuelve a lanzar
    const txt = e === 'vuelo' || e === 'pausa' ? 'Otra vez' : calc ? 'Comprobar' : e === 'fin' ? 'Otra vez' : 'Lanzar';
    const b = $('btn-lanzar');
    b.querySelector('.ico-l').textContent = '▶';
    b.querySelector('.txt-l').textContent = ' ' + i18n.t(txt);
    b.setAttribute('aria-label', i18n.t(txt));
    $('slider-instante').disabled = e === 'listo';
    // La pieza común: «en pausa» = todo lo que no es vuelo (en «listo» y «fin», Seguir lanza)
    if (TIEMPO.ui && TIEMPO.pausa !== (e !== 'vuelo')) { TIEMPO.pausa = e !== 'vuelo'; TIEMPO.acum = 0; TIEMPO.ui.actualizar(); }
    mostrarInstante();
}
function lanzarOPausar() {
    if (S.estado === 'vuelo') { setEstado('pausa'); return; }
    if (S.estado === 'pausa') { setEstado('vuelo'); return; }
    if (S.modo === 'calcula') { comprobarCalculo(); return; }
    const m = S.trays.main;
    if (!m || !m.valido) { anunciar({ tag: 'sin-mov-' + Date.now(), txt: i18n.t('Desde el suelo, lánzalo hacia arriba: si no, no hay movimiento.') }); return; }
    if (S.estado === 'fin') S.t = 0;
    S.tLlegada = -1e9;
    setEstado('vuelo');
}
function reiniciar() { S.t = 0; S.tLlegada = -1e9; setEstado('listo'); }
function irA(t) {
    const tf = tFinal();
    if (!(tf > 0)) return;
    S.t = Math.min(Math.max(0, t), tf);
    if (S.t >= tf - 1e-9) { if (S.estado !== 'fin') { S.tLlegada = millis(); } S.estado = 'fin'; setEstado('fin'); }
    else setEstado('pausa');
}
function alLlegar() {
    const m = S.trays.main;
    S.tLlegada = millis();
    if (!m) return;
    if (S.modo === 'calcula') { valorarCalculo(); return; }
    const p = m.p;
    if (S.conservar && S.modo === 'parab' && !S.fantasmaHecho) {
        S.fantasmas.push({ tr: m, etiqueta: `${i18n.t('antes')}: ${i18n.num(p.ang)}° · ${i18n.num(p.v0, p.v0 % 1 ? 1 : 0)} m/s` });
        if (S.fantasmas.length > 5) S.fantasmas.shift();
        S.fantasmaHecho = true;
    }
    comprobarRetos();
    if (S.ocultar) anunciar({ tag: 'llega-' + S.tLlegada, txt: i18n.t('Ha llegado al suelo.') });
    else if (S.modo === 'parab') anunciar({ tag: 'llega-' + S.tLlegada, txt: i18n.t('Ha llegado al suelo: tiempo de vuelo {t} s, alcance {x} m.', { t: fx(m.tf, 2), x: fx(m.xf, 1) }) });
    else anunciar({ tag: 'llega-' + S.tLlegada, txt: i18n.t('Ha llegado al suelo: tiempo de vuelo {t} s.', { t: fx(m.tf, 2) }) });
}
function anunciarCima(m) {
    const e = m.estadoEn(m.tCima), g = fx(m.g, 1);
    const txt = Math.abs(e.vx) < 0.05 ? i18n.t('Altura máxima: v = 0 m/s; la aceleración sigue siendo {g} m/s² hacia abajo.', { g })
        : i18n.t('Altura máxima: vᵧ = 0, pero la velocidad no es cero: vale vₓ = {vx} m/s.', { vx: fx(e.vx, 1) });
    anunciar({ tag: 'cima-' + Date.now(), txt });
}

// ═════════ RETOS (★) ═════════
function comprobarRetos() {
    const m = S.trays.main, p = m.p, aire = m.aire;
    if (S.modo === 'vertical' && S.lugar === 'luna' && S.trays.otro && [S.obj, S.obj2].sort().join() === 'acero,pluma') RETOS_ESCENA.hecho('apolo');
    if (S.modo !== 'parab' || !m.valido) return;
    if (p.h === 0 && !aire && p.ang === 45) RETOS_ESCENA.hecho('alcance');
    if (Math.abs(p.ang) < 1e-9 && S.trays.soltada && S.trays.soltada.valido) RETOS_ESCENA.hecho('horizontal');
    if (!aire) {
        const nuevo = { g: m.g, h: p.h, v0: p.v0, ang: p.ang, xf: m.xf };
        if (p.v0 > 0 && m.xf > 0.5 && S.lanzamientos.some(l => l.g === nuevo.g && l.h === nuevo.h && l.v0 === nuevo.v0 && Math.abs(l.ang - nuevo.ang) >= 2 && Math.abs(l.xf - nuevo.xf) <= 0.3)) RETOS_ESCENA.hecho('gemelos');
        S.lanzamientos.push(nuevo);
        if (S.lanzamientos.length > 40) S.lanzamientos.shift();
    }
}

// ═════════ LANZAMIENTO: LEER LOS MANDOS Y CALCULAR ═════════
function valoresPanel() {
    if (S.modo === 'vertical') {
        const v = parseFloat($('slider-v-vert').value);
        return { h: parseFloat($('slider-h-vert').value), v0: Math.abs(v), ang: v < 0 ? -90 : 90 };
    }
    return { h: parseFloat($('slider-h-parab').value), v0: parseFloat($('slider-v-parab').value), ang: parseFloat($('slider-a-parab').value) };
}
function recalcular() {
    const lugar = LUGARES[S.lugar], aire = S.aire && lugar.aire;
    S.trays = { main: null, otro: null, soltada: null, vacio: null };
    if (S.modo === 'calcula') {
        const c = S.calc, base = RETOS[c.tipo].lanzamiento(c.r, c.x ?? 0);
        if (c.x !== null) S.trays.main = calcularTrayectoria({ ...base, g: G_RETO, aire: false });
        else { S.trays.main = calcularTrayectoria({ ...base, v0: 0, g: G_RETO, aire: false }); S.trays.main.valido = false; }
    } else {
        const p = valoresPanel();
        const base = { ...p, g: lugar.g, aire, vl: OBJETOS[S.obj].vl };
        S.trays.main = calcularTrayectoria(base);
        S.trays.main.vl = OBJETOS[S.obj].vl;
        if (S.modo === 'vertical' && S.comparar) { S.trays.otro = calcularTrayectoria({ ...base, vl: OBJETOS[S.obj2].vl }); S.trays.otro.vl = OBJETOS[S.obj2].vl; }
        if (S.modo === 'parab' && S.soltar && p.h > 0) S.trays.soltada = calcularTrayectoria({ ...base, v0: 0, ang: -90 });
        if (aire) S.trays.vacio = calcularTrayectoria({ ...base, aire: false });
    }
    S.fantasmaHecho = false;
    calcularVista();
    colocarZoom();
    reiniciar();
    actualizarEcuaciones();
}

// ═════════ «CALCULA Y COMPRUEBA» ═════════
function nuevoCalculo(tipo) {
    const c = S.calc;
    c.tipo = tipo; c.r = RETOS[tipo].crear(); c.x = null; c.intentos = 0; c.ok = null;
    document.querySelectorAll('[data-reto]').forEach(b => { const on = b.dataset.reto === tipo; b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on)); });
    $('reto-pregunta').textContent = RETOS[tipo].pregunta();
    $('reto-unidad').textContent = RETOS[tipo].unidad;
    const inp = $('reto-input'); inp.value = ''; inp.disabled = false; $('reto-lanzar').disabled = false;
    $('reto-feedback').textContent = ''; $('reto-feedback').className = 'reto-feedback';
    $('reto-pista').textContent = '';
    recalcular();
}
function comprobarCalculo() {
    const c = S.calc, x = leerNumero($('reto-input').value);
    if (x === null || x < 0 || (c.tipo === 'angulos' && x > 90) || (c.tipo !== 'tarda' && x <= 0)) {
        $('reto-feedback').textContent = i18n.t('Escribe un número positivo (puedes usar coma decimal).');
        $('reto-feedback').className = 'reto-feedback mal';
        $('reto-input').focus();
        return;
    }
    if (x > 1000) {   // un valor enorme congelaría el cálculo de la trayectoria
        $('reto-feedback').textContent = i18n.t('Escribe un valor razonable (como máximo 1000).');
        $('reto-feedback').className = 'reto-feedback mal';
        $('reto-input').focus();
        return;
    }
    c.x = x; c.intentos++; c.ok = null;
    recalcular();
    $('reto-feedback').textContent = i18n.t('Lanzando…'); $('reto-feedback').className = 'reto-feedback';
    $('reto-pista').textContent = '';
    if (c.tipo === 'tarda') {   // se suelta: lo que se comprueba es el tiempo
        S.trays.main = calcularTrayectoria({ h: c.r.h, v0: 0, ang: 90, g: G_RETO, aire: false });
        calcularVista();
    }
    setEstado('vuelo');
}
function valorarCalculo() {
    const c = S.calc, def = RETOS[c.tipo];
    const res = def.valorar(c.r, c.x, S.trays.main);
    c.ok = !!res.ok;
    const fb = $('reto-feedback');
    fb.textContent = res.msg; fb.className = 'reto-feedback ' + (res.ok ? 'bien' : 'mal');
    anunciar({ tag: 'calc-' + Date.now(), txt: res.msg });
    if (res.ok && !res.sigue) {
        $('reto-pista').textContent = i18n.t('Pulsa «Otro problema» para uno con datos distintos.');
        RETOS_ESCENA.datos.calc = Object.assign({}, RETOS_ESCENA.datos.calc, { [c.tipo]: true });
        RETOS_ESCENA.guardar();
    } else if (!res.ok && res.fin) {
        $('reto-pista').textContent = def.pista() + ' ' + i18n.t('La respuesta era {s} {u}.', { s: fx(c.r.sol, 2), u: def.unidad });
        $('reto-input').disabled = true; $('reto-lanzar').disabled = true;
    } else if (!res.ok && c.intentos >= 2) $('reto-pista').textContent = def.pista();
    else if (res.sigue) $('reto-input').value = '';
}

// ═════════ ECUACIONES CON VALORES (panel «x = Ecuaciones») ═════════
function actualizarEcuaciones() {
    const m = S.trays.main, cont = $('ecuaciones'), nota = $('ecuaciones-nota');
    if (!m || !m.valido || (S.modo === 'calcula' && S.calc.x === null)) {
        cont.innerHTML = '';
        nota.textContent = S.modo === 'calcula' ? i18n.t('Escribe tu respuesta y comprueba: aquí verás las ecuaciones de tu lanzamiento.') : i18n.t('Sin movimiento no hay ecuaciones que mostrar.');
        return;
    }
    const n = (v) => (v < 0 ? '−' : '') + i18n.num(+Math.abs(v).toFixed(2));
    const term = (c, txt) => Math.abs(c) < 1e-9 ? '' : (c > 0 ? ' + ' : ' − ') + i18n.num(+Math.abs(c).toFixed(2)) + txt;
    const expr = (c0, ...terms) => {
        let s = Math.abs(c0) < 1e-9 ? '' : n(c0);
        for (const [c, txt] of terms) { const t = term(c, txt); s += s === '' ? (t.startsWith(' − ') ? '−' + t.slice(3) : t.slice(3)) : t; }
        return s || '0';
    };
    const g = m.g, parab = esParab(), filas = [];
    if (parab) {
        filas.push([i18n.t('Posición x'), `x = ${expr(0, [m.vx0, '·t'])}`]);
        filas.push([i18n.t('Velocidad vₓ'), `vₓ = ${n(m.vx0)} ${i18n.t('(constante)')}`]);
        filas.push([i18n.t('Altura y'), `y = ${expr(m.p.h, [m.vy0, '·t'], [-g / 2, '·t²'])}`]);
        filas.push([i18n.t('Velocidad vᵧ'), `vᵧ = ${expr(m.vy0, [-g, '·t'])}`]);
        filas.push([i18n.t('Aceleración'), `aₓ = 0 ; aᵧ = −${i18n.num(g, 1)} m/s²`]);
        if (Math.abs(m.vx0) > 1e-6) {
            const tanA = m.vy0 / m.vx0, coef = g / (2 * m.vx0 * m.vx0);
            filas.push([i18n.t('Trayectoria'), `y = ${expr(m.p.h, [tanA, '·x'])} − ${i18n.num(+coef.toPrecision(3))}·x²`]);
        }
    } else {
        filas.push([i18n.t('Altura y'), `y = ${expr(m.p.h, [m.vy0, '·t'], [-g / 2, '·t²'])}`]);
        filas.push([i18n.t('Velocidad v'), `v = ${expr(m.vy0, [-g, '·t'])}`]);
        filas.push([i18n.t('Aceleración'), `a = −${i18n.num(g, 1)} m/s²`]);
    }
    cont.innerHTML = filas.map(([a, b]) => `<div class="formula"><span class="formula-name">${a}</span><span class="formula-eq">${b}</span></div>`).join('');
    nota.textContent = m.aire
        ? i18n.t('Con aire estas ecuaciones ya no valen: la simulación calcula el movimiento paso a paso. Son las del mismo lanzamiento sin aire.')
        : i18n.t('Unidades del SI: t en s, posiciones en m y velocidades en m/s. Origen en el suelo, debajo del punto de salida; sentido positivo hacia arriba y hacia la derecha.');
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);   // fitCanvas la sube a la que se ve (arranque-comun.js)
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Escena de lanzamientos: un edificio con dos cintas métricas, la pelota con su estela cada cierto tiempo, sus vectores velocidad y aceleración y, a la derecha, el panel de estado y las gráficas. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    iconosObjetos();
    iniciarEventos(cv.elt);
    nuevoCalculoInicial();
    cambiarModo('vertical', true);
    fitCanvas();
    aplicarUrl();
    // Con la pestaña oculta no se dibuja; al volver, el tiempo no salta (avanzar() acota deltaTime)
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
function nuevoCalculoInicial() { const c = S.calc; c.r = RETOS[c.tipo].crear(); }
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    if (!S.V) calcularVista();
    const E1 = LAY.esc, m = LAY.movil;
    card(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    if (m || !S.zoom) dibujarMundo();   // en escritorio la gráfica ampliada tapa todo el mundo
    if (m) card(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    else forma(`M0 ${LAY.mandos.y}H${LAY.mandos.w}`, { s: THEME.cardEdge, sw: 1.5 });
    dibujarPanel();
    dibujarGraficas();
    if (frameCount % 4 === 0) mostrarInstante();
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') {
    document.querySelectorAll(sel).forEach(b => { const on = activo(b); b.classList.toggle('active', on); if (b.hasAttribute(attr)) b.setAttribute(attr, String(on)); });
}
function mostrarInstante() {
    const vi = $('val-instante'), txt = (S.ocultar && S.estado === 'fin' ? '?' : fx(S.t, 2)) + ' s';
    if (vi.textContent !== txt) vi.textContent = txt;
    const tf = tFinal(), sl = $('slider-instante');
    if (document.activeElement !== sl) { const v = String(tf > 0 ? Math.round(S.t / tf * 1000) : 0); if (sl.value !== v) sl.value = v; }
}
function actualizarInsignias() {
    const hV = +$('slider-h-vert').value, vV = +$('slider-v-vert').value;
    $('val-h-vert').textContent = `${i18n.num(hV)} m`;
    $('val-v-vert').textContent = vV === 0 ? i18n.t('0 m/s · soltar')
        : vV > 0 ? i18n.t('{v} m/s ↑ hacia arriba', { v: i18n.num(vV, vV % 1 ? 1 : 0) }) : i18n.t('{v} m/s ↓ hacia abajo', { v: i18n.num(-vV, vV % 1 ? 1 : 0) });
    $('val-h-parab').textContent = `${i18n.num(+$('slider-h-parab').value)} m`;
    const vp = +$('slider-v-parab').value;
    $('val-v-parab').textContent = `${i18n.num(vp, vp % 1 ? 1 : 0)} m/s`;
    $('val-a-parab').textContent = `${i18n.num(+$('slider-a-parab').value)}°`;
    document.querySelectorAll('#mandos input[type=range]').forEach(pintarRelleno);
}
function marcarEjemplo() {
    marcar('.ejemplos-v [data-h]', b => b.dataset.h === $('slider-h-vert').value && +b.dataset.v === +$('slider-v-vert').value);
    marcar('.ejemplos-p [data-h]', b => b.dataset.h === $('slider-h-parab').value && +b.dataset.v === +$('slider-v-parab').value && b.dataset.a === $('slider-a-parab').value);
}
function actualizarUI() {
    const b = document.body.classList;
    ['vertical', 'parab', 'calcula'].forEach(k => b.toggle('modo-' + k, k === S.modo));
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-lugar]', x => x.dataset.lugar === S.lugar);
    marcar('[data-obj]', x => x.dataset.obj === S.obj);
    marcar('[data-estela]', x => +x.dataset.estela === S.estela);
    const hay = LUGARES[S.lugar].aire, sa = $('sw-aire');
    sa.setAttribute('aria-checked', String(S.aire && hay));
    sa.setAttribute('aria-disabled', String(!hay));
    sa.classList.toggle('apagado', !hay);
    sa.title = hay ? i18n.t('Con aire: el rozamiento frena a cada objeto de forma distinta.') : i18n.t('El aire solo se tiene en cuenta en la Tierra.');
    $('sw-comparar').setAttribute('aria-checked', String(S.comparar));
    $('sw-soltar').setAttribute('aria-checked', String(S.soltar));
    $('selector-obj2').hidden = !S.comparar;
    $('ico-obj2').style.backgroundImage = ICONOS[S.obj2] ? `url(${ICONOS[S.obj2]})` : '';
    $('select-objeto2').value = S.obj2;
    $('fila-conservar').hidden = S.modo !== 'parab';
    $('fila-comp').hidden = S.modo !== 'parab';
    escribirFrase();
    actualizarInsignias();
    marcarEjemplo();
}
function escribirFrase() {
    const l = LUGARES[S.lugar], o = OBJETOS[S.obj];
    if (S.modo === 'calcula') {
        $('frase').innerHTML = `<span class="solo-ancho"><strong>g = ${i18n.num(G_RETO, 1)} m/s²</strong><br><em>${i18n.t('en la Tierra y sin aire')}</em></span>`;
        return;
    }
    const l2 = S.lugar === 'tierra' ? `${i18n.t(o.nombre).toLowerCase()}, ${textoMasa(o.masa)}` : i18n.t(AIRE_FRASE[S.lugar]);
    $('frase').innerHTML = `<span class="solo-ancho"><strong>g = ${i18n.num(l.g, 1)} m/s²</strong><br><em>${l2}</em></span>`;
}
function cambiarModo(m, forzar) {
    if (m === S.modo && !forzar) return;
    S.modo = m;
    S.fantasmas = [];
    if (m === 'calcula' && !S.calc.r) S.calc.r = RETOS[S.calc.tipo].crear();
    actualizarUI();
    if (m === 'calcula') nuevoCalculo(S.calc.tipo); else recalcular();
    rehacerComposicion();
    colocarSello();
}
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
// Iconos de los objetos para los botones: los mismos dibujos de la escena
const ICONOS = {};
function iconosObjetos() {
    const tam = { pluma: 5.2, pingpong: 7, acero: 8, tenis: 9.5, baloncesto: 9.5, papel: 9.5 };
    Object.keys(OBJETOS).forEach(k => {
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const ctx = c.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0);
        CTX_FUERA = ctx;
        try { pelota(k, 16, 16, tam[k] * 1.2, 1, k === 'pluma' ? 25 : 0); } finally { CTX_FUERA = null; }
        ICONOS[k] = c.toDataURL();
    });
    document.querySelectorAll('[data-ico]').forEach(el => { el.style.backgroundImage = `url(${ICONOS[el.dataset.ico]})`; });
}
function coordsLienzo(e) {
    const cv = document.querySelector('#canvas-container canvas'), r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * CV_W, y: (e.clientY - r.top) / r.height * CV_H };
}
function graficaEn(p) { return S.graf.find(g => p.x >= g.L - 8 && p.x <= g.Rr + 8 && p.y >= g.Tp && p.y <= g.B); }
function moverInstante(p, g) {
    if (S.estado === 'listo' && !(S.trays.main && S.trays.main.valido && S.modo !== 'calcula')) return;
    const t = (p.x - g.L) / (g.Rr - g.L) * g.t1;
    irA(t);
}
function iniciarEventos(cv) {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-lugar]').forEach(b => b.addEventListener('click', () => {
        S.lugar = b.dataset.lugar; actualizarUI(); recalcular();
        anunciar({ tag: 'lugar-' + S.lugar, txt: i18n.t(LUGARES[S.lugar].nombre) + ': g = ' + i18n.num(LUGARES[S.lugar].g, 1) + ' m/s²' + (AIRE_LUGAR[S.lugar] ? ', ' + i18n.t(AIRE_LUGAR[S.lugar]) : '') });
    }));
    document.querySelectorAll('[data-obj]').forEach(b => b.addEventListener('click', () => {
        S.obj = b.dataset.obj;
        if (S.obj === S.obj2) S.obj2 = S.obj === 'pluma' ? 'acero' : 'pluma';
        actualizarUI(); recalcular();
    }));
    $('sw-aire').addEventListener('click', () => { if (!LUGARES[S.lugar].aire) return; S.aire = !S.aire; actualizarUI(); recalcular(); });
    $('sw-comparar').addEventListener('click', () => {
        S.comparar = !S.comparar;
        if (S.comparar && S.obj === S.obj2) S.obj2 = S.obj === 'pluma' ? 'acero' : 'pluma';
        actualizarUI(); recalcular();
    });
    $('select-objeto2').addEventListener('change', (e) => { S.obj2 = e.target.value; actualizarUI(); recalcular(); });
    $('sw-soltar').addEventListener('click', () => { S.soltar = !S.soltar; actualizarUI(); recalcular(); });
    ['slider-h-vert', 'slider-v-vert', 'slider-h-parab', 'slider-v-parab', 'slider-a-parab'].forEach(id => $(id).addEventListener('input', () => { actualizarInsignias(); marcarEjemplo(); recalcular(); }));
    document.querySelectorAll('.ejemplos-v [data-h]').forEach(b => b.addEventListener('click', () => {
        $('slider-h-vert').value = b.dataset.h; $('slider-v-vert').value = b.dataset.v; actualizarInsignias(); marcarEjemplo(); recalcular();
    }));
    document.querySelectorAll('.ejemplos-p [data-h]').forEach(b => b.addEventListener('click', () => {
        $('slider-h-parab').value = b.dataset.h; $('slider-v-parab').value = b.dataset.v; $('slider-a-parab').value = b.dataset.a; actualizarInsignias(); marcarEjemplo(); recalcular();
    }));
    // ⚙ ajustes
    document.querySelectorAll('[data-estela]').forEach(b => b.addEventListener('click', () => { S.estela = +b.dataset.estela; actualizarUI(); }));
    $('check-vectores').addEventListener('change', (e) => { S.vectores = e.target.checked; });
    $('check-comp').addEventListener('change', (e) => { S.comp = e.target.checked; });
    $('check-conservar').addEventListener('change', (e) => { S.conservar = e.target.checked; if (!S.conservar) { S.fantasmas = []; calcularVista(); } });
    $('check-pausa-cima').addEventListener('change', (e) => { S.pausaCima = e.target.checked; });
    $('check-ocultar').addEventListener('change', (e) => { S.ocultar = e.target.checked; mostrarInstante(); });
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    // lanzar, reiniciar, instante
    $('btn-lanzar').addEventListener('click', () => {
        if (S.estado === 'vuelo' || S.estado === 'pausa') { S.t = 0; S.tLlegada = -1e9; setEstado('vuelo'); } else lanzarOPausar();
    });
    $('btn-reiniciar').addEventListener('click', () => { reiniciar(); if (S.modo === 'calcula') { S.calc.ok = null; } });
    const sl = $('slider-instante');
    sl.addEventListener('input', () => irA(+sl.value / 1000 * tFinal()));
    $('btn-menos').addEventListener('click', () => {
        if (S.estado === 'listo') return;
        const n = Math.ceil(S.t / S.estela - 1e-6) - 1; irA(Math.max(0, n) * S.estela);
    });
    $('btn-mas').addEventListener('click', () => {
        if (S.estado === 'listo' && !(S.trays.main && S.trays.main.valido && S.modo !== 'calcula')) return;
        const n = Math.floor(S.t / S.estela + 1e-6) + 1; irA(Math.min(n * S.estela, tFinal()));
    });
    // la línea del instante se arrastra sobre las gráficas
    cv.style.touchAction = 'pan-y';
    cv.addEventListener('pointerdown', (e) => {
        const p = coordsLienzo(e), g = graficaEn(p);
        if (!g) return;
        S.arrastre = g; moverInstante(p, g);
        cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
        const p = coordsLienzo(e);
        if (S.arrastre) { moverInstante(p, S.arrastre); return; }
        cv.style.cursor = graficaEn(p) ? 'ew-resize' : 'default';
    });
    const soltarP = () => { S.arrastre = false; };
    cv.addEventListener('pointerup', soltarP); cv.addEventListener('pointercancel', soltarP);
    // Calcula y comprueba
    document.querySelectorAll('[data-reto]').forEach(b => b.addEventListener('click', () => nuevoCalculo(b.dataset.reto)));
    $('calc-nuevo').addEventListener('click', () => nuevoCalculo(S.calc.tipo));
    $('reto-lanzar').addEventListener('click', comprobarCalculo);
    $('reto-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); comprobarCalculo(); } });
    // gráficas ampliables
    ['g1', 'g2'].forEach(k => $('zoom-' + k).addEventListener('click', () => ampliar(k)));
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(S.zoom); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) ampliar(S.zoom); });
    // paneles
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    iniciarPopover('btn-ecuaciones', 'panel-ecuaciones');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    // Pausa, paso a paso (⏮ ⏭) y cámara lenta: js/escena-comun.js. La barra espaciadora, «.» y «,» salen de ahí.
    iniciarTransporte({
        hueco: '#transporte', atras: () => { if (S.estado !== 'listo') irA(S.t - DT_PASO); },
        alCambiar: () => {
            if (TIEMPO.pausa && S.estado === 'vuelo') setEstado('pausa');
            else if (!TIEMPO.pausa && S.estado !== 'vuelo') { lanzarOPausar(); if (S.estado !== 'vuelo') { TIEMPO.pausa = true; TIEMPO.ui.actualizar(); } }
        },
    });
    TIEMPO.pausa = S.estado !== 'vuelo'; TIEMPO.ui.actualizar();
    // R (reiniciar), si el foco no está en un control
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.closest('button, input, select, textarea, summary, a')) return;
        if (e.key === 'r' || e.key === 'R') reiniciar();
    });
    // Enlace para clase: los mismos parámetros que lee aplicarUrl (la pausa es solo la de «pausar en el punto más alto»)
    TIEMPO.ui.parametros = (p) => { if (TIEMPO.ritmo !== 1) p.set('ritmo', String(TIEMPO.ritmo)); };
    TIEMPO.ui.partesNota = (partes) => { if (TIEMPO.ritmo !== 1) partes.push(tc('a cámara lenta (ritmo {r})', { r: RITMO_TXT_COMUN[TIEMPO.ritmo] || TIEMPO.ritmo })); };
    iniciarEnlaceClase({ ruta: 'caida-libre', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [i18n.t('Flechas en «Instante»: mover el instante de la gráfica (también − y +)')]);
    // en los carriles, las flechas pasan a la opción vecina
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo => {
        grupo.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-caida-libre-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}
// ═════════ ENLACE PARA CLASE (js/escena-comun.js, apartado 11) ═════════
function parametrosClase(p) {
    const calc = S.modo === 'calcula';
    if (S.modo !== 'vertical') p.set('modo', S.modo);
    if (calc) p.set('reto', S.calc.tipo);
    else {
        const par = S.modo === 'parab', suf = par ? 'parab' : 'vert';
        p.set('h', $('slider-h-' + suf).value); p.set('v', $('slider-v-' + suf).value);
        if (par) p.set('angulo', $('slider-a-parab').value);
        if (S.lugar !== 'tierra') p.set('lugar', S.lugar);
        if (S.obj !== 'tenis') p.set('objeto', S.obj);
        if (S.aire && LUGARES[S.lugar].aire) p.set('aire', '1');
        if (S.comparar && !par) { p.set('comparar', '1'); p.set('objeto2', S.obj2); }
        if (S.soltar && par) p.set('soltar', '1');
        if (S.conservar && par) p.set('conservar', '1');
    }
    if (S.estela !== 0.2) p.set('estela', String(S.estela));
    if (S.pausaCima) p.set('pausa', '1');
    if (S.ocultar) p.set('ocultar', '1');
    if (!S.vectores) p.set('vectores', '0');
}
function notaClase(partes) {
    if (S.modo === 'calcula') { partes.push(i18n.t('el modo «Calcula y comprueba»')); return; }
    const par = S.modo === 'parab', suf = par ? 'parab' : 'vert';
    partes.push(i18n.t(par ? 'un tiro parabólico' : 'una caída o un tiro vertical') + ' ' + i18n.t('desde {h} m con g = {g} m/s²', { h: $('slider-h-' + suf).value, g: i18n.num(LUGARES[S.lugar].g, 1) }));
}
// Dirección con ajustes (fichas del alumnado): los mismos parámetros de la versión anterior
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const pulsar = (sel) => (v) => { const b = document.querySelector(sel(v)); if (b) b.click(); };
    const deslizador = (nombre) => (v) => urlParam.range({ h: 'slider-h-', v: 'slider-v-', a: 'slider-a-' }[nombre] + (S.modo === 'parab' ? 'parab' : 'vert'))(v);
    const interruptor = (id) => urlParam.toggle(id, (el) => el.getAttribute('aria-checked') === 'true');
    const casilla = (id) => urlParam.toggle(id, (el) => el.checked);
    aplicarParametrosUrl({
        tema:         (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo:         (v) => { const k = { vertical: 'vertical', parabolico: 'parab', parab: 'parab', reto: 'calcula', calcula: 'calcula' }[v]; if (k) cambiarModo(k); },
        h:            deslizador('h'),
        v:            deslizador('v'),
        angulo:       deslizador('a'),
        objeto:       pulsar((v) => `[data-obj="${v}"]`),
        lugar:        pulsar((v) => `[data-lugar="${v}"]`),
        aire:         interruptor('sw-aire'),
        comparar:     interruptor('sw-comparar'),
        objeto2:      urlParam.select('select-objeto2'),
        soltar:       interruptor('sw-soltar'),
        conservar:    casilla('check-conservar'),
        vectores:     casilla('check-vectores'),
        componentes:  casilla('check-comp'),
        proyecciones: () => {},   // ahora siempre a la vista: las marcas de la estela sobre las dos cintas métricas
        graficas:     () => {},   // ahora siempre a la vista
        estela:       pulsar((v) => `[data-estela="${parseFloat(v.replace(',', '.'))}"]`),
        pausa:        casilla('check-pausa-cima'),
        ocultar:      casilla('check-ocultar'),
        velocidad:    (v) => TIEMPO.ui.urlParam.ritmo(v),   // nombre antiguo de ?ritmo
        ritmo:        TIEMPO.ui.urlParam.ritmo,   // 1, 0.5, 0,5, 0.25, normal, ½, ¼… (?pausa= sigue siendo «pausar en el punto más alto»)
        reto:         (v) => { if (RETOS[v]) { if (S.modo !== 'calcula') cambiarModo('calcula'); nuevoCalculo(v); } },
        retos:        (v) => { if (si(v)) abrirRetos(); },
    });
}

// ═════════ SELLO simulaciencia.es ═════════
// En escritorio, en vertical en el margen izquierdo junto a la escena si cabe (como en Ondas); si no, abajo.
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = re.left - rp.left, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 16) {
        a.classList.add('sc-vertical');
        const cx = libre - 10 - alto / 2;
        const cy = re.top - rp.top + re.height * 0.4;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
const MANDOS_LADO = ['mandos'];   // en el móvil girado, los mandos de debajo de la escena van a la columna izquierda
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 884, h: 540, mandos: MANDOS_LADO },
    { nombre: 'Explicación', x: 888, y: 0, w: 442, get h() { return LAY ? LAY.panel.h + 8 : 314; }, mandos: MANDOS_LADO },
    { nombre: 'Gráficas', x: 888, get y() { return LAY ? LAY.graf.y - 8 : 314; }, w: 442, get h() { return LAY ? 680 - LAY.graf.y + 8 : 366; }, mandos: MANDOS_LADO },
];
