// What could be switched off, and why. Plain rules: nothing here asks an AI or changes a switch.

const kb = bytes => (bytes >= 1024 * 1000 ? `${(bytes / 1048576).toFixed(1)}MB` : `${Math.round(bytes / 1024)}KB`);
const TRIAL = /테스트|시험판|\btest\b|\bbeta\b|베타/i;
const bare = title => title.toLowerCase().replace(/[(（][^)）]*[)）]/g, '').replace(TRIAL, '').replace(/[^\p{L}\p{N}]/gu, '');

/** Built-in features that are on in the list but switched off inside their own settings. */
const IDLE = {
    tts: s => s.tts && !s.tts.enabled,
    vectors: s => s.vectors && !s.vectors.enabled_chats && !s.vectors.enabled_files && !s.vectors.enabled_world_info,
};

/**
 * @returns {{name: string, reason: string, sure: boolean}[]} `sure` means it can go without a second thought.
 */
export function advise(items, settings, fromAI = {}) {
    const found = new Map();
    const add = (item, reason, sure = false) => { if (!found.has(item.name) && !item.self) found.set(item.name, { name: item.name, reason, sure }); };

    for (const i of items) {
        if (IDLE[i.name]?.(settings)) add(i, '켜져 있지만 안쪽 설정이 꺼져 있어서 하는 일이 없어요', true);
        const need = i.needs.map(n => n.replace(/^third-party\//, '')).find(n => !items.some(x => x.folder === n));
        if (need) add(i, `같이 써야 하는 ‘${need}’ 확장이 꺼져 있거나 없어서 지금은 작동 안 해요`, true);
    }

    const twins = new Map();
    for (const i of items) { const key = bare(i.title); if (key) twins.set(key, [...(twins.get(key) || []), i]); }
    for (const group of twins.values()) {
        if (group.length < 2) continue;
        const extra = group.find(i => TRIAL.test(i.title)) || group[1];
        add(extra, `이름이 같은 ‘${group.find(i => i !== extra).title}’도 켜져 있어요. 하나만 켜도 돼요`, TRIAL.test(extra.title));
    }

    const memory = items.filter(i => i.role === 'memory' && !IDLE[i.name]?.(settings));
    const main = memory.find(i => !i.system);
    if (main) for (const i of memory) if (i !== main) add(i, `‘${main.title}’도 기억을 맡고 있어요. 겹치면 토큰이 더 들고 기억이 꼬일 수 있어요`, i.name === 'memory');
    const translators = items.filter(i => i.role === 'translate');
    const chief = translators.find(i => !i.system);
    if (chief) for (const i of translators) if (i !== chief) add(i, `번역은 ‘${chief.title}’도 해요. 둘 다 쓰지 않으면 하나는 꺼도 돼요`);

    for (const i of items) if (fromAI[i.name]) add(i, fromAI[i.name]);

    // Big files last. Extensions that others depend on are left alone.
    [...items].filter(i => i.size > 700 * 1024 && !i.off).sort((a, b) => b.size - a.size).slice(0, 5)
        .forEach(i => add(i, `접속할 때마다 ${kb(i.size)}를 받아요. 안 쓰면 끄는 게 빨라요`));

    return [...found.values()];
}

/** The upside of switching one extension off, for its detail view. */
export function upside(item) {
    return [
        item.size > 10240 && `접속할 때 ${kb(item.size)} 덜 받아요`,
        item.role === 'memory' && '기억을 정리하고 넣는 데 쓰는 토큰이 줄어요',
        item.role === 'translate' && '번역에 쓰는 토큰이 줄어요',
    ].filter(Boolean).join('. ');
}
