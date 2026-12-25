// 🛩️ 콕피트 (cockpit)
// Kept tiny on purpose: it only adds two buttons. The panel, its styles and the
// dictionary are downloaded when the panel is opened for the first time.
const VERSION = '1.15.5';
const sizes = new Map(); // extension -> Map(path -> bytes), measured while the page loads
let panel = null;

const observer = new PerformanceObserver(list => {
    for (const e of list.getEntries()) {
        const at = e.name.indexOf('/scripts/extensions/');
        if (at < 0 || !e.name.startsWith(location.origin)) continue;
        const path = e.name.slice(location.origin.length).split('?')[0];
        const m = path.match(/^\/scripts\/extensions\/(third-party\/[^/]+|[^/]+)\//);
        if (!m || path.endsWith('/manifest.json')) continue;
        let name = m[1];
        try { name = decodeURIComponent(name); } catch { /* keep as is */ }
        if (!sizes.has(name)) sizes.set(name, new Map());
        sizes.get(name).set(path, Math.max(e.decodedBodySize || 0, sizes.get(name).get(path) || 0));
    }
});
observer.observe({ type: 'resource', buffered: true });

// The version is part of every address, so files of two versions can never mix after an update.
function loadPanel() {
    const again = panel === false ? `&retry=${Date.now()}` : ''; // a failed file is remembered by its address
    return panel ||= Promise.all([
        import(`./panel.js?v=${VERSION}${again}`),
        new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = new URL(`./panel.css?v=${VERSION}${again}`, import.meta.url).href;
            link.onload = resolve;
            link.onerror = () => reject(new Error('panel.css'));
            document.head.append(link);
        }),
    ]).then(([module]) => module);
}

let opening = false;

async function open() {
    if (opening) return;
    opening = true;
    const waiting = document.querySelectorAll('.cockpit-open');
    waiting.forEach(el => el.classList.add('cockpit-wait'));
    try {
        await (await loadPanel()).openDialog(sizes);
    } catch (e) {
        console.error('[cockpit]', e);
        panel = false;
        toastr.error('화면을 불러오지 못했어요. 한 번 더 누르거나 새로고침해 주세요.', '콕피트');
    }
    opening = false;
    waiting.forEach(el => el.classList.remove('cockpit-wait'));
}

function addButtons() {
    const host = document.getElementById('extensions_settings2');
    if (host && !document.getElementById('cockpit_settings')) {
        // Looks like every other extension's row, but one tap opens the panel.
        host.insertAdjacentHTML('beforeend', `
<div id="cockpit_settings" class="extension_settings"><div class="inline-drawer">
  <div class="inline-drawer-toggle inline-drawer-header cockpit-open interactable" role="button" tabindex="0" title="콕피트 열기">
    <b><i class="fa-solid fa-jet-fighter"></i> 콕피트 <small>v${VERSION}</small></b>
    <div class="inline-drawer-icon fa-solid fa-circle-chevron-right"></div>
  </div>
</div></div>`);
        const row = document.querySelector('#cockpit_settings .cockpit-open');
        // It carries the drawer classes for the theme's sake; stopping here keeps SillyTavern from unfolding it.
        row.addEventListener('click', e => { e.stopPropagation(); open(); });
        row.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    }
    const menu = document.getElementById('extensionsMenu');
    if (menu && !document.getElementById('cockpit_wand')) {
        menu.insertAdjacentHTML('beforeend', `
<div id="cockpit_wand" class="cockpit-open list-group-item flex-container flexGap5 interactable" tabindex="0">
  <div class="fa-solid fa-jet-fighter extensionsMenuExtensionButton"></div><span>콕피트</span>
</div>`);
        document.getElementById('cockpit_wand').addEventListener('click', open);
    }
}

addButtons();
{
    const { eventSource, event_types, eventTypes } = SillyTavern.getContext();
    eventSource.on((event_types || eventTypes).APP_READY, () => {
        addButtons();
        // Nothing keeps running after start-up.
        setTimeout(() => observer.disconnect(), 10000);
        const done = JSON.parse(sessionStorage.getItem('cockpit_applied') || 'null');
        sessionStorage.removeItem('cockpit_applied');
        if (done) toastr.success([done.on && `${done.on}개 켰어요.`, done.off && `${done.off}개 껐어요.`].filter(Boolean).join(' '), '콕피트');
    });
}
