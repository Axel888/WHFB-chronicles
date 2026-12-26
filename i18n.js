/* ==========================================================================
 * Проект: Летопись Старого Света (WHFB Chronicles)
 * Автор: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * Все права на интерфейс, компиляцию карты и исходный код принадлежат автору.
 * Модуль локализации (RU / EN)
 * ========================================================================== */

const I18N_DICT = {
    ru: {
        pageTitle: 'Хроники WHFB',
        headerTitle: 'Летопись Старого Света',
        menuToggleTitle: 'Свернуть / развернуть меню',
        langSwitchTitle: 'Switch language to English',
        secEra: '1. Активная эпоха',
        btnAddEraTitle: 'Добавить эпоху',
        btnEditEraTitle: 'Переименовать эпоху',
        btnDelEraTitle: 'Удалить эпоху',
        allErasOption: '🌐 Все эпохи (обзор)',
        secToolsDesktop: '2. Инструменты (1–4)',
        secToolsMobile: '2. Инструменты',
        btnUndoTitle: 'Отменить (Ctrl + Z)',
        btnRedoTitle: 'Вернуть (Ctrl + Shift + Z)',
        modeView: '🖐 Обзор',
        modeViewTitle: 'Клавиша 1',
        modePin: '🚩 Флажок',
        modePinTitle: 'Клавиша 2',
        modeFill: '🎨 Заливка',
        modeFillTitle: 'Клавиша 3',
        modeLabel: '📝 Подпись',
        modeLabelTitle: 'Клавиша 4',
        fillAdd: 'Добавить',
        fillRemove: 'Убрать',
        fillHintDesktop: 'Кликните или проведите с зажатой ЛКМ по регионам',
        fillHintMobile: 'Нажмите или проведите пальцем по регионам',
        secFactions: '3. Фракции',
        btnNewFaction: '+ Новая',
        factionSearchPh: 'Поиск фракции...',
        dimOthersLabel: 'Приглушать другие фракции',
        secPins: '4. Флажки и хроника',
        statRead: 'Прочитано',
        statReading: 'Читаю',
        statPlan: 'В планах',
        pinSearchPh: 'Поиск по книге или персонажу...',
        filterAll: 'Все статусы чтения',
        filterRead: '✅ Прочитано',
        filterReading: '📖 Читаю',
        filterPlan: '⏳ В планах',
        toggleLabelsLabel: 'Показывать названия регионов',
        secData: '5. Данные и карта',
        btnLoadJson: '📥 Загрузить файл настроек',
        btnLoadJsonTitle: 'Загрузить сохранённый файл настроек из другой папки',
        btnSaveJson: '💾 Скачать файл настроек (бэкап)',
        btnClearPaint: '🧹 Сброс заливки эпохи',
        footerTitle: 'Летопись Старого Света',
        footerDisclaimer: 'Неофициальный фанатский проект.',
        footerCopyright: 'Warhammer Fantasy © Games Workshop.',
        statusDesktop: 'ПКМ или колесо — двигать карту, клавиши 1–4 — инструменты',
        statusMobView: '1 палец — двигать карту, 2 пальца — масштаб',
        statusMobTool: 'Стик — двигать карту, удержание — перенос метки',
        mapNotFound: 'Файл карты не найден',
        // Модальные окна
        modalPinTitleNew: 'Новый флажок',
        modalPinTitleEdit: 'Карточка события',
        lblPinName: 'Имя персонажа или события',
        lblPinFaction: 'Фракция',
        lblPinBook: 'Книга и цикл',
        lblPinEras: 'Эпохи',
        lblPinStatus: 'Статус',
        lblPinNotes: 'Заметки',
        modalFacTitleNew: 'Новая фракция',
        modalFacTitleEdit: 'Редактировать фракцию',
        lblFacName: 'Название фракции',
        lblFacColor: 'Цвет на карте',
        modalEraTitleNew: 'Новая эпоха',
        modalEraTitleEdit: 'Переименовать эпоху',
        lblEraName: 'Название эпохи',
        modalLabelTitleNew: 'Новое название региона',
        modalLabelTitleEdit: 'Редактировать название',
        lblLabelText: 'Текст на карте',
        lblLabelSize: 'Размер шрифта (px)',
        modalConfirmTitle: 'Подтверждение',
        btnDelete: 'Удалить',
        btnCancel: 'Отмена',
        btnSave: 'Сохранить',
        btnConfirm: 'Подтвердить',
        // Уведомления (toasts) и диалоги
        toastLastEra: 'Нельзя удалить последнюю эпоху',
        confirmDelEra: 'Удалить эпоху «{name}» и её заливку?',
        toastEraDeleted: 'Эпоха удалена',
        toastSelectEraForFill: 'Выберите конкретную эпоху для заливки',
        toastSelectFacMob: 'Выберите фракцию в меню (☰)',
        toastSelectFacDesk: 'Выберите фракцию в списке слева',
        toastFacUpdated: 'Фракция обновлена',
        toastFacAdded: 'Фракция добавлена',
        toastLastFac: 'Нельзя удалить последнюю фракцию',
        confirmDelFac: 'Удалить фракцию «{name}» и стереть её заливку со всех эпох?',
        toastFacDeleted: 'Фракция удалена',
        toastDragPin: 'Перетащите флажок в нужное место',
        toastDragLabel: 'Перетащите подпись в нужное место',
        toastPinPosSaved: 'Позиция флажка сохранена',
        toastLabelPosSaved: 'Позиция подписи сохранена',
        confirmClearPaint: 'Очистить заливку текущей эпохи?',
        toastPaintCleared: 'Заливка текущей эпохи очищена',
        toastEnterPinName: 'Введите имя персонажа или события',
        toastSelectOneEra: 'Выберите хотя бы одну эпоху',
        toastPinUpdated: 'Флажок обновлён',
        toastPinAdded: 'Флажок добавлен',
        confirmDelPin: 'Удалить этот флажок?',
        toastPinDeleted: 'Флажок удалён',
        toastEnterLabel: 'Введите название региона',
        toastLabelUpdated: 'Подпись обновлена',
        toastLabelAdded: 'Подпись добавлена',
        confirmDelLabel: 'Удалить это название региона?',
        toastLabelDeleted: 'Подпись удалена',
        toastJsonLoaded: 'Файл настроек загружен',
        toastJsonError: 'Ошибка при чтении файла',
        toastAutoSaveOk: 'Автосохранение уже работает автоматически в warhammer_chronicles_auto.json',
        toastAutoSaveExe:
            'Запустите программу через «Летопись Старого Света.exe», чтобы включить автосохранение в файл.',
        toastUndone: 'Действие отменено',
        toastRedone: 'Действие возвращено',
        editBtnTitle: 'Редактировать',
        findPinTitle: 'Найти на карте',
        joyTitle: 'Джойстик перемещения карты',
        zoomInTitle: 'Приблизить',
        zoomOutTitle: 'Отдалить',
        undoTitleMob: 'Отменить',
        redoTitleMob: 'Вернуть',
    },
    en: {
        pageTitle: 'WHFB Chronicles',
        headerTitle: 'Chronicles of the Old World',
        menuToggleTitle: 'Collapse / expand menu',
        langSwitchTitle: 'Переключить язык на русский',
        secEra: '1. Active Era',
        btnAddEraTitle: 'Add era',
        btnEditEraTitle: 'Rename era',
        btnDelEraTitle: 'Delete era',
        allErasOption: '🌐 All Eras (Overview)',
        secToolsDesktop: '2. Tools (1–4)',
        secToolsMobile: '2. Tools',
        btnUndoTitle: 'Undo (Ctrl + Z)',
        btnRedoTitle: 'Redo (Ctrl + Shift + Z)',
        modeView: '🖐 Pan',
        modeViewTitle: 'Key 1',
        modePin: '🚩 Pin',
        modePinTitle: 'Key 2',
        modeFill: '🎨 Paint',
        modeFillTitle: 'Key 3',
        modeLabel: '📝 Label',
        modeLabelTitle: 'Key 4',
        fillAdd: 'Add',
        fillRemove: 'Erase',
        fillHintDesktop: 'Click or drag with LMB across regions',
        fillHintMobile: 'Tap or drag your finger across regions',
        secFactions: '3. Factions',
        btnNewFaction: '+ New',
        factionSearchPh: 'Search faction...',
        dimOthersLabel: 'Dim other factions',
        secPins: '4. Pins & Chronicle',
        statRead: 'Read',
        statReading: 'Reading',
        statPlan: 'Planned',
        pinSearchPh: 'Search book or character...',
        filterAll: 'All reading statuses',
        filterRead: '✅ Read',
        filterReading: '📖 Reading',
        filterPlan: '⏳ Planned',
        toggleLabelsLabel: 'Show region names',
        secData: '5. Data & Map',
        btnLoadJson: '📥 Load Settings File',
        btnLoadJsonTitle: 'Load a saved settings JSON file',
        btnSaveJson: '💾 Download Backup (JSON)',
        btnClearPaint: '🧹 Clear Era Paint',
        footerTitle: 'Chronicles of the Old World',
        footerDisclaimer: 'Unofficial fan project.',
        footerCopyright: 'Warhammer Fantasy © Games Workshop.',
        statusDesktop: 'RMB or Wheel — pan/zoom map, keys 1–4 — tools',
        statusMobView: '1 finger — pan map, 2 fingers — zoom',
        statusMobTool: 'Stick — pan map, hold — move marker',
        mapNotFound: 'Map file not found',
        // Modals
        modalPinTitleNew: 'New Event Pin',
        modalPinTitleEdit: 'Event Card',
        lblPinName: 'Character or event name',
        lblPinFaction: 'Faction',
        lblPinBook: 'Book & Series',
        lblPinEras: 'Eras',
        lblPinStatus: 'Status',
        lblPinNotes: 'Notes',
        modalFacTitleNew: 'New Faction',
        modalFacTitleEdit: 'Edit Faction',
        lblFacName: 'Faction name',
        lblFacColor: 'Map color',
        modalEraTitleNew: 'New Era',
        modalEraTitleEdit: 'Rename Era',
        lblEraName: 'Era name',
        modalLabelTitleNew: 'New Region Label',
        modalLabelTitleEdit: 'Edit Region Label',
        lblLabelText: 'Text on map',
        lblLabelSize: 'Font size (px)',
        modalConfirmTitle: 'Confirmation',
        btnDelete: 'Delete',
        btnCancel: 'Cancel',
        btnSave: 'Save',
        btnConfirm: 'Confirm',
        // Toasts & dialogs
        toastLastEra: 'Cannot delete the last era',
        confirmDelEra: 'Delete era "{name}" and its painted regions?',
        toastEraDeleted: 'Era deleted',
        toastSelectEraForFill: 'Select a specific era to paint regions',
        toastSelectFacMob: 'Select a faction in the menu (☰)',
        toastSelectFacDesk: 'Select a faction from the list on the left',
        toastFacUpdated: 'Faction updated',
        toastFacAdded: 'Faction added',
        toastLastFac: 'Cannot delete the last faction',
        confirmDelFac: 'Delete faction "{name}" and erase its territories across all eras?',
        toastFacDeleted: 'Faction deleted',
        toastDragPin: 'Drag the pin to the desired location',
        toastDragLabel: 'Drag the label to the desired location',
        toastPinPosSaved: 'Pin position saved',
        toastLabelPosSaved: 'Label position saved',
        confirmClearPaint: 'Clear all painted regions for the current era?',
        toastPaintCleared: 'Current era paint cleared',
        toastEnterPinName: 'Enter a character or event name',
        toastSelectOneEra: 'Select at least one era',
        toastPinUpdated: 'Pin updated',
        toastPinAdded: 'Pin added',
        confirmDelPin: 'Delete this pin?',
        toastPinDeleted: 'Pin deleted',
        toastEnterLabel: 'Enter a region name',
        toastLabelUpdated: 'Label updated',
        toastLabelAdded: 'Label added',
        confirmDelLabel: 'Delete this region label?',
        toastLabelDeleted: 'Label deleted',
        toastJsonLoaded: 'Settings file loaded',
        toastJsonError: 'Error reading file',
        toastAutoSaveOk: 'Autosave is active in warhammer_chronicles_auto.json',
        toastAutoSaveExe: 'Launch via "Летопись Старого Света.exe" to enable file autosave.',
        toastUndone: 'Action undone',
        toastRedone: 'Action redone',
        editBtnTitle: 'Edit',
        findPinTitle: 'Locate on map',
        joyTitle: 'Map navigation joystick',
        zoomInTitle: 'Zoom in',
        zoomOutTitle: 'Zoom out',
        undoTitleMob: 'Undo',
        redoTitleMob: 'Redo',
    },
};

const PRESETS_EN = {
    eras: {
        era_legends: 'Time of Legends (The Sundering, Nagash, Sigmar)',
        era_legends_mob: 'Time of Legends',
        era_karl: 'Reign of Karl Franz',
        era_endtimes: 'The End Times',
    },
    factions: {
        empire: 'The Empire',
        dwarfs: 'Dwarfs (Dawi)',
        highelves: 'High Elves',
        darkelves: 'Dark Elves',
        woodelves: 'Wood Elves',
        undead: 'Undead / Nagash',
        skaven: 'Skaven',
        chaos: 'Warriors of Chaos',
        greenskins: 'Orcs & Goblins',
        bretonnia: 'Bretonnia',
        lizardmen: 'Lizardmen',
        cathay: 'Grand Cathay',
        tombkings: 'Tomb Kings',
        vampires: 'Vampire Counts',
    },
    pins: {
        1: {
            name: 'Malekith & Aenarion',
            book: 'The Sundering Trilogy',
            notes: 'Civil war on Ulthuan and Malekith’s fall into the Flame of Asuryan.',
        },
        2: {
            name: 'Naggarond (The Exodus)',
            book: 'Caledor (The Sundering)',
            notes: 'Founding of the Dark Elf kingdom in the Land of Chill.',
        },
        3: {
            name: 'Nagash (Khemri)',
            book: 'Rise of Nagash Trilogy',
            notes: 'Birth of necromancy in Nehekhara and creation of the Black Pyramid.',
        },
        4: {
            name: 'Sigmar Heldenhammer',
            book: 'Legend of Sigmar Trilogy',
            notes: 'Unification of the human tribes and the Battle of Black Fire Pass.',
        },
    },
    labels: {
        1: 'Naggaroth',
        2: 'Ulthuan',
        3: 'Lustria',
        4: 'The Empire',
        5: 'Bretonnia',
        6: 'Worlds Edge Mountains',
        7: 'Nehekhara',
        8: 'Grand Cathay',
    },
};

function detectInitialLang() {
    const saved = localStorage.getItem('wh_lang');
    if (saved === 'ru' || saved === 'en') return saved;
    const nav = (navigator.language || 'ru').toLowerCase();
    return nav.startsWith('ru') ? 'ru' : 'en';
}

let currentLang = detectInitialLang();

function t(key, vars = null) {
    const dict = I18N_DICT[currentLang] || I18N_DICT.ru;
    let str = dict[key] !== undefined ? dict[key] : I18N_DICT.ru[key] || key;
    if (vars) {
        Object.keys(vars).forEach((k) => {
            str = str.replace(`{${k}}`, vars[k]);
        });
    }
    return str;
}

function getLocalizedPresets(lang) {
    const isEn = lang === 'en';
    const eras = DEFAULT_ERAS.map((e) => ({
        ...e,
        name: isEn && PRESETS_EN.eras[e.id] ? PRESETS_EN.eras[e.id] : e.name,
    }));
    const factions = DEFAULT_FACTIONS.map((f) => ({
        ...f,
        name: isEn && PRESETS_EN.factions[f.id] ? PRESETS_EN.factions[f.id] : f.name,
    }));
    const pins = DEFAULT_PINS.map((p) => {
        const tr = isEn ? PRESETS_EN.pins[p.id] : null;
        return tr ? { ...p, name: tr.name, book: tr.book, notes: tr.notes } : { ...p };
    });
    const labels = DEFAULT_LABELS.map((l) => ({
        ...l,
        text: isEn && PRESETS_EN.labels[l.id] ? PRESETS_EN.labels[l.id] : l.text,
    }));
    return { eras, factions, pins, labels };
}

function applyStaticTranslations() {
    document.documentElement.lang = currentLang;
    document.title = t('pageTitle');

    const h1 = document.querySelector('.header h1');
    if (h1) h1.textContent = t('headerTitle');

    const menuBtn = document.getElementById('mobileMenuToggle');
    if (menuBtn) menuBtn.title = t('menuToggleTitle');

    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
        langBtn.textContent = currentLang.toUpperCase();
        langBtn.title = t('langSwitchTitle');
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
        el.placeholder = t(el.dataset.i18nPh);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        el.title = t(el.dataset.i18nTitle);
    });

    const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;
    const sb = document.getElementById('statusBar');
    if (sb && typeof state !== 'undefined') {
        if (isMob) {
            sb.textContent = state.mode === 'view' ? t('statusMobView') : t('statusMobTool');
        } else {
            sb.textContent = t('statusDesktop');
        }
    }
}

function setLanguage(lang, applyPresetData = false) {
    currentLang = lang === 'en' ? 'en' : 'ru';
    localStorage.setItem('wh_lang', currentLang);
    localStorage.setItem('wh_lang_chosen', '1');

    if (applyPresetData && typeof state !== 'undefined') {
        const presets = getLocalizedPresets(currentLang);
        const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;
        state.eras = presets.eras.map((e) =>
            isMob && e.id === 'era_legends'
                ? { ...e, name: currentLang === 'en' ? PRESETS_EN.eras.era_legends_mob : 'Время легенд' }
                : e,
        );
        state.factions = presets.factions;
        state.pins = presets.pins;
        state.labels = presets.labels;
        if (typeof saveState === 'function') saveState();
    }

    applyStaticTranslations();
    if (typeof renderEras === 'function') {
        renderEras();
        switchEra();
        renderFactions();
        renderPins();
        renderLabels();
    }
}

function toggleLanguage() {
    const next = currentLang === 'ru' ? 'en' : 'ru';
    const targetPresets = getLocalizedPresets(next);
    const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;

    state.eras.forEach((e) => {
        const stdRu = DEFAULT_ERAS.find((x) => x.id === e.id);
        const stdEn = targetPresets.eras.find((x) => x.id === e.id);
        if (stdRu && stdEn && (e.name === stdRu.name || e.name === 'Время легенд' || e.name === 'Time of Legends' || e.name === PRESETS_EN.eras[e.id])) {
            e.name = isMob && e.id === 'era_legends' ? (next === 'en' ? 'Time of Legends' : 'Время легенд') : stdEn.name;
        }
    });

    state.factions.forEach((f) => {
        const stdRu = DEFAULT_FACTIONS.find((x) => x.id === f.id);
        const stdEn = targetPresets.factions.find((x) => x.id === f.id);
        if (stdRu && stdEn && (f.name === stdRu.name || f.name === PRESETS_EN.factions[f.id])) {
            f.name = stdEn.name;
        }
    });

    state.pins.forEach((p) => {
        const stdRu = DEFAULT_PINS.find((x) => x.id === p.id);
        const stdEn = targetPresets.pins.find((x) => x.id === p.id);
        if (stdRu && stdEn && (p.name === stdRu.name || (PRESETS_EN.pins[p.id] && p.name === PRESETS_EN.pins[p.id].name))) {
            p.name = stdEn.name;
            p.book = stdEn.book;
            p.notes = stdEn.notes;
        }
    });

    state.labels.forEach((l) => {
        const stdRu = DEFAULT_LABELS.find((x) => x.id === l.id);
        const stdEn = targetPresets.labels.find((x) => x.id === l.id);
        if (stdRu && stdEn && (l.text === stdRu.text || l.text === PRESETS_EN.labels[l.id])) {
            l.text = stdEn.text;
        }
    });

    if (typeof saveState === 'function') saveState();
    setLanguage(next, false);
}

function syncHistoryLocale() {
    if (typeof state === 'undefined') return;
    const targetPresets = getLocalizedPresets(currentLang);

    state.pins.forEach((p) => {
        const stdRu = DEFAULT_PINS.find((x) => x.id === p.id);
        const stdEn = targetPresets.pins.find((x) => x.id === p.id);
        if (stdRu && stdEn && (p.name === stdRu.name || (PRESETS_EN.pins[p.id] && p.name === PRESETS_EN.pins[p.id].name))) {
            p.name = stdEn.name;
            p.book = stdEn.book;
            p.notes = stdEn.notes;
        }
    });

    state.labels.forEach((l) => {
        const stdRu = DEFAULT_LABELS.find((x) => x.id === l.id);
        const stdEn = targetPresets.labels.find((x) => x.id === l.id);
        if (stdRu && stdEn && (l.text === stdRu.text || l.text === PRESETS_EN.labels[l.id])) {
            l.text = stdEn.text;
        }
    });
}

function confirmWelcomeLang(lang) {
    const applyPresets = document.getElementById('welcomeApplyPresets').checked;
    setLanguage(lang, applyPresets);
    closeModal('welcomeLangModal');
}
