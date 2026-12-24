// Reads an extension's own introduction (manifest description or README) and turns it into one short line.
const NOISE = /설치|업데이트|재배포|배포|출처|허용|상업적|비공식|감사|누르면|눌러|열기|탭하면|라이[선센]스|저작권|버전|변경|주소|요구|필요합니다|주의|경고|문의|install|update|licen[cs]e|copyright|version|require|warning|note:|contents|changelog|screenshot|discord|ko-?fi|buy me|deprecated|no longer|maintain|distribut|credit the|affiliat|this guide|walk you|click |fork of|settings? panel|inspired|thanks|安装|更新|许可|版本|警告/i;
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

const tidy = s => s.replace(/^[>\-*+•\s]+|^\d+[.)]\s+/g, '').replace(/[*_`~]{1,3}/g, '').replace(/^[^\p{L}\p{N}"“‘'(]+/u, '').replace(/\s+/g, ' ').trim();

const sentences = text => (text.match(/.{6,}?(?:[.!?](?=\s|$)|[。！？]|$)/gu) || [text]).slice(0, 3).map(x => x.trim());

/** Cuts at a word, for lists and long sentences. */
export function clip(s, max = 80) {
    return s.length <= max ? s : `${s.slice(0, max).replace(/[\s,·(]+\S*$/, '')}…`;
}

/** The line that best says what the extension does, or ''. */
export function introOf(markdown) {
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
            if (letters < (wide ? 8 : 20) || letters < text.length * 0.5 || /https?:|\.(js|css|json|md)\b/.test(text)) return;
            let score = 30 - at * 3 - n * 4;
            if (NOISE.test(text)) score -= 25;
            if (NOISE.test(heading)) score -= 20;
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
export const kindOf = text => KINDS.find(([, re]) => re.test(text))?.[0] || 'tool';
