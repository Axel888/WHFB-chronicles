/* ==========================================================================
 * Проект: Летопись Старого Света (WHFB Chronicles)
 * Автор: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * Все права на интерфейс, компиляцию карты и исходный код принадлежат автору.
 * ========================================================================== */
let scale = 0.6,
    panX = 0,
    panY = 0;
let isPanning = false,
    isPaintingProvinces = false,
    dragMoved = false;
let startX = 0,
    startY = 0,
    draggedItem = null;
let dragHoldTimer = null,
    isDragArmed = false;
let dragStartClientX = 0,
    dragStartClientY = 0;
let dragOffsetX = 0,
    dragOffsetY = 0;

const mapContainer = document.getElementById('mapContainer');
const mapWrapper = document.getElementById('mapWrapper');
const IS_MOBILE = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (IS_MOBILE) document.body.classList.add('is-mobile');

function migrateDefaultFactionColors() {
    const updates = {
        highelves: { old: ['#3b82f6', '#0d9488', '#0ea5e9'], next: '#0891b2' },
        undead: { old: ['#0d9488', '#475569'], next: '#334155' },
        skaven: { old: ['#4d7c0f'], next: '#84cc16' },
        tombkings: { old: ['#ca8a04'], next: '#eab308' },
        dwarfs: { old: ['#d97706'], next: '#ea580c' },
    };
    let changed = false;
    state.factions.forEach((f) => {
        if (f.id === 'bretonnia' && f.name === 'Бретония') {
            f.name = 'Бретонния';
            changed = true;
        }
        const rule = updates[f.id];
        if (rule && f.color && rule.old.includes(f.color.toLowerCase())) {
            f.color = rule.next;
            changed = true;
        }
    });

    const labelMap = {
        НАГГАРОТ: 'Наггарот',
        УЛТУАН: 'Ултуан',
        ЛЮСТРИЯ: 'Люстрия',
        ИМПЕРИЯ: 'Империя',
        БРЕТОННИЯ: 'Бретонния',
        БРЕТОНИЯ: 'Бретонния',
        'КРАЕСВЕТНЫЕ ГОРЫ': 'Краесветные горы',
        НЕЕХАРА: 'Неехара',
        'ВЕЛИКИЙ КАТАЙ': 'Великий Катай',
    };
    state.labels.forEach((l) => {
        if (labelMap[l.text]) {
            l.text = labelMap[l.text];
            changed = true;
        }
    });

    if (changed) saveState();
}

async function init() {
    await loadLayersFromDB();
    if (IS_MOBILE) {
        const legEra = state.eras.find((e) => e.id === 'era_legends');
        if (legEra && legEra.name.includes('(')) legEra.name = 'Время легенд';
    }
    migrateDefaultFactionColors();
    renderEras();
    renderFactions();
    renderPins();
    renderLabels();

    const bordersEl = document.getElementById('bordersOverlay');
    if (bordersEl) {
        bordersEl.src = IS_MOBILE ? 'borders_baked_mob.webp' : 'borders_baked_2x.webp';
    }

    if (IS_MOBILE) {
        document.getElementById('statusBar').textContent = '1 палец — двигать карту, 2 пальца — масштаб';
        const fillHint = document.querySelector('#fillBox div:last-child');
        if (fillHint) fillHint.textContent = 'Нажмите или проведите пальцем по регионам';
        document.querySelectorAll('.section-title span').forEach((sp) => {
            sp.textContent = sp.textContent.replace(' (1–4)', '').replace(' (ПКМ — ред.)', '');
        });
    }

    const img = new Image();
    img.onload = () => setupCanvases(img);
    img.onerror = () => {
        document.getElementById('statusBar').textContent = 'Файл карты не найден';
    };
    const activeMapSrc = IS_MOBILE ? 'map_base_mob.webp' : MAP_IMAGE_SRC;
    img.src = activeMapSrc;
}

function remapEraProvincesToNearest() {
    if (typeof VECTOR_PROVINCES === 'undefined' || !VECTOR_PROVINCES.length) return;
    const validIds = new Set(VECTOR_PROVINCES.map((p) => p.id));
    let changed = false;

    Object.keys(state.eraProvinces).forEach((eraId) => {
        const oldMap = state.eraProvinces[eraId];
        if (!oldMap) return;
        const newMap = {};

        Object.keys(oldMap).forEach((key) => {
            const facId = oldMap[key];
            if (validIds.has(key)) {
                newMap[key] = facId;
                return;
            }
            // Если ключ в формате prov_X_Y немного сдвинулся — ищем ближайшую провинцию в радиусе 35 px
            const m = key.match(/^prov_(\d+)_(\d+)$/);
            if (m) {
                const ox = parseInt(m[1], 10);
                const oy = parseInt(m[2], 10);
                let bestProv = null;
                let bestDist = 35;
                VECTOR_PROVINCES.forEach((p) => {
                    const d = Math.hypot(p.cx - ox, p.cy - oy);
                    if (d < bestDist) {
                        bestDist = d;
                        bestProv = p;
                    }
                });
                if (bestProv) {
                    newMap[bestProv.id] = facId;
                    changed = true;
                }
            }
        });
        state.eraProvinces[eraId] = newMap;
    });

    if (changed) saveState();
}

function setupCanvases(img) {
    baseCanvas.width = img.width;
    baseCanvas.height = img.height;
    mapWrapper.style.width = img.width + 'px';
    mapWrapper.style.height = img.height + 'px';
    baseCtx.drawImage(img, 0, 0);

    // Заранее прогреваем декодирование слоя границ в видеопамять до первого зума
    const bordersImg = document.getElementById('bordersOverlay');
    if (bordersImg && bordersImg.decode) {
        bordersImg.decode().catch(() => {});
    }

    initProvincesLayer(img.width, img.height);
    remapEraProvincesToNearest();

    scale = Math.min(mapContainer.clientWidth / img.width, mapContainer.clientHeight / img.height);
    panX = (mapContainer.clientWidth - img.width * scale) / 2;
    panY = (mapContainer.clientHeight - img.height * scale) / 2;
    switchEra();
    updateTransform();
    prevViewportW = mapContainer.clientWidth;
    prevViewportH = mapContainer.clientHeight;
}

function openConfirm(text, onConfirm) {
    document.getElementById('confirmText').textContent = text;
    const okBtn = document.getElementById('confirmOkBtn');
    okBtn.onclick = () => {
        closeModal('confirmModal');
        onConfirm();
    };
    document.getElementById('confirmModal').style.display = 'flex';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

let modalClosedAt = 0;
function isModalCooldown() {
    return Date.now() - modalClosedAt < 350;
}

document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('mousedown', (e) => {
        if (e.target === overlay) {
            modalClosedAt = Date.now();
            closeModal(overlay.id);
        }
    });
    overlay.addEventListener(
        'touchstart',
        (e) => {
            if (e.target === overlay) {
                e.preventDefault();
                e.stopPropagation();
                modalClosedAt = Date.now();
                closeModal(overlay.id);
            }
        },
        { passive: false },
    );
    overlay.addEventListener(
        'touchmove',
        (e) => {
            const modalBox = overlay.querySelector('.modal');
            if (e.target === overlay || !modalBox || modalBox.scrollHeight <= modalBox.clientHeight) {
                e.preventDefault();
            }
            e.stopPropagation();
        },
        { passive: false },
    );
});

function onSearchInput(inputId, clearId, renderFn) {
    const val = document.getElementById(inputId).value;
    document.getElementById(clearId).style.display = val ? 'flex' : 'none';
    renderFn();
}

function clearSearch(inputId, clearId, renderFn) {
    document.getElementById(inputId).value = '';
    document.getElementById(clearId).style.display = 'none';
    renderFn();
}

function renderEras() {
    const sel = document.getElementById('activeEraSelect');
    sel.innerHTML = '';

    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = '🌐 Все эпохи (обзор)';
    if (state.activeEra === 'all') allOpt.selected = true;
    sel.appendChild(allOpt);

    state.eras.forEach((era) => {
        const opt = document.createElement('option');
        opt.value = era.id;
        opt.textContent = era.name;
        if (era.id === state.activeEra) opt.selected = true;
        sel.appendChild(opt);
    });
}

function switchEra() {
    state.activeEra = document.getElementById('activeEraSelect').value;
    localStorage.setItem('wh_active_era', state.activeEra);

    const isAll = state.activeEra === 'all';
    document.getElementById('btnEditEra').disabled = isAll;
    document.getElementById('btnDelEra').disabled = isAll;
    document.getElementById('modeFill').disabled = isAll;
    document.getElementById('btnClearPaint').disabled = isAll;

    if (isAll && state.mode === 'fill') setMode('view');
    renderVectorProvinces();
    renderPins();
    renderLabels();
}

function openEraModal(isEdit) {
    state.editingEraMode = isEdit;
    const era = state.eras.find((e) => e.id === state.activeEra);
    document.getElementById('eraModalTitle').textContent = isEdit ? 'Переименовать эпоху' : 'Новая эпоха';
    document.getElementById('eraNameInput').value = isEdit && era ? era.name : '';
    document.getElementById('eraModal').style.display = 'flex';
    if (!IS_MOBILE) document.getElementById('eraNameInput').focus();
}

function saveEra() {
    const name = document.getElementById('eraNameInput').value.trim();
    if (!name) return;
    if (state.editingEraMode) {
        const era = state.eras.find((e) => e.id === state.activeEra);
        if (era) era.name = name;
    } else {
        const id = 'era_' + Date.now();
        state.eras.push({ id, name });
        state.activeEra = id;
    }
    saveState();
    renderEras();
    switchEra();
    closeModal('eraModal');
}

function confirmDeleteEra() {
    if (state.eras.length <= 1) return showToast('Нельзя удалить последнюю эпоху');
    const era = state.eras.find((e) => e.id === state.activeEra);
    openConfirm(`Удалить эпоху «${era.name}» и её заливку?`, () => {
        pushHistory();
        delete state.eraProvinces[state.activeEra];
        state.eras = state.eras.filter((e) => e.id !== state.activeEra);
        state.activeEra = state.eras[0].id;
        saveState();
        renderEras();
        switchEra();
        showToast('Эпоха удалена');
    });
}

function setFillAction(action) {
    state.fillAction = action;
    document.getElementById('fillActionAdd').classList.toggle('active', action === 'add');
    document.getElementById('fillActionRemove').classList.toggle('active', action === 'remove');
}

let strokeHistorySaved = false;

function applyProvinceAction(provId, isSingleClick = false) {
    if (state.mode !== 'fill') return;
    if (state.activeEra === 'all') return showToast('Выберите конкретную эпоху для заливки');

    if (!state.eraProvinces[state.activeEra]) state.eraProvinces[state.activeEra] = {};
    const map = state.eraProvinces[state.activeEra];

    if (state.fillAction === 'remove') {
        if (map[provId]) {
            if (!strokeHistorySaved) {
                pushHistory();
                strokeHistorySaved = true;
            }
            delete map[provId];
            renderVectorProvinces();
        }
        return;
    }

    if (!state.selectedFaction) {
        if (isSingleClick) {
            showToast(IS_MOBILE ? 'Выберите фракцию в меню (☰)' : 'Выберите фракцию в списке слева');
            if (IS_MOBILE && sidebarEl) sidebarEl.classList.add('open');
        }
        return;
    }

    // В режиме «Добавить» ЛКМ красит только если провинция ещё не занята этой фракцией
    if (map[provId] !== state.selectedFaction) {
        if (!strokeHistorySaved) {
            pushHistory();
            strokeHistorySaved = true;
        }
        map[provId] = state.selectedFaction;
        renderVectorProvinces();
    }
}

function initProvincesLayer(w, h) {
    const svg = document.getElementById('provincesLayer');
    const selSvg = document.getElementById('selectedProvinceLayer');
    if (!svg || typeof VECTOR_PROVINCES === 'undefined') return;
    [svg, selSvg].forEach((s) => {
        if (!s) return;
        s.setAttribute('width', w);
        s.setAttribute('height', h);
        s.setAttribute('viewBox', '0 0 3690 2880');
        s.innerHTML = '';
    });

    const ns = svg.namespaceURI;
    const frag = document.createDocumentFragment();
    VECTOR_PROVINCES.forEach((prov) => {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('id', 'svg_' + prov.id);
        path.setAttribute('d', prov.d);
        path.setAttribute('class', 'province-poly');

        path.onmousedown = (e) => {
            if (IS_MOBILE || state.mode !== 'fill') return;
            if (e.button === 0) {
                e.stopPropagation();
                if (state.activeEra === 'all') return showToast('Выберите конкретную эпоху для заливки');
                if (state.fillAction === 'add' && !state.selectedFaction)
                    return showToast('Выберите фракцию в списке слева');
                strokeHistorySaved = false;
                isPaintingProvinces = true;
                applyProvinceAction(prov.id, true);
                if (strokeHistorySaved) saveState();
            }
        };

        path.onmouseenter = () => {
            if (state.mode === 'fill') {
                const selSvg = document.getElementById('selectedProvinceLayer');
                if (selSvg && path.parentNode !== selSvg) selSvg.appendChild(path);
                if (isPaintingProvinces) applyProvinceAction(prov.id, false);
            }
        };

        path.onmouseleave = () => {
            const svg = document.getElementById('provincesLayer');
            const selSvg = document.getElementById('selectedProvinceLayer');
            const eraMap =
                state.activeEra !== 'all' && state.eraProvinces[state.activeEra]
                    ? state.eraProvinces[state.activeEra]
                    : {};
            const isSelected = state.selectedFaction && eraMap[prov.id] === state.selectedFaction;
            if (!isSelected && svg && path.parentNode === selSvg) {
                svg.appendChild(path);
            }
        };

        frag.appendChild(path);
    });
    svg.appendChild(frag);
    renderVectorProvinces();
}

function renderVectorProvinces() {
    const svg = document.getElementById('provincesLayer');
    const selSvg = document.getElementById('selectedProvinceLayer');
    if (!svg || typeof VECTOR_PROVINCES === 'undefined') return;
    const eraMap =
        state.activeEra !== 'all' && state.eraProvinces[state.activeEra] ? state.eraProvinces[state.activeEra] : {};
    const shouldDim = document.getElementById('dimOthers').checked && state.selectedFaction;

    VECTOR_PROVINCES.forEach((prov) => {
        const el = document.getElementById('svg_' + prov.id);
        if (!el) return;
        const facId = eraMap[prov.id];
        const fac = facId ? state.factions.find((f) => f.id === facId) : null;

        if (!fac) {
            el.style.fill = '';
            el.style.stroke = '';
            el.style.strokeOpacity = '';
            el.style.strokeWidth = '';
            el.style.filter = 'none';
            if (el.parentNode !== svg) svg.appendChild(el);
        } else {
            const isSelected = state.selectedFaction === fac.id;
            el.style.fill = fac.color;
            if (isSelected) {
                el.style.fillOpacity = '0.58';
                el.style.stroke = '#fff7cc'; // цвет обводки
                el.style.strokeOpacity = '0.9'; // прозрачность линии подсветки границ выбранной фракции (от 0.1 до 1.0)
                el.style.strokeWidth = '1.5'; // толщина линии подсветки границ выбранной фракции (по дефолту 2.0)
                el.style.filter = `drop-shadow(0 0 4px #fff3b0) drop-shadow(0 0 8px ${fac.color})`; // радиус размытия свечения (по дефолту 4px и 8px)
                if (selSvg && el.parentNode !== selSvg) selSvg.appendChild(el);
            } else {
                el.style.fillOpacity = shouldDim ? '0.24' : '0.54';
                el.style.stroke = fac.color;
                el.style.strokeOpacity = shouldDim ? '0.24' : '0.54';
                el.style.strokeWidth = '0.4';
                el.style.filter = 'none';
                if (el.parentNode !== svg) svg.appendChild(el);
            }
        }
    });
}

function renderFactions() {
    const list = document.getElementById('factionList');
    const select = document.getElementById('pinFaction');
    const query = document.getElementById('factionSearch').value.toLowerCase();
    const sorted = [...state.factions].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    list.innerHTML = '';
    select.innerHTML = '';

    sorted.forEach((f) => {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = f.name;
        select.appendChild(opt);
        if (query && !f.name.toLowerCase().includes(query)) return;

        const item = document.createElement('div');
        item.className = 'list-item' + (state.selectedFaction === f.id ? ' selected' : '');
        item.innerHTML = `<div class="item-info"><div class="color-dot" style="background:${escapeHtml(f.color)}"></div><span title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</span></div><div class="item-actions"><span class="edit-btn" title="Редактировать">✎</span></div>`;
        item.querySelector('.edit-btn').onclick = (e) => {
            e.stopPropagation();
            openFactionModal(f);
        };
        item.onclick = () => {
            state.selectedFaction = state.selectedFaction === f.id ? null : f.id;
            renderFactions();
            renderVectorProvinces();
            renderPins();
        };
        list.appendChild(item);
    });
}

function openFactionModal(faction = null) {
    state.editingFactionId = faction ? faction.id : null;
    document.getElementById('factionModalTitle').textContent = faction ? 'Редактировать фракцию' : 'Новая фракция';
    document.getElementById('facNameInput').value = faction ? faction.name : '';
    document.getElementById('facColorInput').value = faction ? faction.color : '#d97706';
    document.getElementById('deleteFactionBtn').style.display = faction ? 'block' : 'none';
    document.getElementById('factionModal').style.display = 'flex';
    if (!IS_MOBILE) document.getElementById('facNameInput').focus();
}

function saveFaction() {
    const name = document.getElementById('facNameInput').value.trim();
    const color = document.getElementById('facColorInput').value;
    if (!name) return;
    const isEdit = Boolean(state.editingFactionId);
    if (isEdit) {
        const fac = state.factions.find((f) => f.id === state.editingFactionId);
        fac.name = name;
        fac.color = color;
    } else {
        const id = 'fac_' + Date.now();
        state.factions.push({ id, name, color });
        state.selectedFaction = id;
    }
    saveState();
    renderFactions();
    renderVectorProvinces();
    renderPins();
    closeModal('factionModal');
    showToast(isEdit ? 'Фракция обновлена' : 'Фракция добавлена');
}

function deleteCurrentFaction() {
    const id = state.editingFactionId;
    if (!id) return;
    if (state.factions.length <= 1) return showToast('Нельзя удалить последнюю фракцию');
    const fac = state.factions.find((f) => f.id === id);
    openConfirm(`Удалить фракцию «${fac.name}» и стереть её заливку со всех эпох?`, () => {
        pushHistory();
        Object.keys(state.eraProvinces).forEach((eraId) => {
            const map = state.eraProvinces[eraId];
            if (!map) return;
            Object.keys(map).forEach((provId) => {
                if (map[provId] === id) delete map[provId];
            });
        });
        state.factions = state.factions.filter((f) => f.id !== id);
        if (state.selectedFaction === id) state.selectedFaction = null;
        saveState();
        renderFactions();
        renderVectorProvinces();
        renderPins();
        closeModal('factionModal');
        showToast('Фракция удалена');
    });
}

function setMode(newMode) {
    state.mode = newMode;
    document.querySelectorAll('.mode-buttons .btn').forEach((b) => b.classList.remove('active'));
    document.getElementById('mode' + newMode.charAt(0).toUpperCase() + newMode.slice(1)).classList.add('active');
    mapContainer.className = 'map-container mode-' + newMode;
    document.body.classList.toggle('tool-active', newMode !== 'view');
    if (IS_MOBILE) {
        document.getElementById('statusBar').textContent =
            newMode === 'view'
                ? '1 палец — двигать карту, 2 пальца — масштаб'
                : 'Стик — двигать карту, удержание — перенос метки';
    }
    document.getElementById('fillBox').style.display = newMode === 'fill' ? 'block' : 'none';
    renderLabels();
}

function syncOverlayPositions() {
    const w = baseCanvas.width || 1000;
    const h = baseCanvas.height || 1000;
    document.querySelectorAll('#pinsLayer .pin').forEach((el) => {
        const xp = parseFloat(el.dataset.xp);
        const yp = parseFloat(el.dataset.yp);
        el.style.left = Math.round(panX + (xp / 100) * w * scale) + 'px';
        el.style.top = Math.round(panY + (yp / 100) * h * scale) + 'px';
    });
    document.querySelectorAll('#labelsLayer .map-label').forEach((el) => {
        const xp = parseFloat(el.dataset.xp);
        const yp = parseFloat(el.dataset.yp);
        const baseSize = parseFloat(el.dataset.size) || 14;
        el.style.left = panX + (xp / 100) * w * scale + 'px';
        el.style.top = panY + (yp / 100) * h * scale + 'px';
        el.style.fontSize = Math.max(9, Math.round(baseSize * Math.min(Math.max(scale, 0.65), 1.8))) + 'px';
    });
}

function clampPan() {
    if (!baseCanvas.width) return;
    const vw = mapContainer.clientWidth;
    const vh = mapContainer.clientHeight;
    const mw = baseCanvas.width * scale;
    const mh = baseCanvas.height * scale;
    const marginX = vw * 0.12;
    const marginY = vh * 0.12;

    const isDesktopSidebarOpen =
        (typeof IS_MOBILE === 'undefined' || !IS_MOBILE) && !document.body.classList.contains('sidebar-collapsed');
    const sidebarPad = isDesktopSidebarOpen ? 385 : 0;

    if (mw <= vw) {
        const minX = Math.min((vw - mw) / 2, vw - mw - marginX);
        const maxX = Math.max((vw - mw) / 2, sidebarPad);
        panX = Math.min(Math.max(panX, minX), maxX);
    } else {
        panX = Math.min(Math.max(panX, vw - mw - marginX), Math.max(marginX, sidebarPad));
    }

    if (mh <= vh) {
        panY = (vh - mh) / 2;
    } else {
        panY = Math.min(Math.max(panY, vh - mh - marginY), marginY);
    }
}

function updateTransform() {
    clampPan();
    mapWrapper.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
    syncOverlayPositions();
}

function getCanvasCoords(e) {
    const rect = baseCanvas.getBoundingClientRect();
    return { x: Math.round((e.clientX - rect.left) / scale), y: Math.round((e.clientY - rect.top) / scale) };
}

mapContainer.addEventListener('contextmenu', (e) => e.preventDefault());

let wheelTickScheduled = false;

mapContainer.addEventListener(
    'wheel',
    (e) => {
        e.preventDefault();
        const rect = mapContainer.getBoundingClientRect();
        const mx = e.clientX - rect.left,
            my = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        const fitScale = baseCanvas.width
            ? Math.min(mapContainer.clientWidth / baseCanvas.width, mapContainer.clientHeight / baseCanvas.height)
            : 0.35;
        const minScale = fitScale * 0.92;
        const newScale = Math.min(Math.max(minScale, scale * factor), 6);
        panX = mx - (mx - panX) * (newScale / scale);
        panY = my - (my - panY) * (newScale / scale);
        scale = newScale;

        if (!wheelTickScheduled) {
            wheelTickScheduled = true;
            requestAnimationFrame(() => {
                updateTransform();
                wheelTickScheduled = false;
            });
        }
    },
    { passive: false },
);

mapContainer.addEventListener('mousedown', (e) => {
    if (IS_MOBILE) return;
    if (e.button === 2 || e.button === 1 || (e.button === 0 && state.mode === 'view')) {
        isPanning = true;
        mapContainer.classList.add('panning');
        startX = e.clientX - panX;
        startY = e.clientY - panY;
        return;
    }
    if (e.button !== 0) return;
    const { x, y } = getCanvasCoords(e);
    if (x < 0 || y < 0 || x > baseCanvas.width || y > baseCanvas.height) return;
    if (state.mode === 'pin') {
        openNewPinModal(+((x / baseCanvas.width) * 100).toFixed(2), +((y / baseCanvas.height) * 100).toFixed(2));
    } else if (state.mode === 'label') {
        openNewLabelModal(+((x / baseCanvas.width) * 100).toFixed(2), +((y / baseCanvas.height) * 100).toFixed(2));
    }
});

window.addEventListener('mousemove', (e) => {
    if (isPanning) {
        panX = e.clientX - startX;
        panY = e.clientY - startY;
        updateTransform();
        return;
    }
    if (draggedItem) {
        if (!isDragArmed) {
            if (Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY) > 5) {
                clearTimeout(dragHoldTimer);
                draggedItem = null;
                isPanning = true;
                startX = e.clientX - panX;
                startY = e.clientY - panY;
            }
            return;
        }
        if (!dragMoved) {
            pushHistory();
            dragMoved = true;
        }
        const { x, y } = getCanvasCoords(e);
        draggedItem.obj.xPercent = Math.min(Math.max(0, +((x / baseCanvas.width) * 100).toFixed(2)), 100);
        draggedItem.obj.yPercent = Math.min(Math.max(0, +((y / baseCanvas.height) * 100).toFixed(2)), 100);
        draggedItem.el.dataset.xp = draggedItem.obj.xPercent;
        draggedItem.el.dataset.yp = draggedItem.obj.yPercent;
        syncOverlayPositions();
    }
});

window.addEventListener('mouseup', () => {
    if (isPanning) {
        isPanning = false;
        mapContainer.classList.remove('panning');
    }
    if (isPaintingProvinces) {
        isPaintingProvinces = false;
        if (strokeHistorySaved) saveState();
    }
    clearTimeout(dragHoldTimer);
    if (draggedItem) {
        draggedItem.el.classList.remove('highlight');
        draggedItem.el.style.opacity = '';
        hideToast();
        if (dragMoved) {
            saveState();
            showToast(
                draggedItem.el.classList.contains('pin') ? 'Позиция флажка сохранена' : 'Позиция подписи сохранена',
            );
        }
        draggedItem = null;
        isDragArmed = false;
    }
});

function confirmClearEraPaint() {
    openConfirm('Очистить заливку текущей эпохи?', () => {
        pushHistory();
        delete state.eraProvinces[state.activeEra];
        renderVectorProvinces();
        saveState();
        showToast('Заливка текущей эпохи очищена');
    });
}

function updateReadingStats() {
    let read = 0,
        reading = 0,
        plan = 0;
    state.pins.forEach((p) => {
        if (state.activeEra !== 'all' && !(p.eras || []).includes(state.activeEra)) return;
        if (p.status === 'Прочитано') read++;
        else if (p.status === 'Читаю') reading++;
        else if (p.status === 'В планах') plan++;
    });
    document.getElementById('statRead').textContent = read;
    document.getElementById('statReading').textContent = reading;
    document.getElementById('statPlan').textContent = plan;
}

function renderPins() {
    const layer = document.getElementById('pinsLayer');
    layer.innerHTML = '';
    const statusFilter = document.getElementById('filterStatus').value;
    const shouldDim = document.getElementById('dimOthers').checked && state.selectedFaction;

    state.pins.forEach((pin) => {
        const pinEras = pin.eras || [];
        if (state.activeEra !== 'all' && !pinEras.includes(state.activeEra)) return;
        if (statusFilter !== 'all' && pin.status !== statusFilter) return;

        const fac = state.factions.find((f) => f.id === pin.faction) || state.factions[0];
        const el = document.createElement('div');
        el.id = 'pin_el_' + pin.id;
        el.className = 'pin' + (shouldDim && pin.faction !== state.selectedFaction ? ' dimmed' : '');
        el.dataset.xp = pin.xPercent;
        el.dataset.yp = pin.yPercent;
        el.innerHTML = `<div class="pin-badge" style="background:${escapeHtml(fac.color)}"><span class="pin-ico">🚩</span><span>${escapeHtml(pin.name)}</span></div><div class="pin-tail" style="border-top-color:${escapeHtml(fac.color)}"></div>`;

        el.onmousedown = (e) => {
            if (e.button === 0) {
                e.stopPropagation();
                dragMoved = false;
                isDragArmed = false;
                dragStartClientX = e.clientX;
                dragStartClientY = e.clientY;
                draggedItem = { obj: pin, el };
                clearTimeout(dragHoldTimer);
                dragHoldTimer = setTimeout(() => {
                    if (draggedItem && draggedItem.obj === pin) {
                        isDragArmed = true;
                        el.classList.add('highlight');
                        showToast('Перетащите флажок в нужное место');
                    }
                }, 280);
            }
        };
        el.ontouchstart = (e) => {
            if (e.touches.length === 1) {
                e.stopPropagation();
                lastTouchX = e.touches[0].clientX;
                lastTouchY = e.touches[0].clientY;
                dragMoved = false;
                isDragArmed = false;
                draggedItem = { obj: pin, el };
                clearTimeout(dragHoldTimer);
                dragHoldTimer = setTimeout(() => {
                    if (draggedItem && draggedItem.obj === pin) {
                        isDragArmed = true;
                        const rect = baseCanvas.getBoundingClientRect();
                        const touchMapX = (lastTouchX - rect.left) / scale;
                        const touchMapY = (lastTouchY - rect.top) / scale;
                        dragOffsetX = (pin.xPercent / 100) * baseCanvas.width - touchMapX;
                        dragOffsetY = (pin.yPercent / 100) * baseCanvas.height - touchMapY;
                        el.classList.add('highlight');
                        if (navigator.vibrate) navigator.vibrate(25);
                        showToast('Перетащите флажок в нужное место');
                    }
                }, 220);
            }
        };
        el.onclick = (e) => {
            e.stopPropagation();
            if (!dragMoved) openEditPinModal(pin);
        };
        layer.appendChild(el);
    });
    syncOverlayPositions();
    renderPinsList();
    updateReadingStats();
}

function renderPinsList() {
    const box = document.getElementById('pinsSideList');
    box.innerHTML = '';
    const q = document.getElementById('pinSearch').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;

    state.pins.forEach((pin) => {
        if (state.activeEra !== 'all' && !(pin.eras || []).includes(state.activeEra)) return;
        if (statusFilter !== 'all' && pin.status !== statusFilter) return;
        if (q && !pin.name.toLowerCase().includes(q) && !(pin.book || '').toLowerCase().includes(q)) return;

        const fac = state.factions.find((f) => f.id === pin.faction) || state.factions[0];
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `<div class="item-info"><div class="color-dot" style="background:${escapeHtml(fac.color)}"></div><span title="Найти на карте">${escapeHtml(pin.name)}</span></div><div class="item-actions"><span class="edit-btn" title="Редактировать">✎</span></div>`;
        item.querySelector('.edit-btn').onclick = (e) => {
            e.stopPropagation();
            openEditPinModal(pin);
        };
        item.onclick = () => {
            focusOnPin(pin);
            if (IS_MOBILE && sidebarEl) sidebarEl.classList.remove('open');
        };
        box.appendChild(item);
    });
    box.style.display = box.children.length ? 'flex' : 'none';
}

function focusOnPin(pin) {
    if (!baseCanvas.width) return;
    scale = Math.max(scale, 1.1);
    const targetX = (pin.xPercent / 100) * baseCanvas.width;
    const targetY = (pin.yPercent / 100) * baseCanvas.height;
    panX = mapContainer.clientWidth / 2 - targetX * scale;
    panY = mapContainer.clientHeight / 2 - targetY * scale;
    updateTransform();

    const el = document.getElementById('pin_el_' + pin.id);
    if (el) {
        el.classList.add('highlight');
        setTimeout(() => el.classList.remove('highlight'), 1400);
    }
}

function renderPinErasChecklist(selectedIds) {
    const box = document.getElementById('pinErasList');
    box.innerHTML = '';
    state.eras.forEach((era) => {
        const lbl = document.createElement('label');
        lbl.innerHTML = `<input type="checkbox" value="${escapeHtml(era.id)}" ${selectedIds.includes(era.id) ? 'checked' : ''}> ${escapeHtml(era.name)}`;
        box.appendChild(lbl);
    });
}

function openNewPinModal(xPercent, yPercent) {
    state.editingPinId = null;
    state.pendingCoords = { xPercent, yPercent };
    document.getElementById('modalTitle').textContent = 'Новый флажок';
    document.getElementById('pinName').value = '';
    document.getElementById('pinFaction').value = state.selectedFaction || state.factions[0].id;
    document.getElementById('pinBook').value = '';
    document.getElementById('pinStatus').value = 'Прочитано';
    document.getElementById('pinNotes').value = '';
    const defEra = state.activeEra === 'all' ? [state.eras[0].id] : [state.activeEra];
    renderPinErasChecklist(defEra);
    document.getElementById('deletePinBtn').style.display = 'none';
    document.getElementById('pinModal').style.display = 'flex';
    if (!IS_MOBILE) document.getElementById('pinName').focus();
}

function openEditPinModal(pin) {
    state.editingPinId = pin.id;
    document.getElementById('modalTitle').textContent = 'Карточка события';
    document.getElementById('pinName').value = pin.name;
    document.getElementById('pinFaction').value = pin.faction;
    document.getElementById('pinBook').value = pin.book;
    document.getElementById('pinStatus').value = pin.status;
    document.getElementById('pinNotes').value = pin.notes;
    renderPinErasChecklist(pin.eras || [state.eras[0].id]);
    document.getElementById('deletePinBtn').style.display = 'block';
    document.getElementById('pinModal').style.display = 'flex';
}

function savePin() {
    const name = document.getElementById('pinName').value.trim();
    if (!name) return showToast('Введите имя персонажа или события');
    const checkedEras = Array.from(document.querySelectorAll('#pinErasList input:checked')).map((cb) => cb.value);
    if (!checkedEras.length) return showToast('Выберите хотя бы одну эпоху');

    pushHistory();
    const data = {
        name,
        faction: document.getElementById('pinFaction').value,
        book: document.getElementById('pinBook').value.trim(),
        eras: checkedEras,
        status: document.getElementById('pinStatus').value,
        notes: document.getElementById('pinNotes').value.trim(),
    };
    const isEditPin = Boolean(state.editingPinId);
    if (isEditPin) {
        const idx = state.pins.findIndex((p) => p.id === state.editingPinId);
        state.pins[idx] = { ...state.pins[idx], ...data };
    } else {
        state.pins.push({ id: Date.now(), ...state.pendingCoords, ...data });
    }
    saveState();
    renderPins();
    closeModal('pinModal');
    showToast(isEditPin ? 'Флажок обновлён' : 'Флажок добавлен');
}

function deleteCurrentPin() {
    openConfirm('Удалить этот флажок?', () => {
        pushHistory();
        state.pins = state.pins.filter((p) => p.id !== state.editingPinId);
        saveState();
        renderPins();
        closeModal('pinModal');
        showToast('Флажок удалён');
    });
}

function renderLabels() {
    const layer = document.getElementById('labelsLayer');
    layer.innerHTML = '';
    if (!document.getElementById('toggleLabels').checked) return;
    state.labels.forEach((lbl) => {
        const el = document.createElement('div');
        el.className = 'map-label' + (state.mode === 'label' ? ' editable' : '');
        el.dataset.xp = lbl.xPercent;
        el.dataset.yp = lbl.yPercent;
        el.dataset.size = lbl.size || 14;
        el.textContent = lbl.text;
        if (state.mode === 'label') {
            el.onmousedown = (e) => {
                if (e.button === 0) {
                    e.stopPropagation();
                    dragMoved = false;
                    isDragArmed = false;
                    dragStartClientX = e.clientX;
                    dragStartClientY = e.clientY;
                    draggedItem = { obj: lbl, el };
                    clearTimeout(dragHoldTimer);
                    dragHoldTimer = setTimeout(() => {
                        if (draggedItem && draggedItem.obj === lbl) {
                            isDragArmed = true;
                            el.style.opacity = '0.75';
                            showToast('Перетащите подпись в нужное место');
                        }
                    }, 280);
                }
            };
            el.ontouchstart = (e) => {
                if (e.touches.length === 1) {
                    e.stopPropagation();
                    lastTouchX = e.touches[0].clientX;
                    lastTouchY = e.touches[0].clientY;
                    dragMoved = false;
                    isDragArmed = false;
                    draggedItem = { obj: lbl, el };
                    clearTimeout(dragHoldTimer);
                    dragHoldTimer = setTimeout(() => {
                        if (draggedItem && draggedItem.obj === lbl) {
                            isDragArmed = true;
                            const rect = baseCanvas.getBoundingClientRect();
                            const touchMapX = (lastTouchX - rect.left) / scale;
                            const touchMapY = (lastTouchY - rect.top) / scale;
                            dragOffsetX = (lbl.xPercent / 100) * baseCanvas.width - touchMapX;
                            dragOffsetY = (lbl.yPercent / 100) * baseCanvas.height - touchMapY;
                            el.classList.add('highlight');
                            if (navigator.vibrate) navigator.vibrate(25);
                            showToast('Перетащите подпись в нужное место');
                        }
                    }, 220);
                }
            };
            el.onclick = (e) => {
                e.stopPropagation();
                if (!dragMoved) openEditLabelModal(lbl);
            };
        }
        layer.appendChild(el);
    });
    syncOverlayPositions();
}

function openNewLabelModal(xPercent, yPercent) {
    state.editingLabelId = null;
    state.pendingCoords = { xPercent, yPercent };
    document.getElementById('labelModalTitle').textContent = 'Новое название региона';
    document.getElementById('labelTextInput').value = '';
    document.getElementById('labelSizeInput').value = 14;
    document.getElementById('deleteLabelBtn').style.display = 'none';
    document.getElementById('labelModal').style.display = 'flex';
    if (!IS_MOBILE) document.getElementById('labelTextInput').focus();
}

function openEditLabelModal(lbl) {
    state.editingLabelId = lbl.id;
    document.getElementById('labelModalTitle').textContent = 'Редактировать название';
    document.getElementById('labelTextInput').value = lbl.text;
    document.getElementById('labelSizeInput').value = lbl.size || 14;
    document.getElementById('deleteLabelBtn').style.display = 'block';
    document.getElementById('labelModal').style.display = 'flex';
    if (!IS_MOBILE) document.getElementById('labelTextInput').focus();
}

function saveLabel() {
    const text = document.getElementById('labelTextInput').value.trim();
    const size = parseInt(document.getElementById('labelSizeInput').value) || 14;

    if (!text) return showToast('Введите название региона');
    pushHistory();
    const isEditLabel = Boolean(state.editingLabelId);
    if (isEditLabel) {
        const lbl = state.labels.find((x) => x.id === state.editingLabelId);
        if (lbl) {
            lbl.text = text;
            lbl.size = size;
        }
    } else {
        state.labels.push({ id: Date.now(), ...state.pendingCoords, text, size });
    }
    saveState();
    renderLabels();
    closeModal('labelModal');
    showToast(isEditLabel ? 'Подпись обновлена' : 'Подпись добавлена');
}

function deleteCurrentLabel() {
    openConfirm('Удалить это название региона?', () => {
        pushHistory();
        state.labels = state.labels.filter((x) => x.id !== state.editingLabelId);
        saveState();
        renderLabels();
        closeModal('labelModal');
        showToast('Подпись удалена');
    });
}

function exportData() {
    const blob = new Blob([getExportPayload()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'warhammer_chronicles.json';
    a.click();
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const d = JSON.parse(e.target.result);
            if (d.eras) state.eras = d.eras;
            if (d.factions) state.factions = d.factions;
            migrateDefaultFactionColors();
            if (d.pins) state.pins = d.pins;
            if (d.labels) state.labels = d.labels;
            if (d.eraProvinces) state.eraProvinces = d.eraProvinces;
            await saveState();
            renderEras();
            renderFactions();
            switchEra();
            showToast('Файл настроек загружен');
        } catch (err) {
            showToast('Ошибка при чтении файла');
        }
    };
    reader.readAsText(file);
}

window.addEventListener(
    'keydown',
    (e) => {
        const modals = ['confirmModal', 'pinModal', 'factionModal', 'eraModal', 'labelModal'];
        const openModalId = modals.find((id) => document.getElementById(id).style.display === 'flex');
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

        if (e.key === 'Escape' && openModalId) {
            e.preventDefault();
            closeModal(openModalId);
            return;
        }
        if (e.key === 'Enter' && openModalId && document.activeElement.tagName !== 'TEXTAREA') {
            e.preventDefault();
            if (openModalId === 'confirmModal') document.getElementById('confirmOkBtn').click();
            else if (openModalId === 'pinModal') savePin();
            else if (openModalId === 'factionModal') saveFaction();
            else if (openModalId === 'eraModal') saveEra();
            else if (openModalId === 'labelModal') saveLabel();
            return;
        }

        if (openModalId || isTyping) return;

        if (e.code === 'Space') {
            e.preventDefault();
            const menuBtn = document.getElementById('mobileMenuToggle');
            if (menuBtn) menuBtn.click();
            return;
        }

        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
            e.preventDefault();
            if (e.shiftKey) redo();
            else undo();
            return;
        }

        const modeKeys = {
            Digit1: 'view',
            Digit2: 'pin',
            Digit3: 'fill',
            Digit4: 'label',
        };
        if (modeKeys[e.code]) {
            if (modeKeys[e.code] === 'fill' && state.activeEra === 'all') {
                showToast('Выберите конкретную эпоху для заливки');
                return;
            }
            e.preventDefault();
            setMode(modeKeys[e.code]);
        }
    },
    true,
);

document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (btn) btn.blur();
});

init();

let prevViewportW = window.innerWidth,
    prevViewportH = window.innerHeight;
window.addEventListener('resize', () => {
    if (!baseCanvas.width) return;
    const newW = mapContainer.clientWidth;
    const newH = mapContainer.clientHeight;
    if (newW <= 0 || newH <= 0) return;

    const centerMapX = (prevViewportW / 2 - panX) / scale;
    const centerMapY = (prevViewportH / 2 - panY) / scale;

    const minFit = Math.min(newW / baseCanvas.width, newH / baseCanvas.height) * 0.92;
    if (scale < minFit) scale = minFit;

    panX = newW / 2 - centerMapX * scale;
    panY = newH / 2 - centerMapY * scale;
    prevViewportW = newW;
    prevViewportH = newH;
    updateTransform();
});

function zoomByFactor(factor) {
    if (IS_MOBILE && sidebarEl && sidebarEl.classList.contains('open')) {
        sidebarEl.classList.remove('open');
        const sb = document.getElementById('statusBar');
        if (sb) sb.style.display = '';
    }
    const cx = mapContainer.clientWidth / 2;
    const cy = mapContainer.clientHeight / 2;
    const fitScale = baseCanvas.width
        ? Math.min(mapContainer.clientWidth / baseCanvas.width, mapContainer.clientHeight / baseCanvas.height)
        : 0.35;
    const maxScale = IS_MOBILE ? 3.8 : 6;
    const newScale = Math.min(Math.max(fitScale * 0.92, scale * factor), maxScale);
    panX = cx - (cx - panX) * (newScale / scale);
    panY = cy - (cy - panY) * (newScale / scale);
    scale = newScale;
    updateTransform();
}

function isTouchOnUIButton(target) {
    return Boolean(
        target &&
        target.closest(
            '.mobile-menu-btn, .lang-fab, .undo-fab, .zoom-fab, .joystick-zone, .sidebar, .modal-overlay, .status-bar',
        ),
    );
}

// Мобильное меню-шторка
const mobileMenuBtn = document.getElementById('mobileMenuToggle');
const sidebarEl = document.querySelector('.sidebar');
let justClosedSidebar = false;

if (mobileMenuBtn && sidebarEl) {
    sidebarEl.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    sidebarEl.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
    sidebarEl.addEventListener('touchend', (e) => e.stopPropagation(), { passive: true });

    mobileMenuBtn.onclick = (e) => {
        e.stopPropagation();
        hideToast();
        if (IS_MOBILE) {
            const isOpen = sidebarEl.classList.toggle('open');
            const sb = document.getElementById('statusBar');
            if (sb) sb.style.display = isOpen ? 'none' : '';
        } else {
            document.body.classList.toggle('sidebar-collapsed');
        }
    };
    mapContainer.addEventListener(
        'touchstart',
        (e) => {
            if (sidebarEl.classList.contains('open')) {
                if (isTouchOnUIButton(e.target)) return;
                e.stopPropagation();
                sidebarEl.classList.remove('open');
                justClosedSidebar = true;
                setTimeout(() => {
                    justClosedSidebar = false;
                }, 250);
                modalClosedAt = Date.now();
                const sb = document.getElementById('statusBar');
                if (sb) sb.style.display = '';
            }
        },
        { capture: true, passive: true },
    );
}

// Игровой стик для плавного движения карты при включённых инструментах
const joyZone = document.getElementById('joystickZone');
const joyStick = document.getElementById('joystickStick');
let joyTouchId = null,
    joyDX = 0,
    joyDY = 0,
    joyAnimId = null;

function runJoystickLoop() {
    if (joyTouchId === null) {
        joyAnimId = null;
        return;
    }
    if (Math.abs(joyDX) > 0.08 || Math.abs(joyDY) > 0.08) {
        panX -= joyDX * 11;
        panY -= joyDY * 11;
        updateTransform();
    }
    joyAnimId = requestAnimationFrame(runJoystickLoop);
}

if (joyZone && joyStick) {
    joyZone.addEventListener(
        'touchstart',
        (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (joyTouchId !== null) return;
            const t = e.changedTouches[0];
            joyTouchId = t.identifier;
            updateJoystickPos(t);
            if (!joyAnimId) joyAnimId = requestAnimationFrame(runJoystickLoop);
        },
        { passive: false },
    );

    joyZone.addEventListener(
        'touchmove',
        (e) => {
            e.preventDefault();
            e.stopPropagation();
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === joyTouchId) {
                    updateJoystickPos(e.changedTouches[i]);
                    break;
                }
            }
        },
        { passive: false },
    );

    const resetJoy = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === joyTouchId) {
                joyTouchId = null;
                joyDX = 0;
                joyDY = 0;
                joyStick.style.transform = 'translate(0px, 0px)';
                break;
            }
        }
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);
}

function updateJoystickPos(touch) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
    }
    joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
    joyDX = dx / maxR;
    joyDY = dy / maxR;
}

function isAnyOverlayOpen() {
    if (sidebarEl && sidebarEl.classList.contains('open')) return true;
    const modals = document.querySelectorAll('.modal-overlay');
    for (let i = 0; i < modals.length; i++) {
        if (window.getComputedStyle(modals[i]).display !== 'none') return true;
    }
    return false;
}

// Сенсорное управление: 1 палец (обзор / заливка протягиванием / тап), 2 пальца (щипок)
let touchStartDist = 0,
    touchStartScale = 1,
    isTouchPanning = false,
    isTouchPainting = false;
let lastTouchX = 0,
    lastTouchY = 0,
    touchMoved = false,
    wasMultiTouch = false,
    paintDelayTimer = null,
    pendingPaintTarget = null;

mapContainer.addEventListener(
    'touchstart',
    (e) => {
        if (isAnyOverlayOpen() || isModalCooldown() || isTouchOnUIButton(e.target)) return;
        const mapTouches = Array.from(e.touches).filter((t) => t.identifier !== joyTouchId);

        if (mapTouches.length === 1) {
            const t = mapTouches[0];
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            touchMoved = false;
            wasMultiTouch = false;

            if (state.mode === 'view') {
                isTouchPanning = true;
            } else if (state.mode === 'fill') {
                if (state.activeEra === 'all') return showToast('Выберите конкретную эпоху для заливки');
                if (state.fillAction === 'add' && !state.selectedFaction) {
                    showToast('Выберите фракцию в меню (☰)');
                    if (sidebarEl) {
                        sidebarEl.classList.add('open');
                        const sb = document.getElementById('statusBar');
                        if (sb) sb.style.display = 'none';
                    }
                    return;
                }
                pendingPaintTarget = { x: t.clientX, y: t.clientY };
                clearTimeout(paintDelayTimer);
                paintDelayTimer = setTimeout(() => {
                    if (!pendingPaintTarget || wasMultiTouch) return;
                    isTouchPainting = true;
                    strokeHistorySaved = false;
                    const el = document.elementFromPoint(pendingPaintTarget.x, pendingPaintTarget.y);
                    if (el && el.id && el.id.startsWith('svg_')) {
                        applyProvinceAction(el.id.slice(4), true);
                    }
                    pendingPaintTarget = null;
                }, 65);
            }
        } else if (mapTouches.length >= 2) {
            wasMultiTouch = true;
            clearTimeout(paintDelayTimer);
            pendingPaintTarget = null;
            isTouchPanning = false;
            isTouchPainting = false;
            clearTimeout(dragHoldTimer);
            if (strokeHistorySaved) {
                saveState();
                strokeHistorySaved = false;
            }
            const dx = mapTouches[0].clientX - mapTouches[1].clientX;
            const dy = mapTouches[0].clientY - mapTouches[1].clientY;
            touchStartDist = Math.hypot(dx, dy);
            touchStartScale = scale;
        }
    },
    { passive: true },
);

mapContainer.addEventListener(
    'touchmove',
    (e) => {
        if (isAnyOverlayOpen() || isModalCooldown() || isTouchOnUIButton(e.target)) return;
        const mapTouches = Array.from(e.touches).filter((t) => t.identifier !== joyTouchId);

        if (mapTouches.length === 1) {
            const t = mapTouches[0];
            if (Math.hypot(t.clientX - lastTouchX, t.clientY - lastTouchY) > 5) {
                touchMoved = true;
                if (!isDragArmed) clearTimeout(dragHoldTimer);
            }

            if (draggedItem && isDragArmed) {
                e.preventDefault();
                if (!dragMoved) {
                    pushHistory();
                    dragMoved = true;
                }
                const rect = baseCanvas.getBoundingClientRect();
                const x = Math.round((t.clientX - rect.left) / scale + dragOffsetX);
                const y = Math.round((t.clientY - rect.top) / scale + dragOffsetY);
                draggedItem.obj.xPercent = Math.min(Math.max(0, +((x / baseCanvas.width) * 100).toFixed(2)), 100);
                draggedItem.obj.yPercent = Math.min(Math.max(0, +((y / baseCanvas.height) * 100).toFixed(2)), 100);
                draggedItem.el.dataset.xp = draggedItem.obj.xPercent;
                draggedItem.el.dataset.yp = draggedItem.obj.yPercent;
                syncOverlayPositions();
                return;
            }

            if (isTouchPanning) {
                e.preventDefault();
                panX += t.clientX - lastTouchX;
                panY += t.clientY - lastTouchY;
                lastTouchX = t.clientX;
                lastTouchY = t.clientY;
                updateTransform();
            } else if (isTouchPainting) {
                e.preventDefault();
                const el = document.elementFromPoint(t.clientX, t.clientY);
                if (el && el.id && el.id.startsWith('svg_')) {
                    applyProvinceAction(el.id.slice(4), false);
                }
            }
        } else if (mapTouches.length === 2 && touchStartDist > 0) {
            e.preventDefault();
            const rect = mapContainer.getBoundingClientRect();
            const cx = (mapTouches[0].clientX + mapTouches[1].clientX) / 2 - rect.left;
            const cy = (mapTouches[0].clientY + mapTouches[1].clientY) / 2 - rect.top;

            const dx = mapTouches[0].clientX - mapTouches[1].clientX;
            const dy = mapTouches[0].clientY - mapTouches[1].clientY;
            const dist = Math.hypot(dx, dy);

            const fitScale = baseCanvas.width
                ? Math.min(mapContainer.clientWidth / baseCanvas.width, mapContainer.clientHeight / baseCanvas.height)
                : 0.35;
            const maxScale = IS_MOBILE ? 3.8 : 6;
            const newScale = Math.min(Math.max(fitScale * 0.92, touchStartScale * (dist / touchStartDist)), maxScale);

            panX = cx - (cx - panX) * (newScale / scale);
            panY = cy - (cy - panY) * (newScale / scale);
            scale = newScale;
            updateTransform();
        }
    },
    { passive: false },
);

mapContainer.addEventListener('touchend', (e) => {
    clearTimeout(paintDelayTimer);
    const mapTouches = Array.from(e.touches).filter((t) => t.identifier !== joyTouchId);
    if (
        pendingPaintTarget &&
        mapTouches.length === 0 &&
        !touchMoved &&
        !wasMultiTouch &&
        state.mode === 'fill' &&
        !isTouchOnUIButton(e.target)
    ) {
        strokeHistorySaved = false;
        const el = document.elementFromPoint(pendingPaintTarget.x, pendingPaintTarget.y);
        if (el && el.id && el.id.startsWith('svg_')) {
            applyProvinceAction(el.id.slice(4), true);
            if (strokeHistorySaved) {
                saveState();
                strokeHistorySaved = false;
            }
        }
    }
    pendingPaintTarget = null;
    if (justClosedSidebar) {
        if (mapTouches.length === 0) justClosedSidebar = false;
        isTouchPanning = false;
        isTouchPainting = false;
        touchStartDist = 0;
        return;
    }
    if (
        !wasMultiTouch &&
        !touchMoved &&
        mapTouches.length === 0 &&
        !isTouchPainting &&
        !draggedItem &&
        !isModalCooldown() &&
        !isTouchOnUIButton(e.target)
    ) {
        const t = e.changedTouches[0];
        if (t && t.identifier !== joyTouchId && (state.mode === 'pin' || state.mode === 'label')) {
            const rect = baseCanvas.getBoundingClientRect();
            const x = Math.round((t.clientX - rect.left) / scale);
            const y = Math.round((t.clientY - rect.top) / scale);
            if (x < 0 || y < 0 || x > baseCanvas.width || y > baseCanvas.height) return;
            const xp = +((x / baseCanvas.width) * 100).toFixed(2);
            const yp = +((y / baseCanvas.height) * 100).toFixed(2);
            setTimeout(() => {
                if (wasMultiTouch || isModalCooldown() || justClosedSidebar) return;
                if (state.mode === 'pin') openNewPinModal(xp, yp);
                else if (state.mode === 'label') openNewLabelModal(xp, yp);
            }, 65);
        }
    }
    if (isTouchPainting && strokeHistorySaved) {
        saveState();
        strokeHistorySaved = false;
    }
    clearTimeout(dragHoldTimer);
    if (draggedItem) {
        draggedItem.el.classList.remove('highlight');
        draggedItem.el.style.opacity = '';
        hideToast();
        if (dragMoved) {
            saveState();
            showToast(
                draggedItem.el.classList.contains('pin') ? 'Позиция флажка сохранена' : 'Позиция подписи сохранена',
            );
        }
        draggedItem = null;
        isDragArmed = false;
    }
    if (mapTouches.length === 0) {
        isTouchPanning = false;
        isTouchPainting = false;
        touchStartDist = 0;
    }
});
