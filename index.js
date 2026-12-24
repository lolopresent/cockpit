// 🛩️ 콕피트 (cockpit)
// Kept tiny on purpose: it only adds two buttons. The panel, its styles and the
// dictionary are downloaded when the panel is opened for the first time.
const VERSION = '1.7.0';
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

function loadPanel() {
    panel ??= Promise.all([
        import('./panel.js'),
        new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = new URL('./panel.css', import.meta.url).href;
            link.onload = resolve;
            link.onerror = reject;
            document.head.append(link);
        }),
    ]).then(([module]) => module);
    return panel;
}

async function open() {
    try {
        await (await loadPanel()).openDialog(sizes);
    } catch (e) {
        console.error('[cockpit]', e);
        panel = null;
        toastr.error('화면을 불러오지 못했어요. 연결을 확인하고 다시 눌러 주세요.', '콕피트');
    }
}

function addButtons() {
    const host = document.getElementById('extensions_settings2');
    if (host && !document.getElementById('cockpit_settings')) {
        host.insertAdjacentHTML('beforeend', `
<div id="cockpit_settings" class="extension_settings"><div class="inline-drawer">
  <div class="inline-drawer-toggle inline-drawer-header">
    <b><i class="fa-solid fa-jet-fighter"></i> 콕피트 <small>v${VERSION}</small></b>
    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
  </div>
  <div class="inline-drawer-content"><div class="dg-entry">
    <span>깔린 확장이 뭐 하는 건지 보고, 묶음으로 켜고 꺼요.</span>
    <button type="button" class="menu_button">콕피트 열기</button>
  </div></div>
</div></div>`);
        document.querySelector('#cockpit_settings .menu_button').addEventListener('click', open);
    }
    const menu = document.getElementById('extensionsMenu');
    if (menu && !document.getElementById('cockpit_wand')) {
        menu.insertAdjacentHTML('beforeend', `
<div id="cockpit_wand" class="list-group-item flex-container flexGap5 interactable" tabindex="0">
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
