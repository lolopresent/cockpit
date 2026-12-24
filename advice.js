// What could be switched off, and why. Plain rules: nothing here asks an AI or changes a switch.

const kb = bytes => (bytes >= 1024 * 1000 ? `${(bytes / 1048576).toFixed(1)}MB` : `${Math.round(bytes / 1024)}KB`);
const TRIAL = /테스트|시험판|\btest\b|\bbeta\b|베타/i;
const SPEEDUP = /지연|버벅|최적화|로딩.{0,6}줄|속도.{0,4}(올|높|빠)/;
const bare = title => title.toLowerCase().replace(/[(（][^)）]*[)）]/g, '').replace(TRIAL, '').replace(/[^\p{L}\p{N}]/gu, '');

/** Built-in features that are on in the list but switched off inside their own settings. */
const IDLE = {
    tts: s => s.tts && !s.tts.enabled,
    vectors: s => s.vectors && !s.vectors.enabled_chats && !s.vectors.enabled_files && !s.vectors.enabled_world_info,
};

export const tipKey = names => [...names].sort().join(' + ');

/**
 * @returns {{key: string, names: string[], reason: string, sure: boolean}[]}
 * Several names: they do the same job and the person picks which to keep. `sure`: it can go without a second thought.
 */
export function advise(items, settings, fromAI = []) {
    const tips = [];
    const taken = new Set();
    const add = (list, reason, sure = false) => {
        const names = list.filter(i => !i.self).map(i => i.name);
        if (!names.length || names.length < list.length) return;
        // One extension shows up once, except that two different overlaps may share a member.
        if (names.length === 1 ? taken.has(names[0]) : tips.some(t => names.every(n => t.names.includes(n)))) return;
        names.forEach(n => taken.add(n));
        tips.push({ key: tipKey(names), names, reason, sure });
    };
    const idle = i => IDLE[i.name]?.(settings);

    for (const i of items) {
        if (idle(i)) add([i], '켜져 있지만 안쪽 설정이 꺼져 있어서 하는 일이 없어요', true);
        const need = i.needs.map(n => n.replace(/^third-party\//, '')).find(n => !items.some(x => x.folder === n));
        if (need) add([i], `같이 써야 하는 ‘${need}’ 확장이 꺼져 있거나 없어서 지금은 작동 안 해요`, true);
    }

    const twins = new Map();
    for (const i of items) { const key = bare(i.title); if (key) twins.set(key, [...(twins.get(key) || []), i]); }
    for (const group of twins.values()) if (group.length > 1) add(group, '이름이 같은 확장이에요. 하나만 켜도 돼요');

    const doing = role => items.filter(i => i.role === role && !idle(i));
    if (doing('memory').length > 1) add(doing('memory'), '모두 지난 대화를 기억해요. 겹치면 토큰이 더 들고 기억이 꼬일 수 있어요');
    if (doing('translate').length > 1) add(doing('translate'), '모두 채팅을 번역해요. 겹치면 번역이 두 번 될 수 있어요');

    for (const tip of fromAI) {
        const list = tip.names.map(n => items.find(i => i.name === n)).filter(Boolean);
        if (list.length === tip.names.length) add(list, tip.reason);
    }

    // Big files last. Extensions that others depend on, or that make things faster, are left alone.
    [...items].filter(i => i.size > 700 * 1024 && !i.off && !SPEEDUP.test(i.desc)).sort((x, y) => y.size - x.size).slice(0, 5)
        .forEach(i => add([i], `접속할 때마다 ${kb(i.size)}를 받아요. 안 쓰면 끄는 게 빨라요`));

    return tips;
}

/** The upside of switching one extension off, for its detail view. */
export function upside(item) {
    return [
        item.size > 10240 && `접속할 때 ${kb(item.size)} 덜 받아요`,
        item.role === 'memory' && '기억을 정리하고 넣는 데 쓰는 토큰이 줄어요',
        item.role === 'translate' && '번역에 쓰는 토큰이 줄어요',
    ].filter(Boolean).join('. ');
}
