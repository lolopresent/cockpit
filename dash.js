// The pixel-art cockpit. Every dot is a whole number of screen pixels, so it stays crisp.
// The scenery is drawn once per size; only the three screens are redrawn.
// Letters are bitmaps taken from the Galmuri pixel fonts (SIL Open Font License 1.1).
const load = font => Object.fromEntries(Object.entries(font).map(([ch, code]) => {
    const [rows, width] = code.split('|');
    return [ch, { w: Number(width), rows: rows.split('/').map(r => parseInt(r, 16)) }];
}));
const LABEL = load({ '확': '42/1fa/93/62/42/1fa/0/fe/2|9', '장': '1f2/42/43/a2/112/0/7c/82/7c|9', '파': '1fa/92/92/92/93/92/92/1fa/2|9', '일': '71/89/89/71/0/7f/1f/60/7f|8', '변': '89/ff/89/8f/f9/1/40/40/7f|8', '경': 'f9/f/9/17/e1/0/3e/41/3e|8', '주': 'fe/10/28/c6/0/1ff/10/10/10|9', '의': '71/89/89/89/71/1/1/fd/1|8' });
const DIGIT = load({ '0': '3c/42/81/81/81/81/81/81/81/81/81/81/42/3c|8', '1': '1/3/5/1/1/1/1/1/1/1/1/1/1/1|3', '2': '3c/42/81/81/1/1/2/4/8/10/20/40/80/ff|8', '3': '3c/42/81/81/1/2/1c/2/1/1/81/81/42/3c|8', '4': 'c/14/14/24/24/44/44/84/84/104/1ff/4/4/4|9', '5': 'ff/80/80/80/80/bc/c2/81/1/1/81/81/42/3c|8', '6': 'e/30/40/40/80/bc/c2/81/81/81/81/81/42/3c|8', '7': 'ff/1/1/2/2/4/4/8/8/10/10/20/20/20|8', '8': '3c/42/81/81/81/42/3c/42/81/81/81/81/42/3c|8', '9': '3c/42/81/81/81/81/81/43/3d/1/2/2/c/70|8', '.': '0/0/0/0/0/0/0/0/0/0/0/0/0/1|1', 'M': '101/101/183/183/183/145/145/145/129/129/129/111/111/101|9', 'K': '81/81/82/82/84/84/f8/88/84/84/82/82/81/81|8', '-': '0/0/0/0/0/0/0/3f/0/0/0/0/0/0|6' });
const SMALL = load({ '0': '3e/7f/63/63/63/63/63/63/63/7f/3e|7', '1': '3/7/7/3/3/3/3/3/3/3/3|3', '2': '3e/7f/63/63/7/e/1c/38/70/7f/7f|7', '3': '3e/7f/63/3/1f/1e/3/3/63/7f/3e|7', '4': 'e/1e/1e/36/36/66/66/7f/7f/6/6|7', '5': '7f/7f/60/60/7e/7f/63/3/63/7f/3e|7', '6': '3e/7f/63/60/7e/7f/63/63/63/7f/3e|7', '7': '7f/7f/3/7/6/e/c/1c/18/18/18|7', '8': '3e/7f/63/63/7f/3e/63/63/63/7f/3e|7', '9': '3e/7f/63/63/63/7f/3f/3/63/7f/3e|7' });

const MIN_W = 228;
const H = 63;
const DESK = 29; // where the window ends and the desk begins

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = c => `rgb(${c.map(v => Math.round(v)).join(',')})`;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** Night in space or a bright morning, both leaning towards the theme's accent. */
export function palette(accent, day = false) {
    const top = Math.max(...accent, 1);
    const vivid = lerp(accent.map(v => v / top * 255), [255, 255, 255], 0.18);
    if (day) {
        const strong = lerp(accent, [0, 0, 0], Math.max(0, (accent[0] * 0.3 + accent[1] * 0.59 + accent[2] * 0.11) / 255 - 0.5));
        return {
            day, vivid, glow: css(strong), soft: css(lerp(strong, [255, 255, 255], 0.45)), faint: css(lerp(strong, [244, 242, 236], 0.84)), number: '#22262e',
            void: '#ffffff', line: '#7d7a76', deep: '#d6d3cd', hull: '#e8e6e1', face: '#f5f4f0', edge: '#ffffff', shine: '#ffffff',
            screen: '#fffdf8', dim: '#66635e', text: '#3c4048', amber: '#ffb03b', alert: '#ff6b61',
        };
    }
    const hull = t => css(lerp(t, vivid, 0.1));
    return {
        vivid, glow: css(vivid), soft: css(lerp(vivid, [12, 18, 40], 0.45)), faint: css(lerp(vivid, [12, 18, 40], 0.8)),
        void: '#070a1a', line: hull([8, 11, 26]), deep: hull([19, 25, 50]), hull: hull([34, 43, 78]), face: hull([49, 60, 102]), edge: hull([78, 94, 146]), shine: hull([126, 145, 196]),
        number: css(lerp(vivid, [255, 255, 255], 0.8)), screen: '#0a1128', dim: '#9aa8d6', text: '#dfe8ff', amber: '#ffb03b', alert: '#ff5d5d',
    };
}

export function painter(c) {
    const px = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const box = (x, y, w, h, color) => { px(x + 1, y, w - 2, h, color); px(x, y + 1, w, h - 2, color); };
    // `bold` strikes every dot twice, one dot apart.
    const width = (s, font, bold = 0) => [...s].reduce((n, ch) => n + (font[ch]?.w ?? 1) + 1 + bold, -1);
    function text(s, x, y, color, font, bold = 0) {
        c.fillStyle = color;
        for (const ch of s) {
            const g = font[ch];
            if (g) g.rows.forEach((row, j) => { for (let i = 0; i < g.w; i++) if (row >> (g.w - 1 - i) & 1) c.fillRect(x + i, y + j, 1 + bold, 1); });
            x += (g?.w ?? 1) + 1 + bold;
        }
    }
    /** Left and right edge of a polygon on one row, without smoothing. */
    function span(points, y) {
        const xs = [];
        points.forEach(([x1, y1], i) => {
            const [x2, y2] = points[(i + 1) % points.length];
            const [t, b] = y1 < y2 ? [y1, y2] : [y2, y1];
            if (y1 !== y2 && y + 0.5 >= t && y + 0.5 < b) xs.push(x1 + (y + 0.5 - y1) * (x2 - x1) / (y2 - y1));
        });
        return xs.length < 2 ? null : [Math.round(Math.min(...xs)), Math.round(Math.max(...xs))];
    }
    const rows = points => { const ys = points.map(p => p[1]); return [Math.min(...ys), Math.max(...ys)]; };
    function poly(points, color) {
        const [a, b] = rows(points);
        for (let y = a; y < b; y++) { const s = span(points, y); if (s) px(s[0], y, s[1] - s[0], 1, color); }
    }
    return { px, box, width, text, span, rows, poly };
}

/** The window: chamfered at the top, opening towards the desk. `g` grows or shrinks it. */
const windowShape = (W, desk, g) => [[38 - g, 9 - g], [W - 38 + g, 9 - g], [W - 17 + g, 25 - g], [W - 9 + g, desk + 6], [9 - g, desk + 6], [17 - g, 25 - g]];

/** Everything that does not move. */
export function scenery(c, W, height, desk, tone) {
    const { px, box, span, rows, poly } = painter(c);
    const mid = Math.round(W / 2);
    px(0, 0, W, height, tone.hull);

    // overhead panel lines and lamps
    px(0, 0, W, 1, tone.edge);
    for (const side of [0, 1]) {
        const at = (x, w) => (side ? W - x - w : x);
        px(at(0, 6), 14, 6, 1, tone.deep); px(at(0, 6), 15, 6, 1, tone.face);
        px(at(4, 1), 30, 1, desk - 32, tone.deep);
        for (let i = 0; i < 3; i++) box(at(8 + i * 6, 4), 4, 4, 3, i === 1 ? tone.soft : tone.deep);
    }
    box(mid - 25, 2, 50, 4, tone.deep);
    for (let i = 0; i < 7; i++) px(mid - 21 + i * 6, 3, 4, 2, ['#5fe0a0', tone.soft, tone.soft, tone.amber, tone.soft, tone.soft, '#5fe0a0'][i]);

    // window frame
    poly(windowShape(W, desk, 4), tone.line);
    poly(windowShape(W, desk, 3), tone.edge);
    poly(windowShape(W, desk, 2), tone.face);
    poly(windowShape(W, desk, 1), tone.line);

    // space, with a planet rising behind the desk
    const shape = windowShape(W, desk, 0);
    const R = W * 0.95;
    const cy = desk - Math.min(15, Math.round(desk * 0.36)) + R;
    const low = desk < 50; // a low window gets a smaller moon and no sight
    const [a, b] = rows(shape);
    const bands = tone.day ? [[255, 178, 140], [255, 199, 152], [255, 220, 172], [255, 239, 204]] : [[7, 10, 26], [10, 15, 40], [15, 22, 58], [21, 31, 78]];
    const [rim, sea, deep] = tone.day ? [[255, 255, 255], [255, 249, 240], [255, 229, 210]] : [lerp(tone.vivid, [255, 255, 255], 0.55), lerp(tone.vivid, [20, 60, 140], 0.45), lerp(tone.vivid, [10, 22, 70], 0.78)];
    for (let y = a; y < b; y++) {
        const s = span(shape, y);
        for (let x = s[0]; x < s[1]; x++) {
            const d = R - Math.hypot(x - mid, y - cy);
            const n = dither(x, y);
            let color;
            if (d >= 0) {
                const cloud = Math.sin(x * 0.11 + y * 0.5) + Math.sin(x * 0.047 - y * 0.9 + 2);
                color = d < 1.2 ? [255, 255, 255] : d < 2.6 ? rim : cloud > 1.15 && d < 12 ? lerp(sea, rim, 0.45) : d / 13 > n ? deep : sea;
            } else if (d > -7 && 1 + d / 7 > n) {
                color = lerp(deep, sea, d > -2.5 ? 0.9 : 0.35);
            } else {
                const t = (y - a) / (desk - a) * 3;
                color = bands[Math.min(3, Math.floor(t) + (t % 1 > n ? 1 : 0))];
            }
            px(x, y, 1, 1, css(color));
        }
    }
    if (tone.day) {
        const clouds = low ? [[0.23, 8, 0.62], [0.45, 5, 0.45], [0.62, 10, 0.5]] : [[0.24, 24, 1.25], [0.4, 50, 0.8], [0.68, 44, 1.1], [0.84, 62, 0.9]];
        for (const [at, down, k] of clouds) for (const [dx, dy, size] of [[0, 0, 7], [9, 2, 6], [-9, 3, 5], [17, 4, 4], [-16, 5, 3]]) for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
            const depth = dy * k + y;
            const [cx, py] = [Math.round(W * at + dx * k) + x, Math.round(a + down + dy * k) + y];
            const s = span(shape, py);
            if (x * x + y * y < (size * k) ** 2 && depth < 5 * k && py >= a && s && cx >= s[0] && cx < s[1]) px(cx, py, 1, 1, depth > 2.4 * k ? '#ffe3cf' : '#ffffff');
        }
    }
    // stars: the same sky every time
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; !tone.day && i < W * desk / (low ? 130 : 230); i++) {
        const y = a + 2 + Math.floor(rand() * (desk - a - 12));
        const s = span(shape, y);
        const x = s[0] + 2 + Math.floor(rand() * (s[1] - s[0] - 4));
        if (R - Math.hypot(x - mid, y - cy) > -9) continue;
        const big = rand() > 0.87;
        px(x, y, 1, 1, big ? '#ffffff' : rand() > 0.5 ? '#aebcf0' : '#66749f');
        if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + dx, y + dy, 1, 1, '#55639a');
    }
    // moon, or the sun by day
    const [mx, my] = [Math.round(W * 0.775), a + (low ? 7 : 13)];
    const mr = low ? 4 : 6;
    for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) {
        if (x * x + y * y > mr * mr + 4) continue;
        px(mx + x, my + y, 1, 1, (x - mr / 2) ** 2 + (y - mr / 3) ** 2 < mr * mr - 2 && x + y > 0 ? (tone.day ? '#ffe08a' : '#7f86b4') : tone.day ? '#fff6cf' : '#e9e6f5');
    }
    for (const [x, y, w] of low ? [[-2, -1, 1], [-1, 2, 1]] : [[-3, -2, 2], [0, 1, 2], [-4, 2, 1], [1, -4, 1]]) px(mx + x, my + y, w, 1, tone.day ? '#ffedb0' : '#b9bbdc');
    // sight, when there is room for it above the planet
    if (!low) {
        const sy = a + Math.round((desk - a) * 0.42);
        for (let t = 0; t < 40; t++) if (t % 10 > 1 && t % 10 < 8) { const r = t / 40 * Math.PI * 2 + 0.06; px(mid + Math.round(Math.cos(r) * 7), sy + Math.round(Math.sin(r) * 7), 1, 1, tone.glow); }
        px(mid - 11, sy, 6, 1, tone.glow); px(mid + 6, sy, 6, 1, tone.glow); px(mid, sy - 10, 1, 4, tone.glow); px(mid, sy + 7, 1, 4, tone.glow); px(mid, sy, 1, 1, '#ffffff');
    }

    // desk
    for (let x = 0; x < W; x++) {
        const t = Math.abs((x + 0.5) / W - 0.5) * 2;
        const y = desk - 4 + Math.round(t ** 2.4 * 7);
        px(x, y, 1, height - y, tone.face);
        px(x, y, 1, 1, tone.line); px(x, y + 1, 1, 1, tone.shine); px(x, y + 2, 1, 1, tone.edge);
    }
    px(0, height - 1, W, 1, tone.deep);
}

/** A screen set into the desk. */
export function bezel(p, x, y, w, h, tone) {
    p.box(x - 3, y - 3, w + 6, h + 6, tone.edge);
    p.box(x - 3, y - 2, w + 6, h + 6, tone.deep);
    p.box(x - 2, y - 2, w + 4, h + 4, tone.line);
    p.box(x, y, w, h, tone.screen);
}

export function buttons(p, x, y, w, tone) {
    const colors = [tone.soft, tone.soft, '#58d69a', tone.soft, tone.amber, tone.soft, tone.soft, '#ff6b6b'];
    const n = Math.floor((w + 2) / 8);
    const from = x + Math.floor((w - n * 8 + 2) / 2);
    for (let i = 0; i < n; i++) { p.box(from + i * 8, y, 6, 4, tone.line); p.px(from + i * 8 + 1, y + 1, 4, 1, colors[i % colors.length]); p.px(from + i * 8 + 1, y + 2, 4, 1, tone.faint); }
}

export function meter(p, x, y, w, h, label, value, level, tone) {
    const flat = h < 27;
    p.text(label, x + 4, y + (flat ? 4 : 6), tone.text, LABEL);
    const end = x + w - 4;
    const bold = end - p.width(value, DIGIT, 1) - (x + 4 + p.width(label, LABEL)) >= 4 ? 1 : 0; // long numbers go thin
    p.text(value, end - p.width(value, DIGIT, bold), y + (flat ? 2 : 4), tone.number, DIGIT, bold);
    const n = Math.floor((w - 9) / 5);
    const from = x + Math.floor((w - n * 5 + 1) / 2);
    const lit = Math.round(level * n);
    for (let i = 0; i < n; i++) p.px(from + i * 5, y + h - (flat ? 5 : 9), 4, flat ? 3 : 5, i < lit ? tone.glow : tone.faint);
}

export function lamp(p, x, y, w, h, label, n, color, tone) {
    p.box(x, y, w, h, tone.line);
    p.box(x + 1, y + 1, w - 2, h - 2, n ? color : tone.deep);
    if (n) p.px(x + 2, y + 1, w - 4, 1, '#ffffff88');
    const ink = n ? '#1a1020' : tone.dim;
    const top = y + Math.floor((h - 9) / 2);
    p.text(label, x + 5, top, ink, LABEL);
    const count = String(n);
    if (n) p.text(count, x + w - 6 - p.width(count, SMALL), y + Math.floor((h - 11) / 2), ink, SMALL);
    else p.px(x + w - 10, top + 4, 4, 1, ink);
}

export function createDash(canvas, accent, day) {
    const c = canvas.getContext('2d');
    const p = painter(c);
    const tone = palette(accent, day);
    const back = document.createElement('canvas');
    let W = 0;
    let shown = { on: 0, size: 0 };
    let target = { on: 0, size: 0, onText: '0', sizeText: '-', change: 0, warn: 0 };
    let frame = 0;

    // The two number screens get what the lamps do not need, so the digits can be thick.
    const slots = () => {
        const lamps = 46;
        const gap = 11;
        const w = Math.floor((W - 20 - gap * 2 - lamps) / 2);
        const from = Math.floor((W - w * 2 - gap * 2 - lamps) / 2);
        return { w, lamps, at: i => from + i * (w + gap) };
    };

    function draw() {
        if (!W) return;
        c.drawImage(back, 0, 0);
        const { w, lamps, at } = slots();
        meter(p, at(0), 35, w, 23, '확장', target.onText, shown.on, tone);
        meter(p, at(1), 35, w, 23, '파일', target.sizeText, shown.size, tone);
        lamp(p, at(2) - 2, 33, lamps + 4, 13, '변경', target.change, tone.amber, tone);
        lamp(p, at(2) - 2, 47, lamps + 4, 13, '주의', target.warn, tone.alert, tone);
    }

    function step() {
        let moving = false;
        for (const k of ['on', 'size']) {
            const d = target[k] - shown[k];
            if (Math.abs(d) < 0.006) shown[k] = target[k];
            else { shown[k] += d * 0.16; moving = true; }
        }
        draw();
        frame = moving ? requestAnimationFrame(step) : 0;
    }

    return {
        stop() { cancelAnimationFrame(frame); },
        resize() {
            const width = canvas.parentElement.clientWidth;
            if (!width) return;
            const dpr = window.devicePixelRatio || 1;
            const dot = Math.max(1, Math.min(Math.floor(width * dpr / MIN_W), Math.round(1.8 * dpr)));
            const next = Math.ceil(width * dpr / dot);
            if (next === W) return;
            W = next;
            for (const el of [canvas, back]) { el.width = W; el.height = H; }
            canvas.style.width = `${W * dot / dpr}px`;
            canvas.style.height = `${H * dot / dpr}px`;
            const b = back.getContext('2d');
            scenery(b, W, H, DESK, tone);
            const { w, at } = slots();
            const q = painter(b);
            bezel(q, at(0), 35, w, 23, tone);
            bezel(q, at(1), 35, w, 23, tone);
            draw();
        },
        set(values) {
            target = { ...target, ...values };
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) shown = { on: target.on, size: target.size };
            cancelAnimationFrame(frame);
            step();
        },
    };
}
