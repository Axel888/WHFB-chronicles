/* ==========================================================================
 * Проект: Летопись Старого Света (WHFB Chronicles)
 * Автор: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * Все права на интерфейс, компиляцию карты и исходный код принадлежат автору.
 * ========================================================================== */
const MAP_IMAGE_SRC = 'map_base_hq.webp';

const DEFAULT_ERAS = [
    { id: 'era_legends', name: 'Время легенд (Раскол, Нагаш, Зигмар)' },
    { id: 'era_karl', name: 'Эпоха Карла Франца' },
    { id: 'era_endtimes', name: 'Конец Времён' },
];

const DEFAULT_FACTIONS = [
    { id: 'empire', name: 'Империя', color: '#dc2626' }, // алый красный
    { id: 'dwarfs', name: 'Гномы (Дави)', color: '#ea580c' }, // насыщенный медно-оранжевый
    { id: 'highelves', name: 'Высшие эльфы', color: '#0891b2' }, // яркий лазурно-бирюзовый (Лотерн)
    { id: 'darkelves', name: 'Тёмные эльфы', color: '#9333ea' }, // яркий пурпурно-фиолетовый
    { id: 'woodelves', name: 'Лесные эльфы', color: '#16a34a' }, // изумрудно-лесной зелёный
    { id: 'undead', name: 'Нежить / Нагаш', color: '#334155' }, // мрачный сланцево-пепельный
    { id: 'skaven', name: 'Скавены', color: '#84cc16' }, // кислотно-лаймовый (варп-камень)
    { id: 'chaos', name: 'Воины Хаоса', color: '#111827' }, // угольно-чёрный
    { id: 'greenskins', name: 'Орки и гоблины', color: '#4d7c0f' }, // тёмный оливково-болотный
    { id: 'bretonnia', name: 'Бретонния', color: '#4f46e5' }, // королевский индиго
    { id: 'lizardmen', name: 'Людоящеры', color: '#10b981' }, // нефритово-мятный
    { id: 'cathay', name: 'Великий Катай', color: '#b45309' }, // терракотово-бронзовый
    { id: 'tombkings', name: 'Цари Гробниц', color: '#eab308' }, // чистое золото Неехары
    { id: 'vampires', name: 'Графы Вампиров', color: '#881337' }, // тёмный бордово-винный
];

const DEFAULT_PINS = [
    {
        id: 1,
        xPercent: 22.5,
        yPercent: 34.0,
        name: 'Малекит и Аэнарион',
        faction: 'highelves',
        book: 'Цикл «История Раскола»',
        eras: ['era_legends'],
        status: 'Прочитано',
        notes: 'Гражданская война на Ултуане и падение Малекита в пламя Азуриана.',
    },
    {
        id: 2,
        xPercent: 14.0,
        yPercent: 21.0,
        name: 'Наггаронд (Исход)',
        faction: 'darkelves',
        book: '«Каледор» (История Раскола)',
        eras: ['era_legends', 'era_karl'],
        status: 'Прочитано',
        notes: 'Основание королевства тёмных эльфов в Земле Стужи.',
    },
    {
        id: 3,
        xPercent: 54.0,
        yPercent: 68.0,
        name: 'Нагаш (Кхемри)',
        faction: 'undead',
        book: 'Цикл «Возвышение Нагаша»',
        eras: ['era_legends'],
        status: 'Прочитано',
        notes: 'Зарождение некромантии в Неехаре и создание Чёрной Пирамиды.',
    },
    {
        id: 4,
        xPercent: 48.5,
        yPercent: 40.5,
        name: 'Зигмар Молотодержец',
        faction: 'empire',
        book: 'Цикл «Легенда о Зигмаре»',
        eras: ['era_legends'],
        status: 'Прочитано',
        notes: 'Объединение племён людей и битва на перевале Чёрного Огня.',
    },
];

const DEFAULT_LABELS = [
    { id: 1, xPercent: 14.0, yPercent: 24.0, text: 'Наггарот', size: 15 },
    { id: 2, xPercent: 22.5, yPercent: 37.5, text: 'Ултуан', size: 15 },
    { id: 3, xPercent: 20.0, yPercent: 65.0, text: 'Люстрия', size: 15 },
    { id: 4, xPercent: 49.0, yPercent: 38.0, text: 'Империя', size: 15 },
    { id: 5, xPercent: 42.0, yPercent: 43.0, text: 'Бретонния', size: 14 },
    { id: 6, xPercent: 56.5, yPercent: 46.0, text: 'Краесветные горы', size: 13 },
    { id: 7, xPercent: 53.0, yPercent: 65.0, text: 'Неехара', size: 15 },
    { id: 8, xPercent: 84.0, yPercent: 43.0, text: 'Великий Катай', size: 15 },
];

// Миграция и нормализация старых данных (исправляет счётчики и привязку к эпохам при старте)
function normalizeLoadedData() {
    let eras = JSON.parse(localStorage.getItem('wh_eras')) || DEFAULT_ERAS;
    if (!Array.isArray(eras) || !eras.length) eras = DEFAULT_ERAS;

    let activeEra = localStorage.getItem('wh_active_era') || eras[0].id;
    if (activeEra !== 'all' && !eras.some((e) => e.id === activeEra)) {
        activeEra = eras[0].id;
    }

    let pins = JSON.parse(localStorage.getItem('wh_pins')) || DEFAULT_PINS;
    pins = pins.map((p) => {
        let pinEras = Array.isArray(p.eras) ? p.eras : p.era ? [p.era] : [eras[0].id];
        pinEras = pinEras.filter((id) => eras.some((e) => e.id === id));
        if (!pinEras.length) pinEras = [eras[0].id];
        return { ...p, eras: pinEras };
    });

    return { eras, activeEra, pins };
}

const initNorm = normalizeLoadedData();

const state = {
    eraProvinces: {},
    mode: 'view',
    fillAction: 'add',
    eras: initNorm.eras,
    activeEra: initNorm.activeEra,
    factions: JSON.parse(localStorage.getItem('wh_factions')) || DEFAULT_FACTIONS,
    selectedFaction: null,
    pins: initNorm.pins,
    labels: JSON.parse(localStorage.getItem('wh_labels')) || DEFAULT_LABELS,
    history: [],
    redoStack: [],
    editingPinId: null,
    editingFactionId: null,
    editingEraMode: false,
    editingLabelId: null,
    pendingCoords: null,
};

function openDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open('WarhammerChroniclesDB', 2);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('storage')) {
                db.createObjectStore('storage');
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function dbPut(key, val) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('storage', 'readwrite');
        tx.objectStore('storage').put(val, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

async function dbGet(key) {
    const db = await openDB();
    return new Promise((resolve) => {
        const tx = db.transaction('storage', 'readonly');
        const req = tx.objectStore('storage').get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });
}

async function saveMapToDB(dataUrl) {
    await dbPut('mainMap', dataUrl);
}

async function loadMapFromDB() {
    return await dbGet('mainMap');
}

async function loadLayersFromDB() {
    const ep = await dbGet('eraProvinces');
    if (ep && Object.keys(ep).length) {
        state.eraProvinces = ep;
    } else {
        const lsBackup = localStorage.getItem('wh_era_provinces_backup');
        if (lsBackup) {
            try {
                state.eraProvinces = JSON.parse(lsBackup);
            } catch (e) {}
        }
    }
}

function getExportPayload() {
    const raw = JSON.stringify(
        {
            eras: state.eras,
            factions: state.factions,
            pins: state.pins,
            labels: state.labels,
            eraProvinces: state.eraProvinces,
        },
        null,
        2,
    );

    // Группируем провинции внутри каждой эпохи по 6 штук в строку для компактности и читаемости JSON
    return raw.replace(/"eraProvinces":\s*\{[\s\S]*?\n  \}/, (block) => {
        return block.replace(/(\{\n)([\s\S]*?)(\n    \})/g, (_, open, body, close) => {
            const entries = body
                .split(',\n')
                .map((s) => s.trim())
                .filter(Boolean);
            const lines = [];
            for (let i = 0; i < entries.length; i += 6) {
                lines.push('      ' + entries.slice(i, i + 6).join(', '));
            }
            return open + lines.join(',\n') + close;
        });
    });
}

let saveTimer = null;

async function saveState() {
    localStorage.setItem('wh_eras', JSON.stringify(state.eras));
    localStorage.setItem('wh_active_era', state.activeEra);
    localStorage.setItem('wh_factions', JSON.stringify(state.factions));
    localStorage.setItem('wh_pins', JSON.stringify(state.pins));
    localStorage.setItem('wh_labels', JSON.stringify(state.labels));

    try {
        localStorage.setItem('wh_era_provinces_backup', JSON.stringify(state.eraProvinces));
    } catch (e) {}
    await dbPut('eraProvinces', state.eraProvinces);
}

async function linkAutoSaveFile() {
    if (window.location.protocol.startsWith('http')) {
        await saveState();
        showToast('Автосохранение уже работает автоматически в warhammer_chronicles_auto.json');
        return;
    }
    showToast('Запустите программу через «Летопись Старого Света.exe», чтобы включить автосохранение в файл.');
}

function showToast(msg) {
    const box = document.getElementById('toastBox');
    box.textContent = msg;
    box.style.display = 'flex';
    clearTimeout(box._timer);
    box._timer = setTimeout(() => {
        box.style.display = 'none';
    }, 4200);
}

function hideToast() {
    const box = document.getElementById('toastBox');
    if (box) {
        clearTimeout(box._timer);
        box.style.display = 'none';
    }
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
