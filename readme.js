// Reads an extension's own introduction (manifest description or README) and turns it into one short line.
const NOISE = /설치\s?(방법|법|후|하세요|해\s?주|하려|시\b|하고|:|$)|업데이트|재배포|배포|출처|허용|상업적|비공식|감사|누르면|눌러|열기|탭하면|메뉴 맨|동작\b|동작 \(|이상에서|환경을|햄버거|왼쪽 아래|오른쪽 위|라이[선센]스|저작권|버전|변경|주소|요구|필요합니다|주의|경고|문의|install|update|licen[cs]e|copyright|version|require|warning|note:|contents|changelog|screenshot|discord|ko-?fi|buy me|deprecated|no longer|maintain|distribut|credit the|affiliat|this guide|walk you|click |fork of|settings? panel|inspired|thanks|安装|更新|许可|版本|警告/i;
const ABOUT = /확장|플러그인|해\s?주는|보여|도와|있게|있습니다|있어요|합니다|해요|extension|plugin|adds?\b|allows?|lets? you|provides?|helps?|enables?|shows?|enhances?|插件|扩展|支持|提供/i;
const SELF = /이 확장|확장(입니다|이에요|프로그램)|this extension|extension (for|that|to)|extension is|A SillyTavern|扩展|插件/i;
const HANGUL = /[가-힣]/g;

/** Plain-text lines of a README, without code, tables, images, badges and links. */
function lines(markdown) {
    return markdown.slice(0, 12000)
        .replace(/^\uFEFF?---\n[\s\S]*?\n---\n/, '')
        .replace(/```[\s\S]*?(```|$)/g, '\n')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<(script|style|details)[\s\S]*?<\/\1>/gi, '\n')
        .replace(/\[?!\[[^\]]*\](\([^)]*\)|\[[^\]]*\])(\]\([^)]*\))?/g, '')
        .replace(/<h(\d)[^>]*>/gi, '\n\n# ').replace(/<\/?(p|div|h\d|li|td|tr)\b[^>]*>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]*>/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (_, e) => ({ nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[e]))
        .split('\n').map(x => x.trim());
}

const EMPTY = /실리\s?태번|실리|silly\s?tavern|\bST\b|확장|프로그램|플러그인|extension|plugin|add-?on|기능|이에요|예요|입니다|이다|있어요|있습니다|위한|전용|용|새로운|간단한|작은|\b(an?|the|for|is|this|simple|small|my|new)\b|扩展|插件|酒馆/gi;

/** False for lines that only repeat the name or say "a SillyTavern extension". */
export function informs(text, title = '') {
    let rest = text.toLowerCase();
    for (const word of title.toLowerCase().split(/[^\p{L}\p{N}]+/u)) if (word.length > 1) rest = rest.replaceAll(word, ' ');
    const letters = (rest.replace(EMPTY, ' ').match(/\p{L}/gu) || []).length;
    return letters >= (/[가-힣一-龥ぁ-ヶ]/.test(text) ? 5 : 12);
}

const tidy = s => s.replace(/^[>\-*+•\s]+|^\d+[.)]\s+/g, '').replace(/[*_`~]{1,3}/g, '').replace(/^[^\p{L}\p{N}"“‘'(]+/u, '').replace(/\s+/g, ' ').trim();

const sentences = text => (text.match(/.{6,}?(?:[.!?](?=\s|$)|[。！？]|$)/gu) || [text]).slice(0, 3).map(x => x.trim());

/** Cuts at a word, for lists and long sentences. */
export function clip(s, max = 80) {
    return s.length <= max ? s : `${s.slice(0, max).replace(/[\s,·(]+\S*$/, '')}…`;
}

/** The line that best says what the extension does, or ''. */
export function introOf(markdown, title = '') {
    const found = [];
    let heading = '';
    let paragraph = [];
    let place = 0;
    let alert = false;
    const flush = () => {
        const raw = paragraph.join(' ');
        paragraph = [];
        if (!raw) return;
        const at = place++;
        sentences(tidy(raw)).forEach((text, n) => {
            const letters = (text.match(/\p{L}/gu) || []).length;
            const wide = /[가-힣一-龥ぁ-ヶ]/.test(text);
            if (letters < (wide ? 8 : 20) || letters < text.length * 0.5 || !informs(text, title) || /→|▸|➜|\S \| \S|(하|십|으|주|보)세요[.!]?$|시오[.!]?$/.test(text) || /https?:|\.(js|css|json|md)\b/.test(text)) return;
            let score = 30 - at * 4 - n * 3;
            if (NOISE.test(text)) score -= at ? 25 : 12; // the opening line may well be about updates or installing
            if (at && (NOISE.test(heading) || /\d+\.\d+/.test(heading))) score -= 20;
            if (at && /\d+\.\d+\.\d+/.test(text)) score -= 12;
            if (ABOUT.test(text)) score += 8;
            if (SELF.test(text)) score += 8;
            if (/^[-*+•]|^\d+[.)]/.test(raw)) score -= 8;
            if (/[:：]$/.test(text)) score -= 6;
            if (/^(또|그리고|하지만|단,|but|also|however|it )/i.test(text)) score -= 6;
            // A Korean line saves a translation, but only a nearby one says the same thing.
            if ((text.match(HANGUL) || []).length > letters * 0.4) score += 10;
            found.push({ text: text.replace(/[:：]$/, '').slice(0, 300), score });
        });
    };
    for (const line of lines(markdown)) {
        if (place > 14) break;
        const h = line.match(/^#{1,6}\s+(.*)/);
        if (/\[!\w+\]/.test(line)) { flush(); alert = true; continue; }
        if (alert && /^>/.test(line)) continue; // GitHub notice boxes are never the introduction
        alert = false;
        if (h || !line || /^\|/.test(line) || /^([-=*_]\s?){3,}$/.test(line)) {
            flush();
            if (h) heading = h[1];
        } else {
            if (/^([-*+•]|\d+[.)]|>)\s/.test(line)) flush();
            paragraph.push(line);
        }
    }
    flush();
    const best = found.sort((a, b) => b.score - a.score)[0];
    return best && best.score > 17 ? best.text : '';
}

export const isKorean = s => (s.match(HANGUL) || []).length > (s.match(/\p{L}/gu) || []).length * 0.25;

const KINDS = [
    ['translate', /번역|translat|翻译/i],
    ['memory', /기억|요약|memor|summar|记忆|总结/i],
    ['media', /이미지|그림|삽화|음악|BGM|음성|목소리|image|music|audio|voice|picture|图片|音/i],
    ['character', /캐릭터|페르소나|로어북|월드\s?인포|character|persona|lorebook|world\s?info|角色|世界书/i],
    ['writing', /프롬프트|프리셋|답변|문장|정규식|전개|prompt|preset|repl(y|ies)|respon[sc]e|regex|提示词|预设/i],
    ['look', /테마|폰트|글꼴|디자인|꾸미|theme|font|css|style|主题|字体/i],
];
/** The title decides if it can; otherwise whatever the description mentions first. */
export function kindOf(title, text) {
    for (const source of [title, text]) {
        const hits = KINDS.map(([kind, re]) => [kind, source.search(re)]).filter(([, at]) => at >= 0).sort((a, b) => a[1] - b[1]);
        if (hits.length) return hits[0][0];
    }
    return 'tool';
}

/** The first sentence that says something, for a manifest's own description. */
export const firstOf = (text, title) => (text.length < 8 ? '' : sentences(text).find(x => informs(x, title) && !/→|▸/.test(x)) || '');

/* ---------- one voice: short, ending in "-요" ---------- */

const BASE = 0xAC00;
const split = ch => { const n = ch.charCodeAt(0) - BASE; return n >= 0 && n < 11172 ? [Math.floor(n / 588), Math.floor(n % 588 / 28), n % 28] : null; };
const join = (a, v, f = 0) => String.fromCharCode(BASE + a * 588 + v * 28 + f);
// Verbs whose final ㄹ disappears before -ㅂ니다 and -ㄴ다
const L_DROP = { 만드: '만들어', 드: '들어', 여: '열어', 푸: '풀어', 거: '걸어', 다: '달아', 아: '알아', 느: '늘어', 부: '불어', 그: '그어' };
const VOWEL = { 8: 9, 13: 14, 20: 6, 11: 10 }; // ㅗ→ㅘ ㅜ→ㅝ ㅣ→ㅕ ㅚ→ㅙ

/** "보여주" → "보여줘요", "만드" → "만들어요" (stem without its ending). */
function soft(stem) {
    const last = stem.slice(-1);
    const parts = split(last);
    if (!parts) return null;
    const [a, v, f] = parts;
    if (last === '하') return `${stem.slice(0, -1)}해요`;
    if (f) return `${stem}${v === 0 || v === 8 ? '아' : '어'}요`;
    if (stem.endsWith('만드')) return `${stem.slice(0, -1)}들어요`;
    if (/(^|\s|[가-힣])(열|풀|걸|달)$/.test(stem)) return `${stem}어요`;
    if (/(^|\s)[여푸거다아느드]$/.test(stem) && L_DROP[last]) return `${stem.slice(0, -1)}${L_DROP[last]}요`;
    if (v === 18) return `${stem.slice(0, -1)}${join(a, 4)}요`; // 쓰 → 써요, 끄 → 꺼요
    return `${stem.slice(0, -1)}${join(a, VOWEL[v] ?? v)}요`;
}

const noun = word => { const p = split(word.slice(-1)); return p && !p[2] ? `${word}예요` : `${word}이에요`; };

/** Turns any sentence ending into the friendly "-요" one. */
export function toYo(text) {
    const s = text.replace(/[\s.。!…:;,·]+$/, '');
    let m;
    // "…보여주는 확장이에요" and "…보여줘요" say the same; the second is shorter.
    if ((m = s.match(/^(.*[가-힣])는 (?:[가-힣A-Za-z]+ )?(?:확장|플러그인)(?:이에요|예요|입니다|이다)?$/))) { const v = /돕$/.test(m[1]) ? `${m[1].slice(0, -1)}도와요` : soft(m[1]); if (v) return v; }
    if (/요$/.test(s)) return s;
    if ((m = s.match(/^(.*(?:줄|높|붙|보|움직|녹|들))입니다$/))) return soft(`${m[1]}이`);
    if ((m = s.match(/^(.*)입니다$/))) return noun(m[1].trimEnd());
    if ((m = s.match(/^(.*[가-힣])습니다$/))) return soft(m[1]) ?? s;
    if ((m = s.match(/^(.*)([가-힣])니다$/))) { const p = split(m[2]); if (p?.[2] === 17) return soft(m[1] + join(p[0], p[1])) ?? s; }
    if ((m = s.match(/^(.*[가-힣])(이다)$/))) return noun(m[1]);
    if ((m = s.match(/^(.*[가-힣])는다$/))) return soft(m[1]) ?? s;
    if ((m = s.match(/^(.*)([가-힣])다$/))) { const p = split(m[2]); if (p?.[2] === 4) return soft(m[1] + join(p[0], p[1])) ?? s; if (/[있없]$/.test(m[2])) return `${m[1]}${m[2]}어요`; }
    if ((m = s.match(/^(.*)([함됨줌])$/))) return `${m[1]}${{ 함: '해요', 됨: '돼요', 줌: '줘요' }[m[2]]}`;
    if (/(확장|플러그인|도구|테마|메뉴|메모장|패널|버전|프로그램|모음|번역기|관리자|매니저)$/.test(s)) return noun(s);
    if (/[가-힣]$/.test(s)) return /기능$/.test(s) ? `${s}이 있어요` : `${s} 기능이 있어요`;
    return s;
}

const TERMS = [[/세계 정보|월드 정보/g, '월드인포'], [/사전 설정/g, '프리셋'], [/\{\{user\}\}/gi, '유저'], [/\{\{char\}\}/gi, '캐릭터'], [/확장 프로그램/g, '확장'], [/확장\s?\((Extension|확장)\)/gi, '확장'],
    [/\s?[({]*\{\{[^}]*\}\}[)}]*/g, ''], [/실리태번\s?\(\s?(SillyTavern|실리태번)\s?\)|SillyTavern\s?\(\s?실리태번\s?\)/gi, 'SillyTavern'], [/^(이|본|해당) (확장|플러그인)(은|는|을 사용하면)\s*/, ''], [/^[^,]{1,30}?(은|는) (?=SillyTavern(용|에서|을 위한))/, ''], [/SillyTavern(용|을 위한|의)?\s+(?=([가-힣A-Za-z·]+ )*확장)/g, ''], [/SillyTavern/g, '실리태번']];

/** Shortens without ever ending in "…". Korean keeps its verb last, so what goes is the beginning. */
function shorten(text, max) {
    let s = text;
    if (s.length > max) s = s.replace(/\s*[(（][^()（）]*[)）]/g, '');
    if (s.length > max) {
        const parts = s.split(/(?<=[,，]|하고|하며|해서|이며|되고|으로써)\s+(?!있|싶|나서|나면)/);
        for (let n = 1; n < parts.length && s.length > max; n++) {
            const rest = parts.slice(n).join(' ');
            if (rest.length < 16) break;
            if (/^(그|이|저|해당) /.test(rest)) continue; // would point at something that was cut away
            s = rest;
        }
        s = s.replace(/^(또는|그리고|및|또한|혹은)\s+/, '');
    }
    return s;
}

/** One friendly line, two at most. */
export function polish(text, max = 60) {
    let s = text.replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (!isKorean(s)) return clip(s, 80); // could not be translated
    for (const [from, to] of TERMS) s = s.replace(from, to);
    return toYo(shorten(toYo(s.trim()), max));
}

/** The README as an AI should see it: no code, pictures, install steps or version history. */
export function readable(markdown, max = 3000) {
    const parts = lines(markdown).join('\n').split(/\n(?=#{1,6}\s)/);
    return parts.filter((part, i) => !i || !/^#+\s.*(설치|업데이트|변경|라이[선센]스|저작권|install|changelog|licen[cs]e|credit|安装|更新)/i.test(part))
        .join('\n').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim().slice(0, max);
}
