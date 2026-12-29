// app.js — Casita Interactive 3D + 2D Layout Optimizer + Product Image Uploader
(function () {
  const MODEL = window.CASITA_MODEL;
  const WALL_SEGMENTS = window.CASITA_WALLS;
  const H = MODEL.project.ceilingHeight; // 2.65
  const T = 0.15;

  // ================== ROOM BOUNDS FOR SMART PLACEMENT & COLLISION ==================
  const ROOM_BOUNDS = {
    banheiro:       { x0: 0.00, x1: 1.87, y0: 0.00, y1: 2.29, name: 'Banheiro' },
    lavanderia:     { x0: 2.02, x1: 5.24, y0: 0.20, y1: 2.29, name: 'Nova Cozinha' },
    lavanderia_ext: { x0: 4.21, x1: 5.24, y0: 4.56, y1: 6.68, name: 'Nova Lavanderia (Corr. 1m)' },
    sala:           { x0: 0.00, x1: 4.06, y0: 2.44, y1: 6.53, name: 'Sala' },
    hall:           { x0: 4.06, x1: 5.24, y0: 2.44, y1: 4.41, name: 'Hall Entrada' },
    corredor:       { x0: 0.00, x1: 0.86, y0: 6.53, y1: 13.36, name: 'Corredor' },
    quarto:         { x0: 1.01, x1: 3.94, y0: 6.68, y1: 10.82, name: 'Quarto' },
    cozinha:        { x0: 1.01, x1: 3.94, y0: 10.97, y1: 13.64, name: 'Escritório' }
  };

  // Door swing clearance boxes (P1 NOW ON Y=4.41 meeting window wall J4!)
  const DOOR_ZONES = [
    { name: 'Porta Entrada P1', x0: 4.16, x1: 5.06, y0: 3.55, y1: 4.44 },
    { name: 'Porta Banheiro P2', x0: 0.32, x1: 1.10, y0: 1.53, y1: 2.30 },
    { name: 'Vão Nova Cozinha V1', x0: 2.50, x1: 3.42, y0: 2.15, y1: 2.75 },
    { name: 'Vão Corredor V2', x0: 0.00, x1: 0.90, y0: 6.10, y1: 6.75 },
    { name: 'Porta Quarto P3', x0: 1.01, x1: 1.88, y0: 9.73, y1: 10.62 },
    { name: 'Vão Escritório V3', x0: 0.95, x1: 1.55, y0: 12.35, y1: 13.36 }
  ];

  // ================== CURATED FURNITURE PRESETS ==================
  // Preset 1: Estado Atual das Fotos (100% faithful to Drive photos + measured items)
  const PRESET_ATUAL = [
    { id: 'tanque', name: 'Tanque 59×42', room: 'lavanderia', cat: 'tanque', x: 2.04, y: 1.66, w: 0.42, d: 0.59, h: 0.88, color: '#f3f2ed', style: 'tanque' },
    { id: 'maquina', name: 'Máquina Electrolux', room: 'lavanderia', cat: 'eletro', x: 2.10, y: 0.94, w: 0.685, d: 0.63, h: 0.85, color: '#ece8da', style: 'washer' },
    { id: 'embalado', name: 'Eletro Embalado (foto)', room: 'lavanderia', cat: 'eletro', x: 4.20, y: 1.62, w: 0.65, d: 0.65, h: 0.96, color: '#f4f4f2', style: 'box' },
    { id: 'guarda_roupa', name: 'Guarda-roupa 1,78×0,46', room: 'quarto', cat: 'armario', x: 1.02, y: 6.72, w: 0.46, d: 1.78, h: 2.15, color: '#f4f4f2', style: 'wardrobe' },
    { id: 'comoda', name: 'Cômoda Madeira', room: 'quarto', cat: 'armario', x: 1.02, y: 8.54, w: 0.45, d: 0.85, h: 0.72, color: '#7a5236', style: 'dresser' },
    { id: 'pia', name: 'Pia 1,50×0,55', room: 'cozinha', cat: 'pia', x: 3.39, y: 11.15, w: 0.55, d: 1.50, h: 0.88, color: '#f4f4f2', style: 'sink' },
    { id: 'fogao', name: 'Fogão 74×47', room: 'cozinha', cat: 'fogao', x: 3.47, y: 12.76, w: 0.47, d: 0.74, h: 0.86, color: '#f4f4f2', style: 'stove' },
    { id: 'geladeira', name: 'Geladeira 60×66', room: 'cozinha', cat: 'geladeira', x: 1.12, y: 11.00, w: 0.60, d: 0.66, h: 1.75, color: '#cbd5e1', style: 'fridge' },
    { id: 'bancada', name: 'Bancada 85×60', room: 'cozinha', cat: 'bancada', x: 1.82, y: 11.00, w: 0.85, d: 0.60, h: 0.88, color: '#f4f4f2', style: 'counter' }
  ];

  // Preset 2: PROJETO COMPLETO DE INTERIORES REV. 03 (Preservando 100% dos móveis existentes + Pia Mármore + Cuba 72cm + Suggar + Lavanderia + Escada!)
  const PRESET_OTIMIZADO = [
    // NOVA COZINHA (antiga Lavanderia 3,12 x 2,09 m):
    // Parede Oeste (divisa Banheiro): Pia Mármore 2,09x0,60 + Cuba Gourmet 72cm + Fogão ponta norte + Suggar parede!
    { id: 'opt_pia_marmore', name: 'Pia Mármore (2,09×0,60) + Cuba 72cm + Suggar', room: 'lavanderia', cat: 'pia', x: 2.02, y: 0.20, w: 0.60, d: 2.09, h: 0.90, color: '#e8e6e1', style: 'marble_kitchen_west' },
    // Parede Leste: Geladeira existente (60x66) + Bancada existente (85x60) + Armário Aéreo c/ LED
    { id: 'opt_gelad', name: 'Geladeira Existente (60×66)', room: 'lavanderia', cat: 'geladeira', x: 4.56, y: 0.24, w: 0.66, d: 0.60, h: 1.75, color: '#cbd5e1', style: 'fridge_w' },
    { id: 'opt_banc', name: 'Bancada Existente (85×60) + Aéreo', room: 'lavanderia', cat: 'bancada', x: 4.62, y: 0.94, w: 0.60, d: 0.85, h: 0.88, color: '#d9c5ae', style: 'counter_upper' },

    // NOVA LAVANDERIA (Corredor >1 m fora da porta P1, sobrando ~20-35cm passagem -> estreita p/ 20cm c/ grade + escada!):
    { id: 'opt_tanque', name: 'Tanque Existente (59×42)', room: 'lavanderia_ext', cat: 'tanque', x: 4.78, y: 5.15, w: 0.42, d: 0.59, h: 0.88, color: '#f3f2ed', style: 'tanque' },
    { id: 'opt_maq', name: 'Máquina Electrolux (63×68,5)', room: 'lavanderia_ext', cat: 'eletro', x: 4.55, y: 5.82, w: 0.685, d: 0.63, h: 0.85, color: '#ece8da', style: 'washer' },

    // SALA (Design de Interiores c/ MESA 6 LUGARES — Canto Alemão + Zero conflito com portas!):
    { id: 'opt_mesa6', name: 'Mesa 6L + Canto Alemão (1,60×0,80)', room: 'sala', cat: 'mesa', x: 0.03, y: 3.25, w: 1.24, d: 1.60, h: 0.76, color: '#9c7350', style: 'dining_6_bench' },
    { id: 'opt_arm_sala', name: 'Armarinho Branco (Foto Sala) + Espelho', room: 'sala', cat: 'armario', x: 1.32, y: 2.46, w: 0.85, d: 0.36, h: 0.75, color: '#f4f4f2', style: 'buffet_mirror_n' },
    { id: 'opt_sapateira', name: 'Sapateira Hall + Ganchos (1,10×0,32)', room: 'hall', cat: 'armario', x: 4.08, y: 2.46, w: 1.10, d: 0.32, h: 0.50, color: '#7a5236', style: 'dresser' },
    { id: 'opt_rack', name: 'Painel Ripado + Rack TV 55" (canaleta)', room: 'sala', cat: 'rack', x: 1.90, y: 6.13, w: 2.00, d: 0.38, h: 0.55, color: '#9c7350', style: 'rack_ripado' },
    { id: 'opt_sofa', name: 'Sofá 3L Compacto Linho (1,98×0,88)', room: 'sala', cat: 'sofa', x: 1.96, y: 3.92, w: 1.98, d: 0.88, h: 0.86, color: '#847f78', style: 'sofa' },
    { id: 'opt_tapete', name: 'Tapete Sala Off-White (2,00×1,45)', room: 'sala', cat: 'tapete', x: 1.92, y: 4.65, w: 2.00, d: 1.45, h: 0.015, color: '#e3ddd2', style: 'rug' },
    { id: 'opt_planta', name: 'Planta Decorativa (Vaso)', room: 'sala', cat: 'custom', x: 0.08, y: 5.55, w: 0.36, d: 0.36, h: 1.35, color: '#2f6f4e', style: 'plant' },

    // QUARTO (Preservando 100% o Guarda-roupa + Cômoda marrom das fotos na parede Norte + Cama Queen + TV 43" Articulada!):
    { id: 'opt_gr', name: 'Guarda-roupa Existente (1,78×0,46)', room: 'quarto', cat: 'armario', x: 1.05, y: 6.70, w: 1.78, d: 0.46, h: 2.15, color: '#f4f4f2', style: 'wardrobe_h' },
    { id: 'opt_comoda_ex', name: 'Cômoda Marrom Existente (0,85×0,45)', room: 'quarto', cat: 'armario', x: 2.92, y: 6.70, w: 0.85, d: 0.45, h: 0.74, color: '#7a5236', style: 'dresser' },
    { id: 'opt_cama', name: 'Cama Queen + Cabeceira Linho', room: 'quarto', cat: 'cama', x: 1.04, y: 7.78, w: 1.98, d: 1.58, h: 0.56, color: '#e2e8f0', style: 'bed_e' },
    { id: 'opt_cm2', name: 'Mesa Cabeceira Suspensa', room: 'quarto', cat: 'armario', x: 1.04, y: 9.39, w: 0.36, d: 0.32, h: 0.52, color: '#9c7350', style: 'dresser' },
    { id: 'opt_tv_quarto', name: 'TV 43" c/ Suporte Articulado', room: 'quarto', cat: 'rack', x: 3.68, y: 9.60, w: 0.24, d: 0.96, h: 0.58, color: '#1e293b', style: 'tv_articulated' },

    // ESCRITÓRIO (antiga Cozinha 2,93 x 2,67 m — Ergonomia NR-17 para o casal!):
    { id: 'opt_office_desk', name: 'Bancada Dupla NR-17 (2,40×0,60) + Nichos', room: 'cozinha', cat: 'mesa', x: 1.25, y: 10.99, w: 2.40, d: 0.60, h: 0.75, color: '#a88463', style: 'office_double' },
    { id: 'opt_estante', name: 'Estante Livros (1,50×0,38)', room: 'cozinha', cat: 'armario', x: 3.54, y: 11.95, w: 0.38, d: 1.50, h: 2.05, color: '#f4f4f2', style: 'bookshelf' },
    { id: 'opt_arm_off', name: 'Armário Impressora (1,05×0,42)', room: 'cozinha', cat: 'armario', x: 1.85, y: 13.20, w: 1.05, d: 0.42, h: 0.78, color: '#e2e8f0', style: 'dresser' }
  ];

  // Quick-Add Catalog Items
  const QUICK_CATALOG = [
    { name: 'Mesa 6L Canto Alemão', cat: 'mesa', room: 'sala', w: 1.24, d: 1.60, h: 0.76, color: '#9c7350', style: 'dining_6_bench' },
    { name: 'Sofá 3L Compacto', cat: 'sofa', room: 'sala', w: 1.98, d: 0.88, h: 0.86, color: '#847f78', style: 'sofa' },
    { name: 'Rack + TV 55"', cat: 'rack', room: 'sala', w: 1.80, d: 0.38, h: 0.55, color: '#8d6748', style: 'rack_tv' },
    { name: 'Mesa Home Office', cat: 'mesa', room: 'cozinha', w: 1.50, d: 0.60, h: 0.76, color: '#a88463', style: 'office_double' },
    { name: 'Estante Livros', cat: 'armario', room: 'cozinha', w: 0.40, d: 1.20, h: 2.00, color: '#f4f4f2', style: 'bookshelf' },
    { name: 'Cama Queen', cat: 'cama', room: 'quarto', w: 1.98, d: 1.58, h: 0.56, color: '#e2e8f0', style: 'bed_e' },
    { name: 'Armário Cozinha', cat: 'armario', room: 'lavanderia', w: 0.85, d: 0.52, h: 0.88, color: '#f4f4f2', style: 'counter' },
    { name: 'Poltrona Leitura', cat: 'sofa', room: 'cozinha', w: 0.80, d: 0.80, h: 0.84, color: '#b47b56', style: 'sofa' }
  ];

  // ================== APPLICATION STATE ==================
  let state = {
    preset: 'otimizado',
    items: JSON.parse(JSON.stringify(PRESET_OTIMIZADO)),
    selectedId: null
  };

  function showToast(msg, isWarn = false) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.style.background = isWarn ? '#d97706' : '#059669';
    t.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  // Persist to localStorage & load from URL hash if shared!
  function saveLocal() {
    try { localStorage.setItem('casita_studio_v7', JSON.stringify(state)); } catch (e) {}
  }
  function loadInitialState() {
    // 1. Try URL hash (#layout=...)
    if (location.hash && location.hash.startsWith('#layout=')) {
      try {
        const b64 = location.hash.slice(8);
        const json = decodeURIComponent(escape(atob(b64)));
        const parsed = JSON.parse(json);
        if (parsed && Array.isArray(parsed.items)) {
          state = { preset: parsed.preset || 'custom', items: parsed.items, selectedId: null };
          showToast('Layout compartilhado carregado!');
          return;
        }
      } catch (e) {}
    }
    // 2. Try localStorage (v7)
    try {
      const saved = localStorage.getItem('casita_studio_v7');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.items)) {
          state = { preset: parsed.preset || 'otimizado', items: parsed.items, selectedId: null };
          return;
        }
      }
    } catch (e) {}
  }
  loadInitialState();

  // ================== COLLISION & ERGONOMIC CLEARANCE ENGINE ==================
  function checkItemPlacement(item) {
    const issues = [];
    if (item.room === 'sala') {
      const maxX = (item.y + item.d <= 4.41) ? 5.22 : 4.04;
      if (item.x < 0.00 || item.x + item.w > maxX + 0.02 || item.y < 2.44 || item.y + item.d > 6.53) {
        issues.push('Encostando/ultrapassando limite da parede da Sala');
      }
    } else {
      const r = ROOM_BOUNDS[item.room];
      if (r) {
        if (item.x < r.x0 - 0.02 || item.x + item.w > r.x1 + 0.02 || item.y < r.y0 - 0.02 || item.y + item.d > r.y1 + 0.02) {
          issues.push('Encostando/ultrapassando limite da parede do ambiente');
        }
      }
    }
    if (item.cat !== 'tapete') {
      for (const dz of DOOR_ZONES) {
        if (item.x < dz.x1 && item.x + item.w > dz.x0 && item.y < dz.y1 && item.y + item.d > dz.y0) {
          issues.push('Invade área de abertura: ' + dz.name);
        }
      }
      for (const other of state.items) {
        if (other.id === item.id || other.cat === 'tapete') continue;
        if (item.x < other.x + other.w - 0.02 && item.x + item.w > other.x + 0.02 &&
            item.y < other.y + other.d - 0.02 && item.y + item.d > other.y + 0.02) {
          issues.push('Sobreposto a: ' + other.name);
        }
      }
    }
    return issues;
  }

  function findFreeSpot(roomId, w, d) {
    const r = ROOM_BOUNDS[roomId] || ROOM_BOUNDS.sala;
    const step = 0.15;
    for (let y = r.y0 + 0.03; y <= r.y1 - d - 0.02; y += step) {
      for (let x = r.x0 + 0.03; x <= r.x1 - w - 0.02; x += step) {
        const test = { id: '_test', room: roomId, cat: 'custom', x, y, w, d };
        if (checkItemPlacement(test).length === 0) {
          return { x: +x.toFixed(2), y: +y.toFixed(2) };
        }
      }
    }
    // Fallback center of room clamped inside bounds
    return {
      x: +Math.max(r.x0 + 0.02, Math.min(r.x1 - w - 0.02, (r.x0 + r.x1 - w) / 2)).toFixed(2),
      y: +Math.max(r.y0 + 0.02, Math.min(r.y1 - d - 0.02, (r.y0 + r.y1 - d) / 2)).toFixed(2)
    };
  }

  // ================== TABS & SVG ZOOM ==================
  window.switchTab = function (id, btn) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('view-' + id).classList.add('active');
    if (btn) btn.classList.add('active');
    if (id === '3d' && window._onResize3D) window._onResize3D();
    if (id === 'editor') render2DEditor();
  };
  let planZoom = 1, secZoom = 1;
  window.zoomPlan = (d) => { planZoom = Math.max(0.45, Math.min(2.6, planZoom + d)); document.getElementById('plan-paper').style.transform = 'scale(' + planZoom + ')'; };
  window.resetPlanZoom = () => { planZoom = 1; document.getElementById('plan-paper').style.transform = 'scale(1)'; };
  window.zoomSec = (d) => { secZoom = Math.max(0.45, Math.min(2.6, secZoom + d)); document.getElementById('sec-paper').style.transform = 'scale(' + secZoom + ')'; };
  window.resetSecZoom = () => { secZoom = 1; document.getElementById('sec-paper').style.transform = 'scale(1)'; };
  window.toggleSvgClass = (cls, visible) => {
    document.querySelectorAll('#plan-paper .' + cls).forEach(el => { el.style.display = visible ? '' : 'none'; });
  };

  // ================== PRESET SWITCHING & SHARING ==================
  window.applyPreset = function (name) {
    state.preset = name;
    if (name === 'atual') state.items = JSON.parse(JSON.stringify(PRESET_ATUAL));
    else if (name === 'otimizado') state.items = JSON.parse(JSON.stringify(PRESET_OTIMIZADO));
    else if (name === 'vazio') state.items = [];
    state.selectedId = null;
    syncAll();
    showToast(name === 'otimizado' ? 'Layout Otimizado Casal aplicado!' : (name === 'atual' ? 'Estado Atual das Fotos aplicado!' : 'Planta limpa — pronta para seus móveis!'));
  };

  window.shareLink = function () {
    // Strip large base64 images for URL hash; if custom images exist, warn user to also export JSON
    const hasImages = state.items.some(i => i.imgData);
    const lean = {
      preset: state.preset,
      items: state.items.map(i => { const c = Object.assign({}, i); delete c.imgData; return c; })
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(lean))));
    const url = location.origin + location.pathname + '#layout=' + encoded;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        showToast(hasImages ? 'Link copiado! Para incluir fotos enviadas, use "Exportar .JSON" para mandar no WhatsApp.' : 'Link do projeto copiado! Envie no WhatsApp para sua noiva.');
      }).catch(() => prompt('Copie o link abaixo para compartilhar:', url));
    } else {
      prompt('Copie o link abaixo para compartilhar:', url);
    }
  };

  window.exportProjectJSON = function () {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'projeto-casita-layout.json';
    a.click();
    showToast('Arquivo .json salvo (inclui todas as imagens de produtos)!');
  };

  window.importProjectJSON = function (file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed && Array.isArray(parsed.items)) {
          state = { preset: parsed.preset || 'custom', items: parsed.items, selectedId: null };
          syncAll();
          showToast('Projeto importado com ' + state.items.length + ' itens!');
        }
      } catch (e) { showToast('Arquivo JSON inválido', true); }
    };
    reader.readAsText(file);
  };

  // ================== ITEM INSPECTOR & LIST UI ==================
  function renderSidebarUI() {
    document.querySelectorAll('.preset-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.preset === state.preset);
    });

    const listEl = document.getElementById('items-list');
    if (listEl) {
      listEl.innerHTML = '';
      if (state.items.length === 0) {
        listEl.innerHTML = '<div style="font-size:11px;color:var(--muted);padding:6px 2px;">Nenhum móvel. Clique em "+ Subir Produto" ou no catálogo acima.</div>';
      }
      state.items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'item-row' + (item.id === state.selectedId ? ' selected' : '');
        const thumb = item.imgData
          ? '<img class="item-thumb" src="' + item.imgData + '"/>'
          : '<span class="item-dot" style="background:' + (item.color || '#cbd5e1') + '"></span>';
        row.innerHTML = '<div style="display:flex;align-items:center;gap:6px;min-width:0;">' + thumb +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + item.name + '</span></div>' +
          '<span style="font-size:10px;color:var(--muted);flex-shrink:0;">' + Math.round(item.w * 100) + '×' + Math.round(item.d * 100) + '</span>';
        row.onclick = () => selectItem(item.id);
        listEl.appendChild(row);
      });
    }

    const insp = document.getElementById('inspector-card');
    if (!insp) return;
    const sel = state.items.find(i => i.id === state.selectedId);
    if (!sel) {
      insp.innerHTML = '<div class="sec-title">Editor do Móvel</div><div style="font-size:11px;color:var(--muted);line-height:1.45;">Clique em qualquer móvel na <b>Maquete 3D</b>, na <b>Planta Interativa</b> ou na lista abaixo para mover, girar 90°, redimensionar ou verificar espaço livre.</div>';
      return;
    }
    const issues = checkItemPlacement(sel);
    const statusHtml = issues.length === 0
      ? '<div class="status-chip ok">✓ Posição e circulação livres OK</div>'
      : '<div class="status-chip warn">⚠ ' + issues[0] + '</div>';

    insp.innerHTML = `
      <div class="sec-title"><span>Editando Móvel</span><button class="btn sm danger" onclick="deleteSelected()">Remover</button></div>
      <div style="font-size:12px;font-weight:700;margin-bottom:4px;">${sel.name}</div>
      ${statusHtml}
      <div class="form-grid">
        <div class="field"><label>Largura X (cm)</label><input type="number" min="15" max="400" value="${Math.round(sel.w * 100)}" onchange="updateSelected('w', this.value/100)"></div>
        <div class="field"><label>Profund. Y (cm)</label><input type="number" min="15" max="400" value="${Math.round(sel.d * 100)}" onchange="updateSelected('d', this.value/100)"></div>
        <div class="field"><label>Altura Z (cm)</label><input type="number" min="2" max="260" value="${Math.round(sel.h * 100)}" onchange="updateSelected('h', this.value/100)"></div>
        <div class="field"><label>Cômodo</label>
          <select onchange="moveSelectedToRoom(this.value)">
            ${Object.entries(ROOM_BOUNDS).map(([k, v]) => '<option value="' + k + '"' + (k === sel.room ? ' selected' : '') + '>' + v.name + '</option>').join('')}
          </select>
        </div>
      </div>
      <div class="nudge-pad">
        <button class="btn sm" onclick="rotateSelected()" title="Girar 90°">↻ Girar 90°</button>
        <button class="btn sm" onclick="nudgeSelected(0, -0.10)">↑ Norte</button>
        <button class="btn sm" onclick="duplicateSelected()">+ Duplicar</button>
        <button class="btn sm" onclick="nudgeSelected(-0.10, 0)">← Oeste</button>
        <button class="btn sm" onclick="nudgeSelected(0, 0.10)">↓ Sul</button>
        <button class="btn sm" onclick="nudgeSelected(0.10, 0)">→ Leste</button>
      </div>
    `;
  }

  window.selectItem = function (id) {
    state.selectedId = id;
    renderSidebarUI();
    rebuildDynamicFurniture3D();
    render2DEditor();
  };
  window.updateSelected = function (prop, val) {
    const sel = state.items.find(i => i.id === state.selectedId);
    if (!sel || isNaN(val) || val <= 0) return;
    sel[prop] = +val.toFixed(3);
    syncAll();
  };
  window.nudgeSelected = function (dx, dy) {
    const sel = state.items.find(i => i.id === state.selectedId);
    if (!sel) return;
    sel.x = +(sel.x + dx).toFixed(3);
    sel.y = +(sel.y + dy).toFixed(3);
    syncAll();
  };
  window.rotateSelected = function () {
    const sel = state.items.find(i => i.id === state.selectedId);
    if (!sel) return;
    const cx = sel.x + sel.w / 2, cy = sel.y + sel.d / 2;
    const tmp = sel.w; sel.w = sel.d; sel.d = tmp;
    sel.x = +(cx - sel.w / 2).toFixed(3);
    sel.y = +(cy - sel.d / 2).toFixed(3);
    sel.rot = ((sel.rot || 0) + 90) % 360;
    syncAll();
  };
  window.moveSelectedToRoom = function (roomId) {
    const sel = state.items.find(i => i.id === state.selectedId);
    if (!sel) return;
    sel.room = roomId;
    const spot = findFreeSpot(roomId, sel.w, sel.d);
    sel.x = spot.x; sel.y = spot.y;
    syncAll();
  };
  window.duplicateSelected = function () {
    const sel = state.items.find(i => i.id === state.selectedId);
    if (!sel) return;
    const copy = JSON.parse(JSON.stringify(sel));
    copy.id = 'item_' + Date.now();
    const spot = findFreeSpot(copy.room, copy.w, copy.d);
    copy.x = spot.x; copy.y = spot.y;
    state.items.push(copy);
    state.selectedId = copy.id;
    syncAll();
  };
  window.deleteSelected = function () {
    state.items = state.items.filter(i => i.id !== state.selectedId);
    state.selectedId = null;
    syncAll();
  };

  window.addCatalogItem = function (idx) {
    const tpl = QUICK_CATALOG[idx];
    const spot = findFreeSpot(tpl.room, tpl.w, tpl.d);
    const item = Object.assign({ id: 'cat_' + Date.now(), x: spot.x, y: spot.y, rot: 0 }, tpl);
    state.items.push(item);
    state.preset = 'custom';
    state.selectedId = item.id;
    syncAll();
    showToast(item.name + ' adicionado em ' + ROOM_BOUNDS[item.room].name + '!');
  };

  // Build quick catalog buttons
  (function buildCatalogUI() {
    const box = document.getElementById('quick-catalog');
    if (!box) return;
    QUICK_CATALOG.forEach((c, idx) => {
      const b = document.createElement('button');
      b.className = 'cat-item';
      b.innerHTML = '<strong>+ ' + c.name + '</strong><small>' + Math.round(c.w * 100) + '×' + Math.round(c.d * 100) + ' cm • ' + ROOM_BOUNDS[c.room].name + '</small>';
      b.onclick = () => addCatalogItem(idx);
      box.appendChild(b);
    });
  })();

  // ================== PRODUCT IMAGE UPLOADER (CLIENT-SIDE BG REMOVAL + AUTO 3D/2D) ==================
  const UPLOAD_PRESETS = [
    { label: 'Sofá', cat: 'sofa', room: 'sala', w: 210, d: 90, h: 85 },
    { label: 'Rack / TV', cat: 'rack', room: 'sala', w: 180, d: 38, h: 55 },
    { label: 'Mesa Jantar', cat: 'mesa', room: 'sala', w: 120, d: 80, h: 76 },
    { label: 'Poltrona', cat: 'sofa', room: 'sala', w: 80, d: 82, h: 84 },
    { label: 'Cama Queen', cat: 'cama', room: 'quarto', w: 198, d: 158, h: 105 },
    { label: 'Cama Casal', cat: 'cama', room: 'quarto', w: 188, d: 138, h: 100 },
    { label: 'Guarda-roupa', cat: 'armario', room: 'quarto', w: 180, d: 50, h: 215 },
    { label: 'Escrivaninha', cat: 'mesa', room: 'quarto', w: 110, d: 50, h: 75 },
    { label: 'Geladeira', cat: 'geladeira', room: 'cozinha', w: 65, d: 68, h: 180 },
    { label: 'Armário/Estante', cat: 'armario', room: 'sala', w: 90, d: 40, h: 180 },
    { label: 'Tapete', cat: 'tapete', room: 'sala', w: 200, d: 150, h: 2 }
  ];

  let uploadRawImg = null;
  let uploadProcessedDataUrl = null;
  let uploadDominantColor = '#94a3b8';

  (function buildUploadPresets() {
    const row = document.getElementById('upload-chips');
    if (!row) return;
    UPLOAD_PRESETS.forEach((p, idx) => {
      const ch = document.createElement('button');
      ch.className = 'chip' + (idx === 0 ? ' active' : '');
      ch.textContent = p.label;
      ch.onclick = () => {
        row.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
        ch.classList.add('active');
        document.getElementById('up-cat').value = p.cat;
        document.getElementById('up-room').value = p.room;
        document.getElementById('up-w').value = p.w;
        document.getElementById('up-d').value = p.d;
        document.getElementById('up-h').value = p.h;
        if (!document.getElementById('up-name').value) document.getElementById('up-name').value = p.label;
      };
      row.appendChild(ch);
    });
  })();

  window.openUploadModal = function () {
    document.getElementById('upload-modal').classList.add('open');
  };
  window.closeUploadModal = function () {
    document.getElementById('upload-modal').classList.remove('open');
  };

  function processUploadedImage() {
    if (!uploadRawImg) return;
    const removeBg = document.getElementById('up-removebg').checked;
    const tol = parseInt(document.getElementById('up-tol').value, 10) || 32;

    // Resize cleanly to max 380px for crisp 3D texture & compact JSON sharing
    const maxDim = 380;
    const scale = Math.min(1, maxDim / Math.max(uploadRawImg.width, uploadRawImg.height));
    const cw = Math.max(16, Math.round(uploadRawImg.width * scale));
    const ch = Math.max(16, Math.round(uploadRawImg.height * scale));

    const canvas = document.getElementById('up-preview-canvas');
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(uploadRawImg, 0, 0, cw, ch);

    const imgData = ctx.getImageData(0, 0, cw, ch);
    const data = imgData.data;

    if (removeBg) {
      // Sample 4 corner colors as background seed & flood-fill from image edges!
      const corners = [0, (cw - 1) * 4, ((ch - 1) * cw) * 4, ((ch - 1) * cw + (cw - 1)) * 4];
      const bgR = corners.reduce((s, i) => s + data[i], 0) / 4;
      const bgG = corners.reduce((s, i) => s + data[i + 1], 0) / 4;
      const bgB = corners.reduce((s, i) => s + data[i + 2], 0) / 4;
      const visited = new Uint8Array(cw * ch);
      const stack = [];
      const pushIfBg = (x, y) => {
        const idx = y * cw + x;
        if (visited[idx]) return;
        const p = idx * 4;
        const dist = Math.abs(data[p] - bgR) + Math.abs(data[p + 1] - bgG) + Math.abs(data[p + 2] - bgB);
        if (dist <= tol * 3) { visited[idx] = 1; stack.push(x, y); }
      };
      for (let x = 0; x < cw; x++) { pushIfBg(x, 0); pushIfBg(x, ch - 1); }
      for (let y = 0; y < ch; y++) { pushIfBg(0, y); pushIfBg(cw - 1, y); }
      while (stack.length) {
        const y = stack.pop(), x = stack.pop();
        const p = (y * cw + x) * 4;
        data[p + 3] = 0;
        if (x > 0) pushIfBg(x - 1, y);
        if (x < cw - 1) pushIfBg(x + 1, y);
        if (y > 0) pushIfBg(x, y - 1);
        if (y < ch - 1) pushIfBg(x, y + 1);
      }
      ctx.putImageData(imgData, 0, 0);
    }

    // Extract dominant color of remaining non-transparent pixels
    let rSum = 0, gSum = 0, bSum = 0, cnt = 0;
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] > 140) { rSum += data[i]; gSum += data[i + 1]; bSum += data[i + 2]; cnt++; }
    }
    if (cnt > 0) {
      const r = Math.round(rSum / cnt), g = Math.round(gSum / cnt), b = Math.round(bSum / cnt);
      uploadDominantColor = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    }
    uploadProcessedDataUrl = canvas.toDataURL('image/png');
    document.getElementById('up-drop-hint').style.display = 'none';
    canvas.style.display = 'block';
  }
  window.reprocessUpload = processUploadedImage;

  window.handleProductFile = function (file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        uploadRawImg = img;
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 32);
        const nameEl = document.getElementById('up-name');
        if (!nameEl.value) nameEl.value = cleanName || 'Produto Personalizado';
        // Auto-detect category keyword from filename!
        const low = cleanName.toLowerCase();
        const match = UPLOAD_PRESETS.find(p => low.includes(p.label.toLowerCase().split(' ')[0]) || low.includes(p.cat));
        if (match) {
          document.getElementById('up-cat').value = match.cat;
          document.getElementById('up-room').value = match.room;
          document.getElementById('up-w').value = match.w;
          document.getElementById('up-d').value = match.d;
          document.getElementById('up-h').value = match.h;
        }
        processUploadedImage();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  window.confirmAddProduct = function () {
    if (!uploadProcessedDataUrl) {
      showToast('Selecione ou arraste a imagem do produto primeiro!', true);
      return;
    }
    const name = document.getElementById('up-name').value.trim() || 'Produto Novo';
    const room = document.getElementById('up-room').value;
    const cat = document.getElementById('up-cat').value;
    const w = Math.max(0.15, (parseFloat(document.getElementById('up-w').value) || 120) / 100);
    const d = Math.max(0.15, (parseFloat(document.getElementById('up-d').value) || 60) / 100);
    const h = Math.max(0.02, (parseFloat(document.getElementById('up-h').value) || 85) / 100);
    const mode3d = document.getElementById('up-mode3d').value;

    const spot = findFreeSpot(room, w, d);
    const item = {
      id: 'prod_' + Date.now(),
      name, room, cat,
      x: spot.x, y: spot.y, w, d, h,
      rot: 0,
      color: uploadDominantColor,
      style: mode3d === 'standee' ? 'image_standee' : (cat === 'tapete' ? 'image_rug' : 'image_block'),
      imgData: uploadProcessedDataUrl
    };
    state.items.push(item);
    state.preset = 'custom';
    state.selectedId = item.id;
    closeUploadModal();
    syncAll();
    showToast('"' + name + '" adicionado automaticamente em ' + ROOM_BOUNDS[room].name + ' (Planta + 3D)!');
    // Reset uploader for next product
    document.getElementById('up-name').value = '';
    document.getElementById('up-file').value = '';
  };

  // Drag-and-drop & paste support on modal
  (function wireDropzone() {
    const dz = document.getElementById('up-dropzone');
    if (!dz) return;
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', e => {
      e.preventDefault(); dz.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleProductFile(e.dataTransfer.files[0]);
    });
    window.addEventListener('paste', e => {
      if (!document.getElementById('upload-modal').classList.contains('open')) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const it of items) {
        if (it.type.startsWith('image/')) { handleProductFile(it.getAsFile()); break; }
      }
    });
  })();

  // ================== INTERACTIVE 2D DRAG-AND-DROP FLOOR PLAN EDITOR ==================
  let drag2D = null;
  const imgCache2D = {};

  function render2DEditor() {
    const canvas = document.getElementById('canvas2d');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const S = 52; // px per meter
    const ox = 54, oy = 42;
    const px = x => ox + x * S;
    const py = y => oy + y * S;
    const ps = v => v * S;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Room floors
    const fills = { banheiro: '#edf4f6', lavanderia: '#f1f5f2', sala: '#faf8f4', corredor: '#f6f4ef', quarto: '#f9f7f2', cozinha: '#f5f7f0' };
    MODEL.rooms.forEach(r => {
      ctx.fillStyle = fills[r.id] || '#faf8f4';
      if (r.polygon) {
        ctx.beginPath();
        r.polygon.forEach(([x, y], i) => i === 0 ? ctx.moveTo(px(x), py(y)) : ctx.lineTo(px(x), py(y)));
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillRect(px(r.x), py(r.y), ps(r.w), ps(r.h));
      }
    });

    // Subtle 50cm metric grid
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 0.8;
    for (let x = 0; x <= 5.5; x += 0.5) { ctx.beginPath(); ctx.moveTo(px(x), py(0)); ctx.lineTo(px(x), py(13.7)); ctx.stroke(); }
    for (let y = 0; y <= 14; y += 0.5) { ctx.beginPath(); ctx.moveTo(px(0), py(y)); ctx.lineTo(px(5.4), py(y)); ctx.stroke(); }

    // Door swing clearance zones (subtle amber dashed)
    ctx.save();
    ctx.strokeStyle = 'rgba(217,119,6,0.45)';
    ctx.fillStyle = 'rgba(251,191,36,0.08)';
    ctx.setLineDash([4, 3]);
    DOOR_ZONES.forEach(dz => {
      ctx.fillRect(px(dz.x0), py(dz.y0), ps(dz.x1 - dz.x0), ps(dz.y1 - dz.y0));
      ctx.strokeRect(px(dz.x0), py(dz.y0), ps(dz.x1 - dz.x0), ps(dz.y1 - dz.y0));
    });
    ctx.restore();

    // Fixed bathroom fixtures
    ctx.fillStyle = 'rgba(20,184,166,0.22)'; ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 1.2;
    ctx.fillRect(px(0.87), py(0.00), ps(1.00), ps(0.90));
    ctx.strokeRect(px(0.87), py(0.00), ps(1.00), ps(0.90));
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#64748b';
    ctx.fillRect(px(0.24), py(0.04), ps(0.40), ps(0.60));
    ctx.strokeRect(px(0.24), py(0.04), ps(0.40), ps(0.60));
    ctx.fillRect(px(1.45), py(1.66), ps(0.42), ps(0.60));
    ctx.strokeRect(px(1.45), py(1.66), ps(0.42), ps(0.60));

    // Walls
    ctx.fillStyle = '#1e293b';
    WALL_SEGMENTS.forEach(([x, y, w, h]) => ctx.fillRect(px(x), py(y), ps(w), ps(h)));
    // 60cm grated corridor + Exterior Staircase (rises North -> South!) alongside Quarto!
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(px(4.09), py(6.68), ps(0.60), ps(4.14));
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(px(4.69), py(6.68), ps(0.87), ps(4.14));
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 0.8;
    for (let i = 0; i < 14; i++) {
      const sy = py(6.80 + i * 0.28);
      ctx.beginPath(); ctx.moveTo(px(4.69), sy); ctx.lineTo(px(5.56), sy); ctx.stroke();
    }
    ctx.save(); ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.setLineDash([4, 2]);
    ctx.beginPath(); ctx.moveTo(px(4.69), py(6.68)); ctx.lineTo(px(4.69), py(10.82)); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px(5.24), py(4.56), ps(0.15), ps(2.12));
    ctx.fillRect(px(5.56), py(6.68), ps(0.15), ps(4.14));
    // Black threshold
    ctx.fillStyle = '#09090b';
    ctx.fillRect(px(2.52), py(2.29), ps(0.88), ps(0.15));

    // Room labels
    ctx.fillStyle = 'rgba(15,23,42,0.38)';
    ctx.font = 'bold 10.5px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('BANHEIRO', px(0.93), py(1.32));
    ctx.fillText('NOVA COZINHA', px(3.60), py(1.15));
    ctx.fillText('SALA', px(2.10), py(4.50));
    ctx.fillText('LAV. EXT.', px(4.72), py(4.92));
    ctx.fillText('QUARTO', px(2.48), py(8.70));
    ctx.fillText('ESCRITÓRIO', px(2.48), py(12.35));

    // Dynamic furniture items (draw rugs first!)
    const sorted = [...state.items].sort((a, b) => (a.cat === 'tapete' ? -1 : 1) - (b.cat === 'tapete' ? -1 : 1));
    sorted.forEach(item => {
      const ix = px(item.x), iy = py(item.y), iw = ps(item.w), id = ps(item.d);
      const isSel = item.id === state.selectedId;
      const issues = checkItemPlacement(item);
      ctx.save();
      ctx.fillStyle = item.color || '#cbd5e1';
      ctx.globalAlpha = item.cat === 'tapete' ? 0.45 : 0.85;
      ctx.fillRect(ix, iy, iw, id);
      ctx.globalAlpha = 1;

      if (item.imgData) {
        if (!imgCache2D[item.id]) {
          const im = new Image();
          im.onload = () => render2DEditor();
          im.src = item.imgData;
          imgCache2D[item.id] = im;
        }
        const im = imgCache2D[item.id];
        if (im.complete && im.naturalWidth) {
          ctx.drawImage(im, ix + 2, iy + 2, Math.max(4, iw - 4), Math.max(4, id - 4));
        }
      }

      ctx.strokeStyle = isSel ? '#0284c7' : (issues.length ? '#dc2626' : '#334155');
      ctx.lineWidth = isSel ? 2.8 : (issues.length ? 2 : 1.1);
      ctx.strokeRect(ix, iy, iw, id);

      // Label pill
      ctx.fillStyle = isSel ? '#0284c7' : 'rgba(15,23,42,0.82)';
      ctx.font = 'bold 9.5px Segoe UI';
      ctx.textAlign = 'center';
      const label = item.name.length > 18 ? item.name.slice(0, 17) + '…' : item.name;
      const tw = ctx.measureText(label).width + 8;
      ctx.fillRect(ix + iw / 2 - tw / 2, iy + id / 2 - 7, tw, 13);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, ix + iw / 2, iy + id / 2 + 2.5);
      ctx.restore();
    });
  }

  (function wire2DEditor() {
    const canvas = document.getElementById('canvas2d');
    if (!canvas) return;
    const S = 52, ox = 54, oy = 42;
    const toMeters = (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = canvas.width / rect.width, sy = canvas.height / rect.height;
      return {
        mx: ((e.clientX - rect.left) * sx - ox) / S,
        my: ((e.clientY - rect.top) * sy - oy) / S
      };
    };
    canvas.addEventListener('pointerdown', e => {
      const { mx, my } = toMeters(e);
      // Hit test top-down (non-rugs first)
      const candidates = [...state.items].reverse();
      const hit = candidates.find(it => mx >= it.x && mx <= it.x + it.w && my >= it.y && my <= it.y + it.d);
      if (hit) {
        state.selectedId = hit.id;
        drag2D = { item: hit, offX: mx - hit.x, offY: my - hit.y };
        canvas.setPointerCapture(e.pointerId);
        renderSidebarUI();
        render2DEditor();
      } else {
        state.selectedId = null;
        renderSidebarUI();
        render2DEditor();
      }
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag2D) return;
      const { mx, my } = toMeters(e);
      drag2D.item.x = +(Math.round((mx - drag2D.offX) * 50) / 50).toFixed(2); // 2cm snap
      drag2D.item.y = +(Math.round((my - drag2D.offY) * 50) / 50).toFixed(2);
      // Auto-update room tag
      const cx = drag2D.item.x + drag2D.item.w / 2, cy = drag2D.item.y + drag2D.item.d / 2;
      for (const [k, r] of Object.entries(ROOM_BOUNDS)) {
        if (cx >= r.x0 && cx <= r.x1 && cy >= r.y0 && cy <= r.y1) { drag2D.item.room = k; break; }
      }
      render2DEditor();
    });
    canvas.addEventListener('pointerup', () => {
      if (drag2D) {
        drag2D = null;
        state.preset = 'custom';
        syncAll();
      }
    });
  })();

  // ================== POPULATE SPECS TABLES ==================
  (function fillTables() {
    const rT = document.getElementById('tbl-rooms');
    if (rT) MODEL.rooms.forEach(r => {
      rT.innerHTML += '<tr><td><strong>' + r.name + '</strong></td><td>' + r.measuredLabel + '</td><td><strong>' + r.area.toFixed(2).replace('.', ',') + ' m²</strong></td><td>' + r.notes + '</td></tr>';
    });
    const oT = document.getElementById('tbl-openings');
    if (oT) MODEL.openings.forEach(o => {
      oT.innerHTML += '<tr><td><strong>' + o.id + '</strong></td><td>' + o.label + '</td><td>' + o.width.toFixed(2).replace('.', ',') + ' × ' + o.height.toFixed(2).replace('.', ',') + ' m</td><td>' + (o.sill ? o.sill.toFixed(2).replace('.', ',') + ' m' : '0,00 m') + '</td></tr>';
    });
    const fT = document.getElementById('tbl-furniture');
    if (fT) MODEL.furniture.forEach(f => {
      fT.innerHTML += '<tr><td><strong>' + f.name + '</strong></td><td style="text-transform:capitalize">' + f.room + '</td><td>' + f.measured + '</td><td>' + (f.category === 'measured' ? 'Medido na folha' : 'Foto') + '</td></tr>';
    });
  })();

  // ================== THREE.JS 3D ENGINE ==================
  let gDynamicFurn = null;
  let rebuildDynamicFurniture3D = () => {};

  function init3D() {
    if (typeof THREE === 'undefined') {
      document.querySelector('.viewport-wrap').innerHTML = '<div style="padding:36px;color:#cbd5e1;max-width:520px;margin:40px auto;text-align:center;"><h3>Carregando biblioteca 3D (Three.js)...</h3><p style="margin-top:8px;font-size:12.5px;color:#94a3b8">Verifique a conexão com a internet para carregar o motor WebGL.</p></div>';
      return;
    }

    const canvas = document.getElementById('canvas3d');
    const wrap = canvas.parentElement;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);

    const camera = new THREE.PerspectiveCamera(48, Math.max(1, wrap.clientWidth) / Math.max(1, wrap.clientHeight), 0.05, 100);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = true;
    controls.minDistance = 0.25;
    controls.maxPolarAngle = Math.PI * 0.92;

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 0.95);
    sun.position.set(11, 16, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -10; sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.38);
    fill.position.set(-8, 9, 12);
    scene.add(fill);

    const warmLights = new THREE.Group();
    [[0.95, 2.5, 1.15, 0.65], [3.6, 2.5, 1.2, 0.7], [2.3, 2.5, 4.4, 0.95], [0.43, 2.5, 9.8, 0.5], [2.45, 2.5, 8.7, 0.8], [2.45, 2.5, 12.3, 0.8]].forEach(([lx, ly, lz, inten]) => {
      const pl = new THREE.PointLight(0xffeed6, inten, 7.5, 1.4);
      pl.position.set(lx, ly, lz);
      warmLights.add(pl);
    });
    warmLights.visible = false;
    scene.add(warmLights);

    const CX = 2.60, CZ = 6.80;
    const root = new THREE.Group();
    root.position.set(-CX, 0, -CZ);
    scene.add(root);

    // Procedural textures
    function makeCeramicFloorTexture() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#c5bfb5'; ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(155,148,138,0.16)' : 'rgba(225,220,212,0.18)';
        ctx.beginPath(); ctx.ellipse(Math.random() * 512, Math.random() * 512, 15 + Math.random() * 55, 6 + Math.random() * 20, Math.random() * Math.PI, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#8b857b'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 508, 508);
      ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 512); ctx.moveTo(0, 256); ctx.lineTo(512, 256); ctx.stroke();
      const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function makeBathWallTexture(widthM) {
      const pxPerM = 200;
      const c = document.createElement('canvas');
      c.width = Math.max(64, Math.round(widthM * pxPerM)); c.height = Math.round(H * pxPerM);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#e5dfd5'; ctx.fillRect(0, 0, c.width, c.height);
      const tp = 50;
      for (let x = 0; x < c.width; x += tp) {
        for (let y = 0; y < c.height; y += tp) {
          ctx.fillStyle = '#ece7de'; ctx.fillRect(x + 5, y + 5, tp - 10, tp - 10);
          ctx.strokeStyle = '#b9b2a7'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, tp, tp);
        }
      }
      const st = c.height - Math.round(1.63 * pxPerM), sh = Math.round(0.08 * pxPerM);
      ctx.fillStyle = '#d8cec0'; ctx.fillRect(0, st, c.width, sh);
      ctx.strokeStyle = '#7c5338'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, st); ctx.lineTo(c.width, st); ctx.moveTo(0, st + sh); ctx.lineTo(c.width, st + sh); ctx.stroke();
      for (let x = 10; x < c.width; x += 22) {
        ctx.fillStyle = '#6b3e26'; ctx.beginPath(); ctx.arc(x, st + sh / 2, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#a67c52'; ctx.beginPath(); ctx.arc(x + 11, st + sh / 2, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const matWhiteWall = new THREE.MeshStandardMaterial({ color: 0xf2f1ee, roughness: 0.88 });
    const matGrayWall = new THREE.MeshStandardMaterial({ color: 0x9aa0a4, roughness: 0.86 });
    const matAlum = new THREE.MeshStandardMaterial({ color: 0xcbd2d9, metalness: 0.65, roughness: 0.35 });
    const matSteelDark = new THREE.MeshStandardMaterial({ color: 0x272b30, metalness: 0.5, roughness: 0.4 });
    const matGlass = new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.34, roughness: 0.1, side: THREE.DoubleSide });
    const matGlassFrosted = new THREE.MeshStandardMaterial({ color: 0xe2eef5, transparent: true, opacity: 0.62, roughness: 0.55, side: THREE.DoubleSide });
    const matGlassPink = new THREE.MeshPhysicalMaterial({ color: 0xd946ef, transparent: true, opacity: 0.36, roughness: 0.15, side: THREE.DoubleSide });
    const matGlassGreen = new THREE.MeshPhysicalMaterial({ color: 0x2d8a7e, transparent: true, opacity: 0.42, roughness: 0.08, side: THREE.DoubleSide });
    const matWoodWhite = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.55 });
    const matBlackStone = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.28, metalness: 0.1 });
    const matMirror = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.92, roughness: 0.08 });
    const matCeramicWhite = new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.22 });
    const matBaseboard = new THREE.MeshStandardMaterial({ color: 0xbcb6ac, roughness: 0.6 });
    const floorTexBase = makeCeramicFloorTexture();

    const gWalls = new THREE.Group();
    const gRoof = new THREE.Group();
    const gGarage = new THREE.Group();
    const gFixedBath = new THREE.Group();
    gDynamicFurn = new THREE.Group();
    const gElec = new THREE.Group();
    const gLabels = new THREE.Group();
    root.add(gWalls, gRoof, gGarage, gFixedBath, gDynamicFurn, gElec, gLabels);

    // Lower site plane to ground/garage floor level (y = -2.65 m)
    const GH = 2.65; // Garage floor-to-slab height (underneath the house!)
    const site = new THREE.Mesh(new THREE.PlaneGeometry(28, 32), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 }));
    site.rotation.x = -Math.PI / 2; site.position.set(2.6, -GH - 0.06, 6.8); site.receiveShadow = true;
    root.add(site);

    function addFloorRect(x, z, w, d) {
      const tex = floorTexBase.clone(); tex.needsUpdate = true; tex.repeat.set(w / 0.90, d / 0.90);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.10, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
      m.position.set(x + w / 2, -0.05, z + d / 2); m.receiveShadow = true; root.add(m);
    }
    addFloorRect(0, 0, 1.87, 2.29); addFloorRect(2.02, 0.20, 3.22, 2.09);
    addFloorRect(0, 2.44, 4.06, 4.09); addFloorRect(4.06, 2.44, 1.18, 1.97);
    addFloorRect(4.21, 4.56, 1.03, 2.12); // Nova Lavanderia (>1m, ~20-35cm passage beside machine)
    addFloorRect(4.09, 6.68, 0.60, 4.14); // Corredor lateral de 60 cm com grade até final da parede do quarto!
    addFloorRect(0, 6.53, 0.86, 6.83); addFloorRect(1.01, 6.68, 2.93, 4.14);
    addFloorRect(1.01, 10.97, 2.93, 2.67);
    addFloorRect(0.34, 2.29, 0.74, 0.15); addFloorRect(4.18, 4.41, 0.86, 0.15);
    addFloorRect(0.86, 9.75, 0.15, 0.85); addFloorRect(0.86, 12.37, 0.15, 0.97);

    const soleira = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.018, 0.16), matBlackStone);
    soleira.position.set(2.96, 0.009, 2.365); root.add(soleira);

    function addBox(group, mat, x, y, z, w, h, d, cast = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x + w / 2, y + h / 2, z + d / 2);
      m.castShadow = cast; m.receiveShadow = true;
      group.add(m); return m;
    }

    // Walls + Headers + Sills (P1 NOW ON Y=4.41 meeting window wall J4!)
    WALL_SEGMENTS.forEach(([x, z, w, d]) => addBox(gWalls, matWhiteWall, x, 0, z, w, H, d));
    // Exterior outer boundary walls (Lavanderia + Staircase)
    const matMuro = new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.92 });
    addBox(gWalls, matMuro, 5.24, 0, 4.56, T, 2.35, 2.27);
    addBox(gWalls, matMuro, 5.24, 0, 6.68, 0.47, 2.35, T);
    addBox(gWalls, matMuro, 5.56, 0, 6.68, T, 2.35, 4.14);
    const extRoof = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 2.12), matGlass);
    extRoof.position.set(4.76, 2.38, 5.62); gRoof.add(extRoof);

    // 60 cm Grated Corridor Metal Grille (GRADE at X=4.69) protecting the drop to the staircase!
    const matGrille = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
    for (let z = 6.72; z <= 10.80; z += 0.14) {
      addBox(gWalls, matGrille, 4.68, 0, z, 0.02, 1.35, 0.02, false);
    }
    [0.08, 0.70, 1.32].forEach(hy => addBox(gWalls, matGrille, 4.68, hy, 6.68, 0.025, 0.03, 4.14, false));

    // ================== GROUND-FLOOR GARAGE (GARAGEM EMBAIXO, y = -2.65..0.00 m) ==================
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0xb8b5ae, roughness: 0.88 });
    const matGarFloor = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
    const matGarWall = new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.92 });
    // Garage concrete floor slab (under the entire house + stairwell!)
    addBox(gGarage, matGarFloor, -0.15, -GH - 0.05, -0.15, 5.90, 0.10, 14.00, false);
    // Garage structural concrete columns supporting the elevated house
    [[-0.10, -0.10], [5.14, -0.10], [-0.10, 4.40], [5.14, 4.40], [-0.10, 6.60], [5.52, 6.60], [-0.10, 10.75], [5.52, 10.75], [-0.10, 13.64], [3.94, 13.64]].forEach(([px, pz]) => {
      addBox(gGarage, matConcrete, px, -GH, pz, 0.22, GH - 0.08, 0.22);
    });
    // Garage perimeter masonry walls (West & South closed; East & North partially open to see inside!)
    addBox(gGarage, matGarWall, -0.15, -GH, -0.15, T, GH - 0.05, 13.94); // West wall
    addBox(gGarage, matGarWall, -0.15, -GH, 13.64, 4.24, GH - 0.05, T);   // South wall
    addBox(gGarage, matGarWall, 5.56, -GH, 6.68, T, GH - 0.05, 4.14);    // Stairwell East wall down to ground
    addBox(gGarage, matGarWall, 5.24, -GH, 4.56, T, GH - 0.05, 2.12);    // Under-laundry East wall
    // Front Garage Gate (Portão de Garagem — slatted dark steel, slightly open/translucent frame)
    addBox(gGarage, matGrille, 0.12, -GH, -0.12, 4.98, 0.06, 0.06, false);
    addBox(gGarage, matGrille, 0.12, -0.18, -0.12, 4.98, 0.08, 0.06, false);
    for (let gx = 0.20; gx < 5.05; gx += 0.22) {
      addBox(gGarage, matGrille, gx, -GH + 0.06, -0.11, 0.03, GH - 0.24, 0.03, false);
    }
    // Parked Car Silhouette inside garage for real-world scale!
    const matCar = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.55 });
    addBox(gGarage, matCar, 1.45, -GH + 0.32, 1.80, 1.82, 0.68, 4.25); // car body
    addBox(gGarage, new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.2, metalness: 0.7 }), 1.58, -GH + 1.00, 2.85, 1.56, 0.52, 2.15); // cabin
    [[1.42, 2.55], [3.16, 2.55], [1.42, 5.15], [3.16, 5.15]].forEach(([wx, wz]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16), matSteelDark);
      wh.rotation.z = Math.PI / 2; wh.position.set(wx + 0.06, -GH + 0.32, wz); gGarage.add(wh);
    });

    // REAL 3D EXTERIOR STAIRCASE (ESCADA) connecting GARAGE (y=-2.65, South Z=10.54) UP to HOUSE/LAVANDERIA (y=0.00, North Z=6.68)!
    for (let s = 0; s < 14; s++) {
      const stepTopY = -GH + (s + 1) * (GH / 14);
      const stepH = (s + 1) * (GH / 14);
      const stepZ = 10.54 - s * 0.28; // Lowest at South (garage floor), highest at North (meets Nova Lavanderia!)
      addBox(gGarage, matConcrete, 4.71, -GH, stepZ, 0.85, stepH, 0.28);
    }
    // Handrail cleanly sloped parallel to stair ascent (from y=-1.65 at South Z=10.6 to y=+0.95 at North Z=6.7)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 4.65), matGrille);
    rail.position.set(4.74, -0.35, 8.65); rail.rotation.x = 0.60; gGarage.add(rail);

    addBox(gWalls, matWhiteWall, 4.18, 2.10, 4.41, 0.86, H - 2.10, T); // P1 header on Y=4.41
    addBox(gWalls, matWhiteWall, 0.34, 2.10, 2.29, 0.74, H - 2.10, T);
    addBox(gWalls, matWhiteWall, 2.52, 2.15, 2.29, 0.88, H - 2.15, T);
    addBox(gWalls, matWhiteWall, 0.00, 2.15, 6.53, 0.86, H - 2.15, T);
    addBox(gWalls, matWhiteWall, 0.86, 2.10, 9.75, T, H - 2.10, 0.85);
    addBox(gWalls, matWhiteWall, 0.86, 2.15, 12.37, T, H - 2.15, 0.97);
    addBox(gWalls, matWhiteWall, 2.12, 0, 0.05, 3.00, 1.05, T); addBox(gWalls, matWhiteWall, 2.12, 2.20, 0.05, 3.00, H - 2.20, T);
    addBox(gWalls, matWhiteWall, 0.22, 0, -0.15, 0.56, 1.72, T); addBox(gWalls, matWhiteWall, 0.22, 2.30, -0.15, 0.56, H - 2.30, T);
    addBox(gWalls, matWhiteWall, 1.87, 0, 1.02, T, 1.62, 0.56); addBox(gWalls, matWhiteWall, 1.87, 2.20, 1.02, T, H - 2.20, 0.56);
    addBox(gWalls, matWhiteWall, 4.06, 0, 4.74, T, 1.05, 1.46); addBox(gWalls, matWhiteWall, 4.06, 2.05, 4.74, T, H - 2.05, 1.46);
    addBox(gWalls, matWhiteWall, 3.94, 0, 8.00, T, 1.05, 1.50); addBox(gWalls, matWhiteWall, 3.94, 2.05, 8.00, T, H - 2.05, 1.50);
    // J6 Escritório window facing Corredor (X=0.86..1.01, Z=11.17..12.17, sill 1.05, h 1.00)
    addBox(gWalls, matWhiteWall, 0.86, 0, 11.17, T, 1.05, 1.00); addBox(gWalls, matWhiteWall, 0.86, 2.05, 11.17, T, H - 2.05, 1.00);

    // Sala Gray Accent Walls (East wall X=5.24 is now SOLID GRAY; Y=4.41 return wall has P1 cutout!)
    const eps = 0.005;
    addBox(gWalls, matGrayWall, 0, 0.08, 2.44, eps, H - 0.08, 4.09, false);
    addBox(gWalls, matGrayWall, 5.24 - eps, 0.08, 2.44, eps, H - 0.08, 1.97, false); // Solid gray East wall!
    addBox(gWalls, matGrayWall, 4.06, 0.08, 4.41 - eps, 0.12, H - 0.08, eps, false); // West jamb of P1
    addBox(gWalls, matGrayWall, 5.04, 0.08, 4.41 - eps, 0.20, H - 0.08, eps, false); // East jamb of P1
    addBox(gWalls, matGrayWall, 4.18, 2.10, 4.41 - eps, 0.86, H - 2.10, eps, false); // Header over P1
    addBox(gWalls, matGrayWall, 4.06 - eps, 0.08, 4.41, eps, H - 0.08, 0.33, false);
    addBox(gWalls, matGrayWall, 4.06 - eps, 0.08, 6.20, eps, H - 0.08, 0.33, false);
    addBox(gWalls, matGrayWall, 4.06 - eps, 0.08, 4.74, eps, 0.97, 1.46, false);
    addBox(gWalls, matGrayWall, 4.06 - eps, 2.05, 4.74, eps, H - 2.05, 1.46, false);

    // Banheiro Ceramic Wall Tiles + Decorative Stripe
    function addBathFace(x, z, w, h, rotY, yBase = 0) {
      const mat = new THREE.MeshStandardMaterial({ map: makeBathWallTexture(w), roughness: 0.35 });
      const geo = new THREE.PlaneGeometry(w, h);
      const uv = geo.attributes.uv;
      const v0 = yBase / H, v1 = (yBase + h) / H;
      uv.setXY(0, 0, v1); uv.setXY(1, 1, v1); uv.setXY(2, 0, v0); uv.setXY(3, 1, v0);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, yBase + h / 2, z); m.rotation.y = rotY; gWalls.add(m);
    }
    addBathFace(0.006, 1.145, 2.29, H, Math.PI / 2, 0);
    addBathFace(0.11, 0.006, 0.22, H, 0, 0); addBathFace(1.325, 0.006, 1.09, H, 0, 0);
    addBathFace(0.50, 0.006, 0.56, 1.72, 0, 0); addBathFace(0.50, 0.006, 0.56, H - 2.30, 0, 2.30);
    addBathFace(1.864, 0.51, 1.02, H, -Math.PI / 2, 0); addBathFace(1.864, 1.935, 0.71, H, -Math.PI / 2, 0);
    addBathFace(1.864, 1.30, 0.56, 1.62, -Math.PI / 2, 0); addBathFace(1.864, 1.30, 0.56, H - 2.20, -Math.PI / 2, 2.20);
    addBathFace(0.17, 2.284, 0.34, H, Math.PI, 0); addBathFace(1.475, 2.284, 0.79, H, Math.PI, 0);
    addBathFace(0.71, 2.284, 0.74, H - 2.10, Math.PI, 2.10);

    // Baseboards + Diagonal Corner Beams
    [[0,2.44,0.015,4.09],[1.08,2.44,1.44,0.015],[3.40,2.44,1.84,0.015],[0.86,6.515,3.20,0.015],[4.045,4.41,0.015,2.12],[2.02,0.20,3.22,0.015],[5.225,0.20,0.015,2.09],[1.01,6.68,2.93,0.015],[1.01,10.805,2.93,0.015],[3.925,6.68,0.015,4.14]].forEach(([x,z,w,d]) => addBox(gWalls, matBaseboard, x, 0, z, w, 0.08, d, false));
    [[0, 0, 1, 1], [5.24, 0.20, -1, 1]].forEach(([x, z, dx, dz]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.16), matWhiteWall);
      b.position.set(x + dx * 0.14, H - 0.22, z + dz * 0.14);
      b.rotation.z = dx * 0.55; b.rotation.x = -dz * 0.55; gWalls.add(b);
    });

    // Windows & Doors (J1..J5, P1..P3)
    // J1 Maxim-ar 4 bays + pink tinted top
    addBox(gWalls, matAlum, 2.12, 1.05, 0.095, 3.00, 0.04, 0.06);
    addBox(gWalls, matAlum, 2.12, 2.16, 0.095, 3.00, 0.04, 0.06);
    addBox(gWalls, matAlum, 2.12, 1.85, 0.095, 3.00, 0.035, 0.06);
    for (let i = 0; i <= 4; i++) addBox(gWalls, matAlum, 2.12 + i * 0.75 - 0.02, 1.05, 0.095, 0.04, 1.15, 0.06);
    const tg = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.30, 0.015), matGlassPink);
    tg.position.set(3.62, 2.02, 0.125); gWalls.add(tg);
    for (let i = 0; i < 4; i++) {
      const sash = new THREE.Group(); sash.position.set(2.12 + i * 0.75 + 0.375, 1.83, 0.125); sash.rotation.x = 0.28;
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.74, 0.015), matGlass); pane.position.y = -0.37; sash.add(pane);
      gWalls.add(sash);
    }
    // J2 & J3 Basculantes
    function addBasc(x, y, z, w, h, alongZ) {
      if (!alongZ) {
        addBox(gWalls, matAlum, x, y, z - 0.03, w, 0.03, 0.06); addBox(gWalls, matAlum, x, y + h - 0.03, z - 0.03, w, 0.03, 0.06);
        for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h / 3 - 0.03, 0.015), matGlassFrosted); s.position.set(x + w / 2, y + (i + 0.5) * (h / 3), z); s.rotation.x = 0.32; gWalls.add(s); }
      } else {
        addBox(gWalls, matAlum, x - 0.03, y, z, 0.06, 0.03, w); addBox(gWalls, matAlum, x - 0.03, y + h - 0.03, z, 0.06, 0.03, w);
        for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.015, h / 3 - 0.03, w - 0.06), matGlassFrosted); s.position.set(x, y + (i + 0.5) * (h / 3), z + w / 2); s.rotation.z = -0.32; gWalls.add(s); }
      }
    }
    addBasc(0.22, 1.72, -0.075, 0.56, 0.58, false);
    addBasc(1.945, 1.62, 1.02, 0.56, 0.58, true);

    // J4 Sala 4-panel grille window
    addBox(gWalls, matAlum, 4.095, 1.05, 4.74, 0.08, 0.04, 1.46); addBox(gWalls, matAlum, 4.095, 2.01, 4.74, 0.08, 0.04, 1.46);
    for (let i = 0; i <= 4; i++) addBox(gWalls, matAlum, 4.105, 1.05, 4.74 + i * (1.46 / 4) - 0.015, 0.06, 1.00, 0.03);
    for (let i = 1; i < 12; i++) addBox(gWalls, matAlum, 4.18, 1.07, 4.74 + i * (1.46 / 12) - 0.008, 0.015, 0.96, 0.015, false);
    addBox(gWalls, matAlum, 4.18, 1.55, 4.74, 0.015, 0.018, 1.46, false);
    const j4g = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.94, 1.40), matGlass); j4g.position.set(4.135, 1.55, 5.47); gWalls.add(j4g);

    // J5 Quarto 3-panel veneziana
    addBox(gWalls, matAlum, 3.975, 1.05, 8.00, 0.08, 0.04, 1.50); addBox(gWalls, matAlum, 3.975, 2.01, 8.00, 0.08, 0.04, 1.50);
    [8.02, 9.00].forEach(zs => {
      addBox(gWalls, matAlum, 3.99, 1.08, zs, 0.05, 0.94, 0.48);
      for (let j = 1; j < 10; j++) addBox(gWalls, matSteelDark, 3.98, 1.05 + j * 0.10, zs + 0.03, 0.012, 0.012, 0.42, false);
    });
    const j5g = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.92, 0.50), matGlass); j5g.position.set(4.015, 1.55, 8.75); gWalls.add(j5g);

    // J6 Escritório 2-panel sliding aluminum window facing the Corredor!
    addBox(gWalls, matAlum, 0.895, 1.05, 11.17, 0.08, 0.04, 1.00);
    addBox(gWalls, matAlum, 0.895, 2.01, 11.17, 0.08, 0.04, 1.00);
    addBox(gWalls, matAlum, 0.905, 1.05, 11.17, 0.06, 1.00, 0.035);
    addBox(gWalls, matAlum, 0.905, 1.05, 11.655, 0.06, 1.00, 0.03);
    addBox(gWalls, matAlum, 0.905, 1.05, 12.135, 0.06, 1.00, 0.035);
    const j6g = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.92, 0.94), matGlass); j6g.position.set(0.935, 1.55, 11.67); gWalls.add(j6g);

    // P1 Aluminum Front Door — ON Y=4.41 (X=4.18..5.04) meeting window wall J4, opening into 1m exterior corridor!
    addBox(gWalls, matAlum, 4.18, 0, 4.45, 0.04, 2.10, 0.06);
    addBox(gWalls, matAlum, 5.00, 0, 4.45, 0.04, 2.10, 0.06);
    addBox(gWalls, matAlum, 4.18, 2.06, 4.45, 0.86, 0.04, 0.06);
    addBox(gWalls, matAlum, 4.22, 0.02, 4.46, 0.78, 0.52, 0.04); // bottom louvers
    const p1g = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.48, 0.012), matGlassFrosted); p1g.position.set(4.61, 1.30, 4.48); gWalls.add(p1g);
    for (let i = 1; i <= 3; i++) addBox(gWalls, matAlum, 4.18 + i * 0.215, 0.54, 4.465, 0.018, 1.52, 0.03, false);
    addBox(gWalls, matSteelDark, 4.92, 0.98, 4.42, 0.09, 0.03, 0.08, false);

    // P2 & P3 Interior Doors (properly swung inward!)
    const doorP2 = new THREE.Group(); doorP2.position.set(0.36, 0, 2.29); doorP2.rotation.y = 1.30;
    addBox(doorP2, matWoodWhite, 0, 0.01, -0.02, 0.72, 2.08, 0.035);
    addBox(doorP2, matAlum, 0.62, 0.98, -0.05, 0.09, 0.025, 0.09, false);
    gWalls.add(doorP2);

    const doorP3 = new THREE.Group(); doorP3.position.set(1.01, 0, 10.58); doorP3.rotation.y = 0.08;
    addBox(doorP3, matWoodWhite, 0, 0.01, -0.035, 0.83, 2.08, 0.035);
    addBox(doorP3, matAlum, 0.72, 0.98, -0.06, 0.09, 0.025, 0.09, false);
    gWalls.add(doorP3);

    // Roof slab
    addBox(gRoof, matWhiteWall, -0.15, H, -0.15, 5.54, 0.12, 4.71, false);
    addBox(gRoof, matWhiteWall, -0.15, H, 4.56, 4.36, 0.12, 2.12, false);
    addBox(gRoof, matWhiteWall, -0.15, H, 6.68, 4.24, 0.12, 7.11, false);
    gRoof.visible = false;

    // Fixed Bathroom Installations (always present!)
    addBox(gFixedBath, matGlassGreen, 0.87, 0.02, 0.02, 0.018, 1.92, 0.88, false);
    addBox(gFixedBath, matGlassGreen, 0.87, 0.02, 0.88, 0.98, 1.92, 0.018, false);
    addBox(gFixedBath, matWoodWhite, 0.86, 1.94, 0.00, 0.04, 0.055, 0.90);
    addBox(gFixedBath, matWoodWhite, 0.86, 1.94, 0.86, 1.00, 0.055, 0.045);
    addBox(gFixedBath, matCeramicWhite, 0.25, 0.36, 0.05, 0.38, 0.40, 0.19);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.38, 18), matCeramicWhite);
    bowl.position.set(0.44, 0.19, 0.42); gFixedBath.add(bowl);
    addBox(gFixedBath, matWoodWhite, 1.45, 0.08, 1.66, 0.41, 0.64, 0.60);
    addBox(gFixedBath, matGlassGreen, 1.44, 0.72, 1.65, 0.43, 0.02, 0.62, false);
    addBox(gFixedBath, matCeramicWhite, 1.50, 0.74, 1.74, 0.32, 0.13, 0.44);
    addBox(gFixedBath, matMirror, 1.855, 0.90, 1.76, 0.015, 0.58, 0.40, false);

    // Electrical conduits & switches
    addBox(gElec, matWoodWhite, 2.05, 1.24, 6.512, 2.00, 0.025, 0.02, false);
    MODEL.electrical.forEach(e => addBox(gElec, matWoodWhite, e.x - 0.03, e.h, e.y - 0.03, 0.06, 0.11, 0.025, false));

    // Floating room labels
    function makeLabelSprite(title, sub) {
      const c = document.createElement('canvas'); c.width = 360; c.height = 110;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(11,17,32,0.84)'; ctx.strokeStyle = 'rgba(56,189,248,0.85)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(6, 6, 348, 98, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 28px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(title, 180, 47);
      ctx.fillStyle = '#38bdf8'; ctx.font = '600 21px Segoe UI'; ctx.fillText(sub, 180, 80);
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set(1.30, 0.40, 1); return sp;
    }
    [['BANHEIRO','4,28 m²',0.93,2.92,1.14],['NOVA COZINHA','6,30 m²',3.63,2.92,1.20],['SALA + HALL','18,93 m²',2.30,2.92,4.45],['NOVA LAVANDERIA','>1m → 60cm Grade',4.75,2.75,5.60],['CORREDOR','5,74 m²',0.43,2.92,9.75],['QUARTO','11,92 m²',2.50,2.92,8.70],['ESCRITÓRIO','7,82 m²',2.45,2.92,12.30]].forEach(([t,s,x,y,z]) => {
      const sp = makeLabelSprite(t, s); sp.position.set(x, y, z); gLabels.add(sp);
    });

    // Procedural veined marble texture for the Nova Cozinha full-wall countertop!
    function makeMarbleTexture() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f3f2ef'; ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(130, 136, 145, 0.28)';
      for (let i = 0; i < 28; i++) {
        ctx.lineWidth = 1 + Math.random() * 2.5;
        ctx.beginPath();
        let vx = Math.random() * 512, vy = 0;
        ctx.moveTo(vx, vy);
        for (let k = 0; k < 6; k++) { vx += (Math.random() - 0.5) * 90; vy += 90; ctx.lineTo(vx, vy); }
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const matMarble = new THREE.MeshStandardMaterial({ map: makeMarbleTexture(), roughness: 0.18, metalness: 0.05 });
    const matInox = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 });
    const matWoodOak = new THREE.MeshStandardMaterial({ color: 0x9c7350, roughness: 0.62 });
    const matFoliage = new THREE.MeshStandardMaterial({ color: 0x2f6f4e, roughness: 0.8 });

    // ================== DYNAMIC 3D FURNITURE BUILDER (CATALOG + UPLOADED PRODUCT IMAGES!) ==================
    const texLoader3D = new THREE.TextureLoader();

    function buildFurnitureMesh(item) {
      const grp = new THREE.Group();
      grp.userData.itemId = item.id;
      const matMain = new THREE.MeshStandardMaterial({ color: item.color || '#cbd5e1', roughness: 0.62 });
      const { x, y, w, d, h, style } = item;

      if (item.imgData) {
        const tex = texLoader3D.load(item.imgData);
        tex.encoding = THREE.sRGBEncoding;
        if (style === 'image_rug') {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.015, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
          m.position.set(x + w / 2, 0.01, y + d / 2); grp.add(m);
        } else if (style === 'image_standee') {
          // Volumetric subtle shadow plinth + crisp double-sided vertical cutout of the real product photo!
          addBox(grp, new THREE.MeshStandardMaterial({ color: item.color || '#94a3b8', transparent: true, opacity: 0.25 }), x, 0.005, y, w, 0.03, d, false);
          const span = Math.max(w, d);
          const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(span, h),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide })
          );
          plane.position.set(x + w / 2, h / 2 + 0.02, y + d / 2);
          if (d > w) plane.rotation.y = Math.PI / 2;
          grp.add(plane);
        } else {
          // 3D Volumetric Furniture Block with product photo applied to its front & back faces + matching dominant-color sides!
          const sideMat = new THREE.MeshStandardMaterial({ color: item.color || '#cbd5e1', roughness: 0.55 });
          const photoMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
          const mats = (w >= d)
            ? [sideMat, sideMat, sideMat, sideMat, photoMat, photoMat]
            : [photoMat, photoMat, sideMat, sideMat, sideMat, sideMat];
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
          m.position.set(x + w / 2, h / 2, y + d / 2);
          m.castShadow = true; m.receiveShadow = true;
          grp.add(m);
        }
      } else if (style === 'sofa') {
        // Realistic modern sofa (seat + backrest + armrests + cushions)
        const seatH = h * 0.45;
        addBox(grp, matMain, x, 0.04, y, w, seatH, d);
        if (w >= d) {
          addBox(grp, matMain, x, seatH, y, w, h - seatH, d * 0.26); // backrest
          addBox(grp, matMain, x, seatH, y, 0.16, h * 0.30, d); // left arm
          addBox(grp, matMain, x + w - 0.16, seatH, y, 0.16, h * 0.30, d); // right arm
        } else {
          addBox(grp, matMain, x, seatH, y, w * 0.26, h - seatH, d);
          addBox(grp, matMain, x, seatH, y, w, h * 0.30, 0.16);
          addBox(grp, matMain, x, seatH, y + d - 0.16, w, h * 0.30, 0.16);
        }
      } else if (style === 'marble_kitchen_west') {
        // FULL-WALL MARBLE COUNTERTOP (2.09 x 0.60 m) + LOWER CABINETS + 72cm GOURMET SINK + STOVE + WALL SUGGAR!
        // Lower white custom cabinetry + toe kick
        addBox(grp, matWoodWhite, x, 0.10, y + 0.76, w - 0.03, h - 0.15, d - 0.76);
        addBox(grp, matSteelDark, x, 0.00, y + 0.76, w - 0.07, 0.10, d - 0.76, false);
        // Full-wall veined marble slab (60 cm deep x 2.09 m long) + 12 cm marble backsplash (frontão)!
        addBox(grp, matMarble, x, h - 0.05, y + 0.75, w, 0.05, d - 0.75);
        addBox(grp, matMarble, x, h, y, 0.025, 0.12, d, false);
        // 72 cm Stainless Gourmet Sink (Cuba Gourmet 72x44 cm at Y=1.26..1.98) + matte black gooseneck gourmet faucet!
        addBox(grp, matInox, x + 0.09, h - 0.045, y + 1.06, 0.44, 0.052, 0.72, false);
        addBox(grp, matSteelDark, x + 0.13, h - 0.038, y + 1.10, 0.36, 0.048, 0.64, false); // deep basin shadow
        addBox(grp, matWoodOak, x + 0.11, h + 0.006, y + 1.08, 0.40, 0.014, 0.20, false); // cutting board accessory!
        // Tall matte-black gooseneck gourmet faucet
        addBox(grp, matSteelDark, x + 0.04, h, y + 1.40, 0.035, 0.36, 0.035, false);
        addBox(grp, matSteelDark, x + 0.04, h + 0.34, y + 1.40, 0.18, 0.03, 0.035, false);
        addBox(grp, matSteelDark, x + 0.20, h + 0.27, y + 1.40, 0.03, 0.09, 0.035, false);
        // Existing Stove (74x47 cm) tucked flush at the NORTH end (y..y+0.74)!
        addBox(grp, matWoodWhite, x + 0.02, 0.00, y + 0.01, 0.52, h - 0.02, 0.74);
        addBox(grp, matSteelDark, x + 0.525, 0.16, y + 0.09, 0.02, 0.46, 0.58, false); // oven glass facing East
        addBox(grp, matInox, x + 0.02, h - 0.02, y + 0.01, 0.52, 0.018, 0.74, false);
        // 5 stove burners
        [[0.16,0.16],[0.38,0.16],[0.16,0.58],[0.38,0.58],[0.27,0.37]].forEach(([bx, bz]) => {
          const br = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 12), matSteelDark);
          br.position.set(x + bx, h + 0.005, y + bz); grp.add(br);
        });
        // WALL-MOUNTED DEPURADOR SUGGAR SLIM (80 cm wide x 48 cm deep at h=1.58m on solid West wall above stove!)
        addBox(grp, matSteelDark, x, 1.58, y, 0.48, 0.10, 0.80);
        addBox(grp, matInox, x + 0.46, 1.59, y + 0.02, 0.025, 0.08, 0.76, false); // Suggar front control strip
        addBox(grp, new THREE.MeshBasicMaterial({ color: 0xfff7ed }), x + 0.12, 1.572, y + 0.12, 0.08, 0.01, 0.56, false); // LED light bar!
      } else if (style === 'fridge_w') {
        // Fridge on East wall facing West
        addBox(grp, matAlum, x, 0, y, w, h, d);
        addBox(grp, matSteelDark, x - 0.006, h * 0.66, y + 0.04, 0.01, 0.018, d - 0.08, false);
      } else if (style === 'counter_upper') {
        // Existing Bancada 85x60 + Marble/Stone top + Overhead Cabinet w/ warm LED!
        addBox(grp, matWoodWhite, x, 0, y, w, h - 0.04, d);
        addBox(grp, matMarble, x - 0.01, h - 0.04, y - 0.01, w + 0.02, 0.04, d + 0.02);
        addBox(grp, matWoodWhite, x + 0.22, 1.52, y, w - 0.22, 0.72, d); // overhead cabinet
        addBox(grp, new THREE.MeshBasicMaterial({ color: 0xffedd5 }), x + 0.25, 1.512, y + 0.05, 0.04, 0.01, d - 0.10, false);
      } else if (style === 'rack_ripado') {
        // Slatted wood TV wall panel (Painel Ripado Freijó) + Floating Slim Rack + TV 55"!
        addBox(grp, matMain, x, 0.18, y, w, h - 0.18, d);
        for (let sx = x + 0.04; sx < x + w - 0.04; sx += 0.075) {
          addBox(grp, matWoodOak, sx, 0.55, y + d - 0.03, 0.035, 1.75, 0.025, false);
        }
        const tvW = Math.min(1.26, w * 0.65);
        addBox(grp, matSteelDark, x + (w - tvW) / 2, 0.92, y + d - 0.07, tvW, 0.72, 0.035);
      } else if (style === 'buffet_mirror') {
        // Existing white low Sala cabinet + Large designer wall mirror above it on the gray West wall!
        addBox(grp, matWoodWhite, x, 0, y, w, h, d);
        addBox(grp, matMirror, x - 0.01, 0.95, y - 0.20, 0.018, 1.20, d + 0.40, false);
      } else if (style === 'buffet_mirror_n') {
        // Existing white low Sala cabinet on North wall (between P2 & V1) + designer mirror above!
        addBox(grp, matWoodWhite, x, 0, y, w, h, d);
        addBox(grp, matMirror, x + 0.08, 0.95, y - 0.01, w - 0.16, 1.10, 0.018, false);
      } else if (style === 'dining_6_bench') {
        // 6-SEAT DINING SET ("Canto Alemão") — Upholstered bench flush on West wall (3 seats) + Oak table + 3 tucked chairs (3 seats)!
        const matBench = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 });
        const matChair = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.72 });
        // Upholstered bench base, seat cushion & tall backrest flush against West wall
        addBox(grp, matWoodOak, x, 0.00, y, 0.40, 0.42, d);
        addBox(grp, matBench, x + 0.04, 0.42, y, 0.38, 0.06, d);
        addBox(grp, matBench, x, 0.42, y, 0.09, 0.56, d);
        // Oak dining table (0.80 x 1.60 m) centered next to bench
        const tx = x + 0.34, tw = Math.min(0.80, w - 0.34);
        addBox(grp, matMain, tx, h - 0.045, y + 0.02, tw, 0.045, d - 0.04);
        [[0.06, 0.08], [tw - 0.10, 0.08], [0.06, d - 0.16], [tw - 0.10, d - 0.16]].forEach(([lx, lz]) => {
          addBox(grp, matSteelDark, tx + lx, 0, y + lz, 0.045, h - 0.045, 0.045);
        });
        // 3 tucked dining chairs on the East side (facing West toward the bench!)
        [0.14, 0.62, 1.10].forEach(cz => {
          addBox(grp, matChair, tx + tw - 0.14, 0.43, y + cz, 0.38, 0.05, 0.38);
          addBox(grp, matChair, tx + tw + 0.19, 0.43, y + cz, 0.05, 0.44, 0.38);
          addBox(grp, matSteelDark, tx + tw - 0.12, 0, y + cz + 0.02, 0.03, 0.43, 0.03);
          addBox(grp, matSteelDark, tx + tw + 0.18, 0, y + cz + 0.02, 0.03, 0.43, 0.03);
          addBox(grp, matSteelDark, tx + tw - 0.12, 0, y + cz + 0.33, 0.03, 0.43, 0.03);
          addBox(grp, matSteelDark, tx + tw + 0.18, 0, y + cz + 0.33, 0.03, 0.43, 0.03);
        });
      } else if (style === 'plant') {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 16), matWoodOak);
        pot.position.set(x + w / 2, 0.17, y + d / 2); grp.add(pot);
        const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), matFoliage);
        leaves.position.set(x + w / 2, 0.82, y + d / 2); leaves.scale.set(1, 1.45, 1); grp.add(leaves);
      } else if (style === 'tv_articulated') {
        // Wall-mounted 43" Smart TV on articulated arm in the solid SE corner beside window J5 (angled toward bed!)
        const mountY = 1.48;
        // Solid wall plate + articulated swing arm
        addBox(grp, matSteelDark, x + w - 0.04, mountY - 0.08, y + d / 2 - 0.08, 0.04, 0.16, 0.16, false);
        addBox(grp, matSteelDark, x + w - 0.20, mountY - 0.025, y + d / 2 - 0.025, 0.18, 0.05, 0.05, false);
        // Angled 43" flat-screen bezel & subtle screen sheen facing the Queen bed pillows!
        const tvPivot = new THREE.Group();
        tvPivot.position.set(x + w - 0.22, mountY, y + d / 2);
        tvPivot.rotation.y = -0.34;
        const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.035, h, d), matSteelDark);
        bezel.castShadow = true; tvPivot.add(bezel);
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(d - 0.05, h - 0.05),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.45 })
        );
        screen.rotation.y = -Math.PI / 2; screen.position.x = -0.019; tvPivot.add(screen);
        grp.add(tvPivot);
      } else if (style === 'rack_tv') {
        addBox(grp, matMain, x, 0.05, y, w, h - 0.05, d);
        // Flat screen TV 55" mounted above rack
        const tvW = Math.min(1.24, w * 0.72), tvH = 0.72;
        if (w >= d) addBox(grp, matSteelDark, x + (w - tvW) / 2, h + 0.16, y + d - 0.06, tvW, tvH, 0.04);
        else addBox(grp, matSteelDark, x + w - 0.06, h + 0.16, y + (d - tvW) / 2, 0.04, tvH, tvW);
      } else if (style === 'dining_table') {
        addBox(grp, matMain, x, h - 0.04, y, w, 0.04, d);
        [[0.05,0.05],[w-0.09,0.05],[0.05,d-0.09],[w-0.09,d-0.09]].forEach(([lx,lz]) => addBox(grp, matSteelDark, x+lx, 0, y+lz, 0.04, h-0.04, 0.04));
        // 4 chairs tucked neatly
        const cm = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
        addBox(grp, cm, x + w * 0.16, 0, y - 0.18, 0.38, 0.45, 0.38);
        addBox(grp, cm, x + w * 0.56, 0, y - 0.18, 0.38, 0.45, 0.38);
        addBox(grp, cm, x + w * 0.16, 0, y + d - 0.20, 0.38, 0.45, 0.38);
        addBox(grp, cm, x + w * 0.56, 0, y + d - 0.20, 0.38, 0.45, 0.38);
      } else if (style === 'bed_e') {
        // Queen / Casal bed with headboard, mattress, duvet & 2 pillows!
        addBox(grp, new THREE.MeshStandardMaterial({ color: 0x7a5236, roughness: 0.7 }), x, 0, y, 0.08, 1.05, d); // headboard West
        addBox(grp, new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 }), x + 0.08, 0.18, y + 0.02, w - 0.10, 0.34, d - 0.04); // mattress
        addBox(grp, new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), x + w * 0.38, 0.22, y + 0.01, w * 0.62, 0.32, d - 0.02); // duvet
        addBox(grp, matWoodWhite, x + 0.14, 0.52, y + 0.14, 0.36, 0.12, d * 0.38); // pillow 1
        addBox(grp, matWoodWhite, x + 0.14, 0.52, y + d * 0.52, 0.36, 0.12, d * 0.38); // pillow 2
      } else if (style === 'wardrobe' || style === 'wardrobe_h') {
        addBox(grp, matWoodWhite, x, 0, y, w, h, d);
        if (w < d) addBox(grp, matMirror, x + w + 0.004, 0.72, y + d * 0.34, 0.01, 1.05, d * 0.30, false);
        else addBox(grp, matMirror, x + w * 0.34, 0.72, y + d + 0.004, w * 0.30, 1.05, 0.01, false);
      } else if (style === 'washer') {
        addBox(grp, matMain, x, 0, y, w, h, d);
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 22), matSteelDark);
        drum.rotation.z = Math.PI / 2; drum.position.set(x + w + 0.01, 0.40, y + d / 2); grp.add(drum);
      } else if (style === 'tanque') {
        addBox(grp, matCeramicWhite, x, 0.62, y, w, 0.26, d);
      } else if (style === 'sink' || style === 'counter') {
        addBox(grp, matWoodWhite, x, 0, y, w, h - 0.04, d);
        addBox(grp, matBlackStone, x - 0.01, h - 0.04, y - 0.01, w + 0.02, 0.04, d + 0.02);
      } else if (style === 'stove') {
        addBox(grp, matWoodWhite, x, 0, y, w, h, d);
        addBox(grp, matSteelDark, x - 0.01, 0.16, y + 0.08, 0.02, 0.45, d - 0.16, false);
      } else if (style === 'fridge') {
        addBox(grp, matAlum, x, 0, y, w, h, d);
        addBox(grp, matSteelDark, x + 0.03, h * 0.66, y + d + 0.004, w - 0.06, 0.015, 0.01, false);
      } else if (style === 'desk') {
        addBox(grp, matMain, x, h - 0.035, y, w, 0.035, d);
        addBox(grp, matSteelDark, x + 0.02, 0, y + 0.02, 0.04, h - 0.035, d - 0.04);
        addBox(grp, matSteelDark, x + w - 0.06, 0, y + 0.02, 0.04, h - 0.035, d - 0.04);
      } else if (style === 'office_double') {
        // Dual Home Office workstation with 2 monitors & 2 ergonomic chairs!
        addBox(grp, matMain, x, h - 0.04, y, w, 0.04, d);
        addBox(grp, matSteelDark, x + 0.03, 0, y + 0.03, 0.04, h - 0.04, d - 0.06);
        addBox(grp, matSteelDark, x + w / 2 - 0.02, 0, y + 0.03, 0.04, h - 0.04, d - 0.06);
        addBox(grp, matSteelDark, x + w - 0.07, 0, y + 0.03, 0.04, h - 0.04, d - 0.06);
        // 2 widescreen monitors
        addBox(grp, matSteelDark, x + w * 0.14, h + 0.06, y + 0.10, 0.56, 0.34, 0.03);
        addBox(grp, matSteelDark, x + w * 0.60, h + 0.06, y + 0.10, 0.56, 0.34, 0.03);
        // 2 ergonomic chairs in front + overhead organizer niches on wall!
        const chm = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
        addBox(grp, chm, x + w * 0.17, 0.42, y + d + 0.04, 0.46, 0.06, 0.44);
        addBox(grp, chm, x + w * 0.17, 0.48, y + d + 0.42, 0.46, 0.52, 0.06);
        addBox(grp, chm, x + w * 0.63, 0.42, y + d + 0.04, 0.46, 0.06, 0.44);
        addBox(grp, chm, x + w * 0.63, 0.48, y + d + 0.42, 0.46, 0.52, 0.06);
        addBox(grp, matWoodWhite, x + 0.10, 1.62, y, w - 0.20, 0.36, 0.26); // wall shelves above desk!
      } else if (style === 'bookshelf') {
        addBox(grp, matMain, x, 0, y, w, h, d);
        for (let sh = 0.35; sh < h - 0.2; sh += 0.38) {
          addBox(grp, matSteelDark, x - 0.01, sh, y + 0.04, 0.02, 0.025, d - 0.08, false);
        }
      } else if (style === 'rug') {
        addBox(grp, matMain, x, 0.004, y, w, 0.014, d, false);
      } else {
        addBox(grp, matMain, x, 0, y, w, h, d);
      }

      // Selection glowing outline
      if (item.id === state.selectedId) {
        const issues = checkItemPlacement(item);
        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.04, Math.max(0.08, h + 0.04), d + 0.04)),
          new THREE.LineBasicMaterial({ color: issues.length ? 0xf43f5e : 0x38bdf8 })
        );
        wire.position.set(x + w / 2, Math.max(0.04, h / 2), y + d / 2);
        grp.add(wire);
      }

      grp.traverse(obj => { obj.userData.itemId = item.id; });
      return grp;
    }

    rebuildDynamicFurniture3D = function () {
      if (!gDynamicFurn) return;
      while (gDynamicFurn.children.length) gDynamicFurn.remove(gDynamicFurn.children[0]);
      state.items.forEach(item => gDynamicFurn.add(buildFurnitureMesh(item)));
    };
    rebuildDynamicFurniture3D();

    // Raycaster click to select any furniture directly in 3D!
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downPt = null;
    canvas.addEventListener('pointerdown', e => { downPt = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', e => {
      if (!downPt || Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 5) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(gDynamicFurn.children, true);
      if (hits.length > 0 && hits[0].object.userData.itemId) {
        selectItem(hits[0].object.userData.itemId);
      }
    });

    // Camera Presets
    const CAMERAS = [
      { name: 'Maquete Geral (Isométrica)', tag: 'Geral', pos: [14.2, 13.8, 10.8], target: [0.1, -0.3, 0.2], desc: 'Vista panorâmica 3D da Casita elevada sobre a Garagem, com escada de acesso até a Nova Lavanderia, corredor 60 cm com grade, Nova Cozinha e Escritório.' },
      { name: 'Planta 3D (Topo)', tag: 'Topo', pos: [0, 18.8, 0.3], target: [0, 0, 0], desc: 'Vista superior em 3D para conferir circulação, porta P1 no encontro com a janela e distribuição dos ambientes.' },
      { name: 'Garagem (Térreo) + Escada', tag: 'Garagem', pos: [10.5, -0.2, -5.5], target: [0.5, -1.2, -1.5], desc: 'Pavimento térreo com garagem sob toda a casa, portão frontal, pilares estruturais e escada lateral subindo até a Nova Lavanderia.' },
      { name: 'Sala — Mesa 6L + Sofá + TV', tag: 'Sala', pos: [4.70 - CX, 2.35, 3.15 - CZ], target: [1.55 - CX, 0.80, 4.75 - CZ], desc: 'Mesa de jantar para 6 pessoas com Canto Alemão encostado na parede cinza oeste (sem bloquear banheiro nem corredor!), Sofá 3L compacto, TV 55" na canaleta sul e sapateira no hall.' },
      { name: 'Nova Lavanderia + Grade 60cm + Escada', tag: 'Lavanderia', pos: [8.40 - CX, 3.85, 9.20 - CZ], target: [4.65 - CX, -0.30, 7.60 - CZ], desc: 'Lavanderia (>1 m) com Electrolux e Tanque, corredor lateral de 60 cm com grade metálica e escada descendo até a garagem.' },
      { name: 'Nova Cozinha (Pia Mármore + Suggar)', tag: 'Cozinha', pos: [4.45 - CX, 1.55, 1.95 - CZ], target: [2.25 - CX, 1.10, 1.05 - CZ], desc: 'Pia de mármore em toda a parede divisa c/ banheiro (2,09×0,60 m), Cuba Gourmet 72 cm, Fogão na ponta norte + Suggar de parede (1,58 m), Geladeira e Bancada na parede leste.' },
      { name: 'Banheiro (Box + Pia + Vaso)', tag: 'Banheiro', pos: [0.65 - CX, 1.45, 2.1 - CZ], target: [1.05 - CX, 1.15, 0.55 - CZ], desc: 'Azulejo 25×25 com faixa decorativa a 1,55 m, viga inclinada NO, box vidro verde e cuba.' },
      { name: 'Quarto (Cama + Guarda-roupa + TV)', tag: 'Quarto', pos: [1.80 - CX, 1.95, 10.60 - CZ], target: [2.85 - CX, 1.05, 8.35 - CZ], desc: 'Guarda-roupa + cômoda existente na parede norte, Cama Queen com 93 cm livres aos pés e TV 43" com suporte articulado ao lado da janela J5 (sem tampar luz ou ventilação!).' },
      { name: 'Escritório (ant. Cozinha)', tag: 'Escritório', pos: [1.35 - CX, 1.95, 13.40 - CZ], target: [2.55 - CX, 0.85, 11.50 - CZ], desc: 'Antiga cozinha transformada em Escritório do casal: bancada dupla de 2,40 m com 2 cadeiras, estante de livros e armário de apoio.' }
    ];

    let animCam = null;
    let currentCamIdx = 0;
    controls.addEventListener('start', () => { animCam = null; });

    function goCam(idx, btn) {
      currentCamIdx = (idx + CAMERAS.length) % CAMERAS.length;
      const c = CAMERAS[currentCamIdx];
      document.querySelectorAll('.cam-btn').forEach((b, i) => b.classList.toggle('active', i === currentCamIdx));
      if (btn) btn.classList.add('active');
      document.getElementById('cam-info').innerHTML = '<h3>' + c.name + '</h3><p>' + c.desc + '</p>';
      const lbl = document.getElementById('nav-room-name');
      if (lbl) lbl.textContent = c.tag;
      animCam = { t: 0, fp: camera.position.clone(), tp: new THREE.Vector3(...c.pos), ft: controls.target.clone(), tt: new THREE.Vector3(...c.target) };
    }

    // Room-by-room walkthrough navigation (buttons + WASD / arrow keys!)
    window.stepRoom = function (delta) {
      goCam(currentCamIdx + delta);
    };
    window.walkMove = function (dir, step = 0.9) {
      animCam = null;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      const delta = new THREE.Vector3();
      if (dir === 'fwd') delta.addScaledVector(forward, step);
      if (dir === 'back') delta.addScaledVector(forward, -step);
      if (dir === 'right') delta.addScaledVector(right, step);
      if (dir === 'left') delta.addScaledVector(right, -step);
      if (dir === 'up') delta.y += step * 0.65;
      if (dir === 'down') delta.y -= step * 0.65;
      camera.position.add(delta);
      controls.target.add(delta);
      controls.update();
    };
    window.walkZoom = function (factor) {
      animCam = null;
      const offset = camera.position.clone().sub(controls.target);
      offset.multiplyScalar(factor);
      if (offset.length() < 0.28) offset.setLength(0.28);
      if (offset.length() > 38) offset.setLength(38);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    };

    // Keyboard walkthrough (W/A/S/D, Arrow keys, Q/E elevation)
    const keysDown = new Set();
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      const k = e.key.toLowerCase();
      if (['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) {
        keysDown.add(k);
        if (k.startsWith('arrow')) e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => keysDown.delete(e.key.toLowerCase()));
    const camBox = document.getElementById('cam-buttons');
    CAMERAS.forEach((c, idx) => {
      const b = document.createElement('button');
      b.className = 'cam-btn' + (idx === 0 ? ' active' : '');
      b.innerHTML = '<span>' + c.name + '</span><span class="cam-tag">' + c.tag + '</span>';
      b.onclick = () => goCam(idx, b);
      camBox.appendChild(b);
    });

    camera.position.set(...CAMERAS[0].pos);
    controls.target.set(...CAMERAS[0].target);
    controls.update();

    window.setCutMode = function (mode, btn) {
      document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gWalls.scale.y = mode === 'full' ? 1.0 : (mode === 'half' ? 1.35 / H : 0.30 / H);
      gRoof.visible = (mode === 'full') && document.getElementById('chk-roof').checked;
    };
    window.toggleLayer = function (name, val) {
      if (name === 'roof') gRoof.visible = val;
      if (name === 'garage') gGarage.visible = val;
      if (name === 'furn') gDynamicFurn.visible = val;
      if (name === 'elec') gElec.visible = val;
      if (name === 'labels') gLabels.visible = val;
    };
    window.toggleWarmLight = function (val) {
      warmLights.visible = val;
      hemi.intensity = val ? 0.38 : 0.90;
      sun.intensity = val ? 0.30 : 0.95;
    };

    function onResize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (w > 0 && h > 0) { camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false); }
    }
    window._onResize3D = onResize;
    window.addEventListener('resize', onResize);
    onResize();

    (function animate() {
      requestAnimationFrame(animate);
      if (keysDown.size > 0) {
        const sp = 0.085;
        if (keysDown.has('w') || keysDown.has('arrowup')) window.walkMove('fwd', sp);
        if (keysDown.has('s') || keysDown.has('arrowdown')) window.walkMove('back', sp);
        if (keysDown.has('a') || keysDown.has('arrowleft')) window.walkMove('left', sp);
        if (keysDown.has('d') || keysDown.has('arrowright')) window.walkMove('right', sp);
        if (keysDown.has('e')) window.walkMove('up', sp);
        if (keysDown.has('q')) window.walkMove('down', sp);
      }
      if (animCam) {
        animCam.t = Math.min(1, animCam.t + 0.06);
        const e = 1 - Math.pow(1 - animCam.t, 3);
        camera.position.lerpVectors(animCam.fp, animCam.tp, e);
        controls.target.lerpVectors(animCam.ft, animCam.tt, e);
        if (animCam.t >= 1) animCam = null;
      }
      controls.update();
      renderer.render(scene, camera);
    })();
  }

  function syncAll() {
    saveLocal();
    renderSidebarUI();
    rebuildDynamicFurniture3D();
    render2DEditor();
  }

  init3D();
  renderSidebarUI();
  render2DEditor();
})();
