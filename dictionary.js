// Built-in Korean descriptions. Key = folder (repository) name, matched without case or punctuation.
// c: category, d: one-line description, n: title to show instead of a Chinese one, off: what to know before turning it off
export const CATEGORIES = {
    memory: ['기억', 'fa-brain'],
    translate: ['번역', 'fa-language'],
    writing: ['글과 프롬프트', 'fa-feather'],
    character: ['캐릭터와 설정집', 'fa-address-card'],
    look: ['화면과 꾸미기', 'fa-palette'],
    media: ['그림과 소리', 'fa-image'],
    tool: ['도구', 'fa-screwdriver-wrench'],
    etc: ['아직 설명이 없는 확장', 'fa-circle-question'],
    system: ['실리 기본 기능', 'fa-cube'],
};

export const DICTIONARY = {
    // SillyTavern built-ins
    'assets': { c: 'system', n: '에셋 내려받기', d: '실리 공식 저장소에서 확장, 캐릭터, 효과음, 배경을 골라 내려받아요' },
    'attachments': { c: 'system', n: '데이터 뱅크', d: '채팅이나 캐릭터에 파일을 붙여 AI가 참고하게 해요', off: '채팅에 붙여 둔 파일을 AI가 못 읽어요.' },
    'caption': { c: 'system', n: '그림 설명', d: '올린 그림을 AI가 글로 설명해 채팅에 넣어요' },
    'connection-manager': { c: 'system', n: '연결 프로필', d: 'API, 모델, 프리셋을 한 묶음으로 저장해 두고 바꿔 써요', off: '연결 프로필을 쓰는 번역·기억 확장도 같이 멈출 수 있어요.' },
    'expressions': { c: 'system', n: '캐릭터 표정', d: '답변 감정에 맞춰 캐릭터 표정 그림(스프라이트)을 바꿔 보여줘요' },
    'gallery': { c: 'system', n: '갤러리', d: '캐릭터별 그림을 모아 봐요' },
    'memory': { c: 'system', n: '요약', d: '지난 대화를 요약해서 프롬프트에 넣어줘요. 다른 기억 확장을 쓰면 겹칠 수 있어요' },
    'quick-reply': { c: 'system', n: '퀵 리플라이', d: '입력창 위에 자주 쓰는 말이나 명령을 버튼으로 만들어 둬요', off: '퀵 리플라이 버튼이 모두 사라져요.' },
    'regex': { c: 'system', n: '정규식', d: '글을 규칙대로 찾아 바꾸거나 숨겨요', off: '상태창이나 카드 꾸미기가 코드 그대로 보일 수 있어요.' },
    'stable-diffusion': { c: 'system', n: '그림 만들기', d: 'NAI, ComfyUI 같은 걸로 채팅에서 바로 그림을 만들어요' },
    'token-counter': { c: 'system', n: '토큰 카운터', d: '글을 붙여 넣으면 토큰이 몇 개인지 세어줘요' },
    'translate': { c: 'system', n: '채팅 번역', d: '구글, DeepL 같은 번역기로 채팅을 번역해요' },
    'tts': { c: 'system', n: '음성 읽기 (TTS)', d: '답변을 목소리로 읽어줘요' },
    'vectors': { c: 'system', n: '벡터 저장소', d: '지금 대화와 비슷한 옛 메시지나 파일을 찾아 프롬프트에 넣어요' },

    // memory
    'bimangrok': { c: 'memory', d: '오래된 대화를 기록으로 바꿔 넣어 긴 채팅을 이어가요', off: '먼저 비망록 기록 탭에서 [숨김 모두 풀기]를 눌러 주세요. 안 그러면 숨겨진 메시지가 그대로 남아요.' },
    'ST-memoria': { c: 'memory', d: '턴마다 기억을 기록하고 지금 장면에 맞는 것만 골라 넣어요' },
    'ST-memoryVault': { c: 'memory', d: '약속, 장면, 이야기 흐름을 나눠서 보관해요' },
    'SillyTavern-MemoryBooks': { c: 'memory', d: '끝난 장면을 요약해서 로어북 항목으로 남겨요' },
    'Smart-Memory': { c: 'memory', d: '대화를 요약하고, 채팅별 기억과 오래 가는 기억을 따로 관리해요' },
    'SillyTavern-MessageSummarize': { c: 'memory', d: '메시지를 하나씩 따로 요약해서 기억으로 써요' },
    'Extension-Summaryception': { c: 'memory', d: '최근 대화는 두고, 오래된 대화는 여러 겹으로 요약해요' },
    'SillyTavern-ReMemory': { c: 'memory', d: '기억할 장면을 직접 골라 로어북에 남겨요' },
    'st-memory-enhancement': { c: 'memory', d: '인물, 사건, 물건을 표로 정리해 AI가 기억하게 해요' },

    // translation
    'ST-Interpres': { c: 'translate', d: 'AI로 말투를 살려 번역하고 화면에만 보여줘요. 내 입력도 영어로 바꿔 보낼 수 있어요' },
    'rosetta': { c: 'translate', d: 'AI 답을 줄마다 번역해서 원문과 같이 보여줘요' },
    'SillyTavern-Magic-Translation': { c: 'translate', d: '연결 프로필로 고른 AI가 채팅을 번역해요' },

    // writing
    'slice-taste': { c: 'writing', d: '조각 프롬프트를 프롬프트의 알맞은 자리에 넣어줘요' },
    'parabreak': { c: 'writing', d: '긴 문단을 나누고 대사를 따로 줄에 둬요' },
    'ST-Prompt-Template': { c: 'writing', n: '프롬프트 템플릿', d: '프롬프트와 로어북 안에서 조건문, 변수 같은 코드(EJS)를 쓸 수 있게 해요', off: '이 기능으로 만든 봇이나 프리셋이 제대로 안 돌아가요.' },
    'GuidedGenerations-Extension': { c: 'writing', d: '다음 답변의 방향을 짧게 지시하거나 고쳐 쓰게 해요' },
    'rewrite-extension': { c: 'writing', d: '메시지에서 고른 부분만 다시 쓰거나 줄이거나 늘려요' },
    'SillyTavern-MoreFlexibleContinues': { c: 'writing', d: '이어쓰기를 되돌리거나 다시 뽑을 수 있게 해요' },
    'SillyTavern-Roadway': { c: 'writing', d: '다음에 뭘 할지 막힐 때 전개 아이디어를 내줘요' },
    'st-stepped-thinking': { c: 'writing', d: '답변 전에 캐릭터의 속생각을 먼저 쓰게 해요. 그만큼 답이 느려져요' },
    'ST-FormatFixer': { c: 'writing', d: '따옴표, 별표, 띄어쓰기가 어긋난 글을 고쳐줘요' },
    'Extension-Objective': { c: 'writing', d: '목표를 정해 두면 AI가 그쪽으로 이야기를 끌고 가요' },
    'Extension-PromptInspector': { c: 'writing', d: 'AI에게 보내기 직전의 프롬프트를 열어 보고 고칠 수 있어요' },
    'SillyTavern-CustomPreset': { c: 'writing', d: '프리셋 속 프롬프트를 찾아보고 정리하기 쉽게 해요' },

    'Direction-Manager-DB': { c: 'writing', d: '규칙, AU, 캐릭터, 줄거리 지시를 따로 적어 두고 프롬프트에 넣어요' },
    'st-lemonaprom': { c: 'writing', d: '레모나 프리셋 구조에 맞춰 지시문을 끼워 넣어요' },
    'prompt-toggle': { c: 'writing', d: '자주 쓰는 지시문을 모아 두고 켜고 꺼요' },

    // characters and lore
    'teachmurim': { c: 'character', d: '무협·삼국지·선협 용어를 색칠하고 누르면 뜻을 보여줘요' },
    'statusline': { c: 'character', d: '입력창 위에 시간, 장소, 인물 상태를 한 줄로 띄워요' },
    'the-company-companion': { c: 'character', d: 'THE COMPANY 봇 전용 행동 버튼. 다른 봇에서는 아무것도 안 해요' },
    'SillyTavern-Tracker': { c: 'character', d: '인물과 장면 상태를 AI가 계속 추적해서 정리해요' },
    'SillyTavern-WTracker': { c: 'character', d: '정해 둔 항목대로 채팅 속 상태를 추적해요' },
    'SillyTavern-WorldInfoInfo': { c: 'character', d: '방금 답변에 어떤 로어북 항목이 쓰였는지 보여줘요' },
    'SillyTavern-WorldInfo-Recommender': { c: 'character', d: '대화 내용을 보고 로어북 항목을 추천하고 써줘요' },
    'SillyTavern-Character-Creator': { c: 'character', d: 'AI와 함께 캐릭터 카드를 만들어요' },
    'st-auto-tagger': { c: 'character', d: '캐릭터 카드에 CHUB 태그를 자동으로 붙여요' },
    'SillyTavern-EchoText': { c: 'character', d: '롤플과 따로 캐릭터와 문자를 주고받는 창을 띄워요' },

    'Ohshoong': { c: 'character', d: '내 롤플을 작품 삼아 떠드는 트위터 덕질판을 만들어요' },
    'SillyTavern-CharacterMemo': { c: 'character', d: '캐릭터마다 AI에게 안 보이는 개인 메모를 적어요' },
    'Battletale': { c: 'character', d: '롤플 속 전투를 주사위로 판정하는 턴제 전투를 해요' },
    'Chess': { c: 'character', d: '채팅방에서 캐릭터와 체스를 둬요' },

    // look
    'SillyTavern-MoonlitEchoesTheme': { c: 'look', d: '화면 전체를 깔끔한 테마로 바꿔요', off: '화면 모양이 기본 테마로 돌아가요.' },
    'SillyTavern-Dialogue-Colorizer': { c: 'look', d: '캐릭터마다 대사 색을 다르게 칠해요' },
    'SillyTavern-Dialogue-Colorizer-Plus': { c: 'look', d: '캐릭터마다 대사 색을 다르게 칠해요' },
    'SillyTavern-CssSnippets': { c: 'look', d: '꾸미기 CSS를 조각으로 나눠 켜고 꺼요', off: '여기에 저장한 CSS 꾸미기가 풀려요.' },
    'SillyTavern-LandingPage': { c: 'look', d: '실리를 열었을 때 보이는 첫 화면을 바꿔요' },
    'Extension-TopInfoBar': { c: 'look', d: '채팅 위에 채팅 목록, 검색, 새 채팅 버튼 줄을 달아요' },
    'Extension-TypingIndicator': { c: 'look', d: '답변을 쓰는 동안 “입력 중…” 표시를 보여줘요' },

    // media
    'st-image-auto-generation': { c: 'media', d: '답변 속 그림 태그를 읽어 자동으로 그림을 만들어요' },
    'Extension-Blip': { c: 'media', d: '글자가 하나씩 나오면서 효과음이 나요' },
    'Extension-Live2d': { c: 'media', d: '움직이는 Live2D 캐릭터를 화면에 띄워요' },
    'Extension-VRM': { c: 'media', d: '움직이는 3D(VRM) 캐릭터를 화면에 띄워요' },
    'Extension-RVC': { c: 'media', d: '읽어주는 목소리를 다른 목소리로 바꿔요' },
    'Extension-Speech-Recognition': { c: 'media', d: '말로 하면 글로 바꿔 입력해요' },

    'PocketTavern': { c: 'look', d: '메뉴와 채팅 화면을 정돈해서 쓰기 편하게 바꿔요' },

    // tools
    'ggang-copy': { c: 'tool', d: '채팅을 번호 범위로 골라 복사하고 태그와 줄바꿈을 정리해요' },
    'ggang-copy-test': { c: 'tool', d: '채팅을 번호 범위로 골라 복사하고 태그와 줄바꿈을 정리해요' },
    'Chat-TXT-Export': { c: 'tool', d: '채팅을 TXT 파일로 내려받아요' },
    'JS-Slash-Runner': { c: 'tool', n: '태번 헬퍼', d: '스크립트를 돌리고 채팅 안에 HTML 화면을 그려줘요', off: '태번 헬퍼에 넣은 스크립트와 HTML 상태창이 모두 멈춰요.' },
    'SillyTavern-LALib': { c: 'tool', d: '퀵 리플라이가 이걸 필요로 할 때가 있어요' },
    'credit-meter': { c: 'tool', d: 'API 크레딧이 얼마나 남았는지 보여줘요' },
    'quickstart': { c: 'tool', d: '확장 파일을 한꺼번에 미리 받아 로딩을 줄여요' },
    'cockpit': { c: 'tool', d: '지금 보고 있는 이 화면이에요. 여기서는 끌 수 없어요' },
    'Extension-Notebook': { c: 'tool', d: '실리 안에서 메모를 써요' },
    'Extension-WebSearch': { c: 'tool', d: '웹 검색 결과를 프롬프트에 넣어줘요' },
    'Extension-Silence': { c: 'tool', d: '소리 없는 음악을 틀어, 화면을 내려도 브라우저가 꺼지지 않게 도와줘요' },
    'SillyTavern-Timelines': { c: 'tool', d: '채팅의 갈래(분기)를 나무 그림으로 보고 옮겨 다녀요' },
};

export const normalize = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
const INDEX = new Map(Object.entries(DICTIONARY).map(([k, v]) => [normalize(k), v]));

/** Finds a built-in entry by folder name first, then by the repository name of the home page. */
export function lookup(folder, homePage) {
    const repo = String(homePage ?? '').replace(/\/+$/, '').replace(/\.git$/, '').split('/').pop();
    return INDEX.get(normalize(folder)) || (repo ? INDEX.get(normalize(repo)) : null) || null;
}
