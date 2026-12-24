// The pixel-art dashboard. Every dot is a whole number of screen pixels, so it stays crisp.
// Letters are bitmaps taken from the Galmuri7 pixel font (SIL Open Font License 1.1).
const FONT = {
    '확': '12/6e/3b/12/7e/3e/2|7',
    '장': '7a/33/4a/0/1c/22/1c|7',
    '파': '7a/32/32/33/32/7a/2|7',
    '일': '19/25/19/1f/7/18/1f|6',
    '변': '25/3f/25/3f/1/10/1f|6',
    '경': '3b/9/13/21/e/11/e|6',
    '주': '3e/14/22/0/7f/8/8|7',
    '의': '19/25/25/19/1/3f/1|6',
    '0': '6/9/9/9/9/9/6|4',
    '1': '3/1/1/1/1/1/1|2',
    '2': 'e/1/1/6/8/8/f|4',
    '3': 'e/1/1/6/1/1/e|4',
    '4': '9/9/9/9/7/1/1|4',
    '5': 'f/8/8/e/1/1/e|4',
    '6': '6/8/8/e/9/9/6|4',
    '7': 'f/1/1/2/4/4/4|4',
    '8': '6/9/9/6/9/9/6|4',
    '9': '6/9/9/7/1/1/6|4',
    '.': '0/0/0/0/0/0/1|1',
    'M': '11/1b/1b/15/15/11/11|5',
    'K': '9/a/a/c/a/a/9|4',
    'B': 'e/9/9/e/9/9/e|4',
    '-': '0/0/0/7/0/0/0|3',
};
const GLYPHS = Object.fromEntries(Object.entries(FONT).map(([ch, code]) => {
    const [rows, width] = code.split('|');
    return [ch, { w: Number(width), rows: rows.split('/').map(r => parseInt(r, 16)) }];
}));

const H = 58;
const MIN_W = 116;
const INK = '#12171b';
const IVORY = '#f4ecd6';
const NEEDLE = '#ff8a2b';

const hex = c => c.match(/\w\w/g).map(x => parseInt(x, 16));
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

/** Shades of the dashboard, tinted with the theme's accent colour. */
function paint(accent) {
    const lum = (0.299 * accent[0] + 0.587 * accent[1] + 0.114 * accent[2]) / 255;
    const base = accent.map((v, i) => Math.round((v + (hex('8fa3a6')[i] - v) * 0.42) * (lum > 0.6 ? 0.78 : 1)));
    return { base: mix(base, base, 0), light: mix(base, [255, 255, 255], 0.28), dark: mix(base, [0, 0, 0], 0.26), deep: mix(base, [0, 0, 0], 0.5) };
}

export function createDash(canvas, accent) {
    const c = canvas.getContext('2d');
    const tone = paint(accent);
    let W = 0;
    let shown = { on: 0, size: 0 };
    let target = { on: 0, size: 0, onText: '0', sizeText: '-', change: 0, warn: 0 };
    let frame = 0;

    const px = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const textWidth = s => [...s].reduce((n, ch) => n + (ch === ' ' ? 2 : (GLYPHS[ch]?.w ?? 0) + 1), -1);
    function text(s, x, y, color) {
        c.fillStyle = color;
        for (const ch of s) {
            const g = GLYPHS[ch];
            if (!g) { x += 2; continue; }
            g.rows.forEach((row, j) => { for (let i = 0; i < g.w; i++) if (row >> (g.w - 1 - i) & 1) c.fillRect(x + i, y + j, 1, 1); });
            x += g.w + 1;
        }
    }
    function disc(cx, cy, r, color) {
        c.fillStyle = color;
        for (let y = -r; y <= r; y++) {
            const half = Math.floor(Math.sqrt((r + 0.3) ** 2 - y * y));
            c.fillRect(cx - half, cy + y, half * 2 + 1, 1);
        }
    }
    const box = (x, y, w, h, color) => { px(x + 1, y, w - 2, h, color); px(x, y + 1, w, h - 2, color); };

    function sky() {
        px(0, 0, W, 19, '#5fb4e8');
        px(0, 7, W, 6, '#8accf0');
        px(0, 13, W, 6, '#c3e6f5');
        for (let x = 0; x < W; x += 2) { px(x, 6, 1, 1, '#8accf0'); px(x + 1, 12, 1, 1, '#c3e6f5'); }
        // clouds
        for (const [x, y, s] of [[0.13, 6, 1], [0.33, 10, 0], [0.8, 5, 1]]) {
            const X = Math.round(W * x);
            px(X, y, 9 + s * 3, 2, '#ffffff'); px(X + 2, y - 1, 5 + s * 2, 1, '#ffffff'); px(X + 3 + s, y - 2, 3, 1, '#ffffff'); px(X + 1, y + 2, 7 + s * 3, 1, '#dcf0fa');
        }
        // mountains
        for (let x = 0; x < W; x++) {
            const h = Math.round(2.4 + 1.8 * Math.sin(x * 0.19 + 1) + 1.2 * Math.sin(x * 0.47));
            px(x, 18 - h, 1, h + 1, '#5f9b86');
            if (h > 3) px(x, 18 - h, 1, 1, '#8fc4a8');
        }
        // canopy frame
        px(0, 0, W, 2, INK); px(0, 2, W, 1, tone.deep);
        for (let y = 2; y < 18; y++) {
            const d = Math.round((18 - y) * 0.45);
            px(Math.round(W * 0.28) + d - 4, y, 3, 1, INK); px(Math.round(W * 0.28) + d - 1, y, 1, 1, tone.deep);
            px(Math.round(W * 0.72) - d + 1, y, 3, 1, INK); px(Math.round(W * 0.72) - d, y, 1, 1, tone.deep);
        }
        // gun sight
        const m = Math.round(W / 2);
        for (const [x, y, w, h] of [[-6, 9, 4, 1], [3, 9, 4, 1], [0, 5, 1, 3], [0, 9, 1, 1], [0, 12, 1, 2]]) px(m + x, y, w, h, '#1f7a4d');
    }

    function shell() {
        px(0, 19, W, H - 19, tone.base);
        for (let x = 0; x < W; x++) { // rounded glare shield
            const t = Math.abs(x / (W - 1) - 0.5) * 2;
            const top = 15 + Math.round(t ** 3 * 3);
            px(x, top, 1, 20 - top, INK);
            px(x, top, 1, 1, '#39434a');
        }
        px(0, 20, W, 1, tone.light);
        px(0, H - 2, W, 2, tone.dark);
        for (const [x, y] of [[1, 22], [W - 3, 22], [1, H - 5], [W - 3, H - 5]]) { px(x, y, 2, 2, tone.deep); px(x, y, 1, 1, tone.light); }
    }

    function gauge(cx, cy, v) {
        disc(cx, cy + 1, 12, tone.dark);
        disc(cx, cy, 12, tone.deep);
        disc(cx, cy, 11, '#39434a');
        disc(cx, cy, 10, INK);
        const at = (t, r) => { const a = (-210 + 240 * t) * Math.PI / 180; return [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]; };
        for (let i = 0; i <= 40; i++) { const [x, y] = at(i / 40, 9); px(x, y, 1, 1, i / 40 <= v + 0.001 ? NEEDLE : '#4a555c'); }
        for (let i = 0; i <= 6; i++) { const [x, y] = at(i / 6, 7); px(x, y, 1, 1, IVORY); }
        for (let r = 0; r <= 6; r += 0.5) { const [x, y] = at(v, r); px(x, y, r < 4 ? 2 : 1, r < 4 ? 2 : 1, NEEDLE); }
        disc(cx, cy, 1, IVORY);
        px(cx - 6, cy - 7, 2, 1, '#5b676e'); px(cx - 7, cy - 6, 1, 2, '#5b676e'); // glint
    }

    function plate(cx, y, label, value) {
        const w = textWidth(label) + 3 + textWidth(value) + 6;
        const x = Math.round(cx - w / 2);
        box(x, y, w, 11, INK);
        text(label, x + 3, y + 2, IVORY);
        text(value, x + 3 + textWidth(label) + 3, y + 2, NEEDLE);
    }

    function lamp(x, y, w, label, n, lit) {
        box(x, y + 1, w, 13, tone.dark);
        box(x, y, w, 13, n ? lit : INK);
        if (n) { px(x + 1, y + 1, w - 2, 1, '#ffffff66'); px(x + 1, y + 11, w - 2, 1, '#00000033'); }
        text(label, x + 4, y + 3, n ? INK : '#78848b');
        const s = String(n);
        text(s, x + w - 4 - textWidth(s), y + 3, n ? INK : '#78848b');
    }

    function draw() {
        if (!W) return;
        sky(); shell();
        const lampW = Math.min(44, Math.round(W * 0.3));
        const lampX = W - lampW - 5;
        const room = lampX - 4;
        const a = Math.round(room * 0.25);
        const b = Math.round(room * 0.74);
        gauge(a, 32, shown.on);
        gauge(b, 32, shown.size);
        plate(a, 45, '확장', target.onText);
        plate(b, 45, '파일', target.sizeText);
        lamp(lampX, 24, lampW, '변경', target.change, NEEDLE);
        lamp(lampX, 40, lampW, '주의', target.warn, '#ffd23f');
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
        resize() {
            const width = canvas.parentElement.clientWidth;
            if (!width) return;
            const dpr = window.devicePixelRatio || 1;
            const dot = Math.max(1, Math.min(Math.floor(width * dpr / MIN_W), Math.round(3.2 * dpr)));
            const next = Math.ceil(width * dpr / dot);
            if (next === W) return;
            W = next;
            canvas.width = W;
            canvas.height = H;
            canvas.style.width = `${W * dot / dpr}px`;
            canvas.style.height = `${H * dot / dpr}px`;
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
