(function (global) {
  'use strict';

  const WORLD_W = 1600;
  const WORLD_H = 1100;

  // Susun atur organik + skala bangunan megah (~13% lebih besar) & nisbah aspek sebenar 6 sprite PNG
  const BUILDINGS = [
    { id: 'hall', x: 138, y: 98, w: 254, h: 201, roofColor: '#b45309', roofHi: '#facc15', wallColor: '#fefce8', label: 'Dewan Trofi', icon: '🏆' },
    { id: 'art', x: 510, y: 328, w: 232, h: 197, roofColor: '#92400e', roofHi: '#d97706', wallColor: '#fef3c7', label: 'Pondok Seni', icon: '🎨' },
    { id: 'surau', x: 1135, y: 68, w: 238, h: 230, roofColor: '#0f766e', roofHi: '#14b8a6', wallColor: '#ecfeff', label: 'Surau Kampung', icon: '🕌' },
    { id: 'home', x: 92, y: 690, w: 236, h: 223, roofColor: '#b45309', roofHi: '#d97706', wallColor: '#fef3c7', label: 'Rumah Sendiri', icon: '🏠' },
    { id: 'school', x: 1185, y: 556, w: 278, h: 174, roofColor: '#1d4ed8', roofHi: '#3b82f6', wallColor: '#eff6ff', label: 'Sekolah Ilmu', icon: '🏫' },
    { id: 'gelanggang', x: 940, y: 554, w: 220, h: 159, roofColor: '#c2410c', roofHi: '#fb923c', wallColor: '#fff7ed', label: 'Gelanggang Warisan', icon: '🎲' }
  ];

  const KEBUN_RECT = { x: 426, y: 735, w: 228, h: 157 };
  const PADANG_RECT = { x: 720, y: 754, w: 390, h: 192 };

  // Zon Interaksi NPC / Lokasi di hadapan tangga setiap bangunan
  const HOTSPOTS = [
    { id: 'hall', type: 'location', x: 262, y: 326, r: 66, label: 'Dewan Trofi CilikQuest', btnText: '🏆 Masuk Dewan', icon: '🏆', npc: { name: 'Penjaga', color: '#eab308', head: 'topi' } },
    { id: 'art', type: 'location', x: 632, y: 552, r: 62, label: 'Pondok Seni • Lakaran Jawi', btnText: '✍️ Lukis & Trace', icon: '✍️' },
    { id: 'surau', type: 'location', x: 1246, y: 326, r: 66, label: 'Surau • Ustazah Aminah', btnText: '🕌 Jumpa Ustazah', icon: '🕌', npc: { name: 'Ustazah', color: '#14b8a6', head: 'tudung' } },
    { id: 'home', type: 'location', x: 210, y: 938, r: 64, label: 'Katil Rumah (Tidur & Simpan)', btnText: '🛏️ Tidur / Rehat', icon: '🛏️' },
    { id: 'garden', type: 'location', x: 540, y: 876, r: 74, label: 'Kebun Mini • Siram Pokok', btnText: '🌱 Siram Kebun', icon: '🌱' },
    { id: 'field', type: 'location', x: 915, y: 848, r: 74, label: 'Padang Cergas • Jurulatih', btnText: '🏃 Misi 60 Saat', icon: '🏃', npc: { name: 'Jurulatih', color: '#e11d48', head: 'topi' } },
    { id: 'school', type: 'location', x: 1318, y: 760, r: 66, label: 'Sekolah Ilmu • Cikgu Amir', btnText: '📚 Masuk Kelas', icon: '📚', npc: { name: 'Cikgu', color: '#2563eb', head: 'kopiah' } },
    { id: 'gelanggang', type: 'location', x: 1045, y: 734, r: 62, label: 'Gelanggang Warisan • Pak Long', btnText: '🎲 Main Tradisional', icon: '🎲', npc: { name: 'Pak Long', color: '#ea580c', head: 'songkok' } }
  ];

  const SIGNPOSTS = [
    { x: 428, y: 292, text: 'Dewan 🏆' },
    { x: 486, y: 505, text: 'Seni 🎨' },
    { x: 1098, y: 278, text: 'Surau 🕌' },
    { x: 348, y: 808, text: 'Rumah 🏠' },
    { x: 686, y: 868, text: 'Padang 🏃' },
    { x: 836, y: 622, text: 'Warisan 🎲' },
    { x: 1168, y: 772, text: 'Sekolah 🏫' }
  ];

  // Sungai berkelok (meandering river) + jambatan kayu lebih kemas & ramping
  const RIVER_HALF_W = 42;
  const BRIDGES = [
    { x: 362, w: 84 },
    { x: 982, w: 86 }
  ];

  const LAMP_POSTS = [
    { x: 318, y: 342 },
    { x: 760, y: 378 },
    { x: 1052, y: 368 },
    { x: 378, y: 690 },
    { x: 686, y: 952 },
    { x: 1472, y: 758 }
  ];

  const TREE_SPOTS = [
    [66, 94, 'palm'], [112, 118, 'bush'], [442, 115, 'rambutan'], [825, 108, 'palm'],
    [1062, 128, 'rambutan'], [1418, 118, 'rambutan'], [1478, 185, 'palm'], [1528, 132, 'bush'],
    [72, 385, 'rambutan'], [185, 422, 'palm'], [728, 476, 'palm'], [1530, 358, 'palm'],
    [66, 705, 'palm'], [102, 646, 'bush'], [365, 995, 'palm'], [465, 1020, 'rambutan'],
    [1162, 1018, 'palm'], [1265, 1005, 'rambutan'], [1522, 655, 'bush'], [1515, 995, 'rambutan']
  ];

  const PELITA_SPOTS = [
    { x: 168, y: 918 },
    { x: 272, y: 918 },
    { x: 1192, y: 306 },
    { x: 1308, y: 306 },
    { x: 352, y: 635 },
    { x: 454, y: 635 },
    { x: 972, y: 455 },
    { x: 1076, y: 455 }
  ];

  // Enjin pemuat aset sprite PNG (assets/sprites/) — hanya laluan aset yang wujud di cakera
  const SPRITE_PATHS = {
    player_boy_sheet: 'assets/sprites/player_boy_sheet.png',
    player_girl_sheet: 'assets/sprites/player_girl_sheet.png',
    pets_sheet: 'assets/sprites/pets_sheet.png',
    npc_ustazah: 'assets/sprites/npc_ustazah.png',
    npc_cikgu: 'assets/sprites/npc_cikgu.png',
    npc_jurulatih: 'assets/sprites/npc_jurulatih.png',
    npc_tok_ketua: 'assets/sprites/npc_tok_ketua.png',
    npc_pak_long: 'assets/sprites/npc_pak_long.png',
    npc_penjaga: 'assets/sprites/npc_penjaga.png',
    home: 'assets/sprites/rumah.png',
    surau: 'assets/sprites/surau.png',
    school: 'assets/sprites/sekolah.png',
    art: 'assets/sprites/pondok_seni.png',
    hall: 'assets/sprites/dewan_trofi.png',
    gelanggang: 'assets/sprites/gelanggang.png',
    pokok: 'assets/sprites/pokok.png',
    pokok_kelapa: 'assets/sprites/pokok_kelapa.png',
    pokok_rambutan: 'assets/sprites/pokok_rambutan.png',
    ayam_sheet: 'assets/sprites/ayam_sheet.png',
    burung_sheet: 'assets/sprites/burung_sheet.png',
    lampu_kampung: 'assets/sprites/lampu_kampung.png',
    bunga_hiasan: 'assets/sprites/bunga_hiasan.png',
    kebun_plot: 'assets/sprites/kebun_plot.png',
    bg_grass_tile: 'assets/sprites/bg_grass_tile.png',
    padang_bola: 'assets/sprites/padang_bola.png',
    jambatan: 'assets/sprites/jambatan.png',
    litter_sheet: 'assets/sprites/litter_sheet.png',
    nature_sheet: 'assets/sprites/nature_sheet.png',
    congkak_pov: 'assets/sprites/congkak_pov.png',
    guli_marbles: 'assets/sprites/guli_marbles.png',
    gelanggang_guli_pov: 'assets/sprites/gelanggang_guli_pov.png'
  };
  const NATURE_SPRITE_INDEX = {
    crit_butterfly: [0, 0],
    crit_bee: [1, 0],
    crit_frog: [2, 0],
    crit_fish: [3, 0],
    crit_squirrel: [4, 0],
    crit_hornbill: [0, 1],
    crit_turtle: [1, 1],
    crit_hibiscus: [2, 1],
    crit_banana: [3, 1],
    crit_firefly: [4, 1]
  };
  function getLitterSpriteCol(item) {
    const raw = String((item && (item.key || item.id)) || '').toLowerCase();
    if (raw.includes('box')) return 3;
    if (raw.includes('paper') || raw.includes('book')) return 0;
    if (raw.includes('can') || raw.includes('plastic')) return 1;
    if (raw.includes('jar') || raw.includes('glass')) return 2;
    const bin = String((item && item.bin) || '').toLowerCase();
    if (bin === 'coklat') return 2;
    if (bin === 'jingga') return 1;
    return 0;
  }
  const SPRITE_CACHE = {};
  let cachedGrassPattern = null;
  let cachedGrassTileRef = null;

  function getReadySprite(key) {
    const src = SPRITE_PATHS[key];
    if (!src) return null;
    let img = SPRITE_CACHE[key];
    if (!img && typeof Image !== 'undefined') {
      img = new Image();
      img._ready = false;
      img._failed = false;
      img.onload = () => { img._ready = true; };
      img.onerror = () => { img._failed = true; };
      img.src = src;
      SPRITE_CACHE[key] = img;
    }
    if (img && !img._failed && img.complete && img.naturalWidth > 0) {
      return img;
    }
    return null;
  }

  function riverCenterY(x) {
    return 535 + Math.sin(x * 0.0042 - 0.6) * 115 + Math.cos(x * 0.0095) * 28;
  }

  function riverTopAt(x) {
    return riverCenterY(x) - RIVER_HALF_W + Math.sin(x * 0.018) * 5;
  }

  function riverBotAt(x) {
    return riverCenterY(x) + RIVER_HALF_W + Math.cos(x * 0.016) * 5;
  }

  function createEngine(canvas, callbacks) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const cb = callbacks || {};

    const keys = { up: false, down: false, left: false, right: false };
    const dpad = { up: false, down: false, left: false, right: false };

    const player = {
      x: 210,
      y: 962,
      r: 16,
      speed: 225,
      facing: 1,
      dir: 'down',
      walkPhase: 0,
      moving: false
    };

    const pet = { x: 176, y: 966, phase: 0, facing: 1, moving: false };
    const camera = { x: 0, y: 0 };

    // Keadaan 6 NPC berdiri tetap di pos asal masing-masing
    const npcStates = {};
    HOTSPOTS.forEach((h, idx) => {
      if (!h.npc) return;
      npcStates[h.id] = {
        baseX: h.x,
        baseY: h.y - 8,
        x: h.x,
        y: h.y - 8,
        phase: idx * 1.4,
        facing: 1,
        moving: false
      };
    });

    // Tok Ketua berdiri tetap di persimpangan kampung utara-tengah
    const tokKetua = {
      id: 'tok_ketua',
      x: 845,
      y: 330,
      facing: 1,
      moving: false,
      walkPhase: 0
    };

    // Ayam & anak ayam hidup di halaman rumah sendiri (barat daya)
    const chickens = [
      { kind: 'hen', cx: 155, cy: 965, rX: 44, rY: 16, speed: 0.9, phase: 0.2 },
      { kind: 'chick', cx: 295, cy: 960, rX: 36, rY: 14, speed: 1.2, phase: 1.4 },
      { kind: 'chick', cx: 345, cy: 928, rX: 30, rY: 14, speed: 1.05, phase: 3.1 }
    ];

    // Burung-burung terbang melintasi langit Kampung Ilmu secara santai
    const flyingBirds = [
      { x: 160, y: 175, vx: 52, amp: 16, phase: 0.3, scale: 1 },
      { x: 195, y: 195, vx: 52, amp: 16, phase: 0.8, scale: 0.85 },
      { x: 640, y: 260, vx: -46, amp: 14, phase: 1.9, scale: 1 },
      { x: 1080, y: 150, vx: 58, amp: 18, phase: 2.7, scale: 0.9 },
      { x: 1320, y: 460, vx: -48, amp: 15, phase: 3.8, scale: 1 },
      { x: 420, y: 690, vx: 44, amp: 12, phase: 4.5, scale: 0.9 }
    ];

    const stars = Array.from({ length: 44 }, (_, i) => ({
      x: ((i * 193) % 1560) + 20,
      y: ((i * 97) % 1040) + 20,
      twinkleOffset: i * 0.7,
      size: (i % 2) === 0 ? 4 : 2
    }));

    const fireflies = Array.from({ length: 26 }, (_, i) => ({
      baseX: ((i * 227) % 1480) + 60,
      baseY: ((i * 139) % 980) + 60,
      phase: i * 1.1
    }));

    const footTrails = [];
    let trailSpawnAcc = 0;
    let rainbowColorIdx = 0;
    const RAINBOW_TRAIL_COLORS = ['#fb7185', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#c084fc'];

    let stateProvider = () => ({
      avatar: { name: 'Juara Cilik', gender: 'boy', headwear: 'kopiah', shirtColor: '#2563eb', pet: 'cat' },
      purchasedDecorations: [],
      studiedNatureToday: [],
      recycledLitter: [],
      dailyCritters: [],
      dailyLitter: [],
      gardenWaterCount: 0,
      dayPhase: 'pagi',
      tokKetuaClaimed: false
    });

    let nearestInteractable = null;
    let modalOpen = false;
    let running = false;
    let lastTs = 0;

    function setStateProvider(fn) { stateProvider = fn; }
    function setModalOpen(flag) {
      modalOpen = Boolean(flag);
      if (modalOpen) {
        keys.up = keys.down = keys.left = keys.right = false;
        dpad.up = dpad.down = dpad.left = dpad.right = false;
      }
    }
    function setDpad(dir, active) {
      if (Object.prototype.hasOwnProperty.call(dpad, dir)) dpad[dir] = Boolean(active);
    }
    function resetPlayerToHome() {
      player.x = 210; player.y = 962; player.dir = 'down'; player.facing = 1;
      pet.x = 176; pet.y = 966; pet.facing = 1;
    }

    function isBlocked(nx, ny, radius) {
      if (nx - radius < 28 || nx + radius > WORLD_W - 28) return true;
      if (ny - radius < 28 || ny + radius > WORLD_H - 28) return true;

      const rTop = riverTopAt(nx);
      const rBot = riverBotAt(nx);
      if (ny + radius > rTop + 4 && ny - radius < rBot - 4) {
        const onBridge = BRIDGES.some((b) => nx >= b.x + 10 && nx <= b.x + b.w - 10);
        if (!onBridge) return true;
      }

      for (let i = 0; i < BUILDINGS.length; i++) {
        const b = BUILDINGS[i];
        const footTop = b.y + Math.round(b.h * 0.44);
        if (
          nx + radius > b.x + 14 &&
          nx - radius < b.x + b.w - 14 &&
          ny + radius > footTop &&
          ny - radius < b.y + b.h - 6
        ) {
          return true;
        }
      }

      // Perlanggaran pangkal batang pokok
      for (let i = 0; i < TREE_SPOTS.length; i++) {
        const tx = TREE_SPOTS[i][0];
        const ty = TREE_SPOTS[i][1];
        if (
          nx + radius > tx - 11 &&
          nx - radius < tx + 11 &&
          ny + radius > ty + 20 &&
          ny - radius < ty + 38
        ) {
          return true;
        }
      }

      // Perlanggaran tiang papan tanda
      for (let i = 0; i < SIGNPOSTS.length; i++) {
        const sp = SIGNPOSTS[i];
        if (
          nx + radius > sp.x - 10 &&
          nx - radius < sp.x + 10 &&
          ny + radius > sp.y - 4 &&
          ny - radius < sp.y + 16
        ) {
          return true;
        }
      }

      // Perlanggaran tiang lampu
      for (let i = 0; i < LAMP_POSTS.length; i++) {
        const lp = LAMP_POSTS[i];
        if (
          nx + radius > lp.x - 9 &&
          nx - radius < lp.x + 9 &&
          ny + radius > lp.y - 8 &&
          ny - radius < lp.y + 6
        ) {
          return true;
        }
      }

      // Perlanggaran pagar kayu Kebun Mini (tinggalkan pintu masuk di tengah bawah terbuka)
      const kebunFences = [
        { x: KEBUN_RECT.x, y: KEBUN_RECT.y, w: KEBUN_RECT.w, h: 18 },
        { x: KEBUN_RECT.x, y: KEBUN_RECT.y, w: 18, h: KEBUN_RECT.h },
        { x: KEBUN_RECT.x + KEBUN_RECT.w - 18, y: KEBUN_RECT.y, w: 18, h: KEBUN_RECT.h },
        { x: KEBUN_RECT.x, y: KEBUN_RECT.y + KEBUN_RECT.h - 18, w: 82, h: 18 },
        { x: KEBUN_RECT.x + KEBUN_RECT.w - 82, y: KEBUN_RECT.y + KEBUN_RECT.h - 18, w: 82, h: 18 }
      ];
      for (let i = 0; i < kebunFences.length; i++) {
        const fb = kebunFences[i];
        if (
          nx + radius > fb.x &&
          nx - radius < fb.x + fb.w &&
          ny + radius > fb.y &&
          ny - radius < fb.y + fb.h
        ) {
          return true;
        }
      }

      // Perlanggaran tiang gol, pokok penjuru & bangku Padang Cergas
      const padangObstacles = [
        { x: PADANG_RECT.x, y: PADANG_RECT.y, w: 54, h: 66 },
        { x: PADANG_RECT.x + PADANG_RECT.w - 64, y: PADANG_RECT.y, w: 64, h: 62 },
        { x: PADANG_RECT.x + PADANG_RECT.w - 56, y: PADANG_RECT.y + PADANG_RECT.h - 72, w: 56, h: 72 },
        { x: PADANG_RECT.x + 162, y: PADANG_RECT.y + PADANG_RECT.h - 34, w: 66, h: 34 },
        { x: PADANG_RECT.x + 18, y: PADANG_RECT.y + 68, w: 22, h: 54 },
        { x: PADANG_RECT.x + PADANG_RECT.w - 44, y: PADANG_RECT.y + 68, w: 22, h: 54 }
      ];
      for (let i = 0; i < padangObstacles.length; i++) {
        const ob = padangObstacles[i];
        if (
          nx + radius > ob.x &&
          nx - radius < ob.x + ob.w &&
          ny + radius > ob.y &&
          ny - radius < ob.y + ob.h
        ) {
          return true;
        }
      }
      return false;
    }

    function getActiveCritters(st) {
      const list = (st && Array.isArray(st.dailyCritters) && st.dailyCritters.length)
        ? st.dailyCritters
        : ((global.CQData && global.CQData.NATURE_CRITTERS) || []);
      const studied = (st && st.studiedNatureToday) || [];
      return list.filter((c) => !studied.includes(c.id));
    }

    function getActiveLitter(st) {
      const list = (st && Array.isArray(st.dailyLitter) && st.dailyLitter.length)
        ? st.dailyLitter
        : ((global.CQData && global.CQData.LITTER_POOL) || []);
      const recycled = (st && st.recycledLitter) || [];
      return list.filter((l) => !recycled.includes(l.id));
    }

    function findNearestInteractable(st) {
      let best = null;
      let bestDist = Infinity;

      for (let i = 0; i < HOTSPOTS.length; i++) {
        const h = HOTSPOTS[i];
        const d = Math.hypot(player.x - h.x, player.y - h.y);
        if (d <= h.r && d < bestDist) {
          bestDist = d;
          best = h;
        }
      }

      // Tok Ketua yang berjalan di tengah kampung
      const dTok = Math.hypot(player.x - tokKetua.x, player.y - tokKetua.y);
      if (dTok <= 64 && dTok < bestDist) {
        bestDist = dTok;
        best = {
          id: 'tok_ketua',
          type: 'npc',
          x: tokKetua.x,
          y: tokKetua.y,
          label: 'Tok Ketua • Misi Khas Harian',
          btnText: '👴 Jumpa Tok Ketua'
        };
      }

      const activeCritters = getActiveCritters(st);
      for (let i = 0; i < activeCritters.length; i++) {
        const c = activeCritters[i];
        const d = Math.hypot(player.x - c.x, player.y - c.y);
        if (d <= 56 && d < bestDist) {
          bestDist = d;
          best = {
            id: c.id,
            type: 'critter',
            data: c,
            x: c.x,
            y: c.y,
            label: `${c.emoji} ${c.name}`,
            btnText: `${c.emoji} Kaji Alam`
          };
        }
      }

      const activeLitter = getActiveLitter(st);
      for (let i = 0; i < activeLitter.length; i++) {
        const l = activeLitter[i];
        const d = Math.hypot(player.x - l.x, player.y - l.y);
        if (d <= 56 && d < bestDist) {
          bestDist = d;
          best = {
            id: l.id,
            type: 'litter',
            data: l,
            x: l.x,
            y: l.y,
            label: `${l.emoji} ${l.name}`,
            btnText: '♻️ Kutip & Kitar Semula'
          };
        }
      }

      return best;
    }

    function triggerInteraction() {
      if (modalOpen) return;
      if (nearestInteractable && typeof cb.onInteract === 'function') {
        cb.onInteract(nearestInteractable);
      }
    }

    canvas.addEventListener('pointerdown', (ev) => {
      if (modalOpen) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const wx = ((ev.clientX - rect.left) / rect.width) * canvas.width + camera.x;
      const wy = ((ev.clientY - rect.top) / rect.height) * canvas.height + camera.y;
      const st = stateProvider();

      if (Math.hypot(wx - tokKetua.x, wy - tokKetua.y) <= 38) {
        if (typeof cb.onInteract === 'function') {
          cb.onInteract({ id: 'tok_ketua', type: 'npc', x: tokKetua.x, y: tokKetua.y });
        }
        return;
      }

      const activeCritters = getActiveCritters(st);
      for (let i = 0; i < activeCritters.length; i++) {
        const c = activeCritters[i];
        if (Math.hypot(wx - c.x, wy - c.y) <= 34) {
          if (typeof cb.onInteract === 'function') {
            cb.onInteract({ id: c.id, type: 'critter', data: c, x: c.x, y: c.y });
          }
          return;
        }
      }

      const activeLitter = getActiveLitter(st);
      for (let i = 0; i < activeLitter.length; i++) {
        const l = activeLitter[i];
        if (Math.hypot(wx - l.x, wy - l.y) <= 34) {
          if (typeof cb.onInteract === 'function') {
            cb.onInteract({ id: l.id, type: 'litter', data: l, x: l.x, y: l.y });
          }
          return;
        }
      }

      if (nearestInteractable && Math.hypot(wx - nearestInteractable.x, wy - nearestInteractable.y) <= 68) {
        triggerInteraction();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (modalOpen) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.code === 'ArrowUp' || e.code === 'KeyW') { keys.up = true; e.preventDefault(); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { keys.down = true; e.preventDefault(); }
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = true; e.preventDefault(); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = true; e.preventDefault(); }
      else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        triggerInteraction();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    });

    function resizeCanvas() {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : null;
      const rawW = (parent && parent.clientWidth) || (rect && rect.width) || window.innerWidth || 360;
      const rawH = (parent && parent.clientHeight) || (rect && rect.height) || window.innerHeight || 640;
      const targetW = Math.max(320, Math.min(WORLD_W, Math.round(rawW)));
      const targetH = Math.max(240, Math.min(WORLD_H, Math.round(rawH)));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        ctx.imageSmoothingEnabled = false;
      }
    }

    if ('ResizeObserver' in window && canvas.parentElement) {
      const ro = new ResizeObserver(() => resizeCanvas());
      ro.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));

    function update(dt) {
      const st = stateProvider();
      const equipped = (st && Array.isArray(st.equippedCosmetics)) ? st.equippedCosmetics : [];
      const hasBoots = equipped.includes('cos_boots');
      const hasRainbow = equipped.includes('cos_rainbow');
      const moveSpeed = hasBoots ? 285 : player.speed;

      let dx = 0;
      let dy = 0;
      if (!modalOpen) {
        if (keys.left || dpad.left) dx -= 1;
        if (keys.right || dpad.right) dx += 1;
        if (keys.up || dpad.up) dy -= 1;
        if (keys.down || dpad.down) dy += 1;
      }

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        const vx = (dx / len) * moveSpeed * dt;
        const vy = (dy / len) * moveSpeed * dt;
        if (dx !== 0) player.facing = dx > 0 ? 1 : -1;
        if (Math.abs(dx) >= Math.abs(dy)) {
          player.dir = dx > 0 ? 'right' : 'left';
        } else {
          player.dir = dy > 0 ? 'down' : 'up';
        }

        if (!isBlocked(player.x + vx, player.y, player.r)) player.x += vx;
        if (!isBlocked(player.x, player.y + vy, player.r)) player.y += vy;
        player.moving = true;
        player.walkPhase += dt * (hasBoots ? 12 : 9.5);

        if (hasRainbow || hasBoots) {
          trailSpawnAcc += dt;
          if (trailSpawnAcc >= 0.055) {
            trailSpawnAcc = 0;
            if (hasRainbow) {
              const col = RAINBOW_TRAIL_COLORS[rainbowColorIdx % RAINBOW_TRAIL_COLORS.length];
              rainbowColorIdx += 1;
              footTrails.push({
                x: player.x + (Math.random() - 0.5) * 10,
                y: player.y + 13 + (Math.random() - 0.5) * 4,
                r: 4.5,
                color: col,
                life: 0.7,
                maxLife: 0.7
              });
            }
            if (hasBoots) {
              footTrails.push({
                x: player.x - player.facing * 5 + (Math.random() - 0.5) * 8,
                y: player.y + 14 + (Math.random() - 0.5) * 4,
                r: 3.2,
                color: '#fef3c7',
                life: 0.45,
                maxLife: 0.45
              });
            }
            if (footTrails.length > 42) footTrails.splice(0, footTrails.length - 42);
          }
        }
      } else {
        player.moving = false;
      }

      for (let i = footTrails.length - 1; i >= 0; i--) {
        footTrails[i].life -= dt;
        if (footTrails[i].life <= 0) footTrails.splice(i, 1);
      }

      // Kesemua 6 NPC berdiri tetap di pos masing-masing & berpaling ke arah pemain bila berdekatan
      const dTokPlayer = Math.hypot(player.x - tokKetua.x, player.y - tokKetua.y);
      tokKetua.moving = false;
      tokKetua.facing = dTokPlayer <= 110 ? (player.x >= tokKetua.x ? 1 : -1) : 1;

      Object.keys(npcStates).forEach((id) => {
        const ns = npcStates[id];
        ns.x = ns.baseX;
        ns.y = ns.baseY;
        ns.moving = false;
        const dp = Math.hypot(player.x - ns.x, player.y - ns.y);
        ns.facing = dp <= 110 ? (player.x >= ns.x ? 1 : -1) : 1;
      });

      flyingBirds.forEach((bird) => {
        bird.x += bird.vx * dt;
        if (bird.vx > 0 && bird.x > WORLD_W + 90) bird.x = -90;
        else if (bird.vx < 0 && bird.x < -90) bird.x = WORLD_W + 90;
      });

      const behindX = player.dir === 'right' ? -30 : (player.dir === 'left' ? 30 : -player.facing * 24);
      const behindY = player.dir === 'down' ? -18 : (player.dir === 'up' ? 20 : 12);
      const targetPetX = player.x + behindX;
      const targetPetY = player.y + behindY;
      const pdx = targetPetX - pet.x;
      const pdy = targetPetY - pet.y;
      const pdist = Math.hypot(pdx, pdy);
      if (pdist > 4) {
        const followStep = Math.min(pdist, 195 * dt);
        pet.x += (pdx / pdist) * followStep;
        pet.y += (pdy / pdist) * followStep;
        if (Math.abs(pdx) > 1.5) pet.facing = pdx >= 0 ? 1 : -1;
        pet.moving = true;
        pet.phase += dt * 9;
      } else {
        pet.moving = false;
      }

      const targetCamX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
      const targetCamY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));
      camera.x += (targetCamX - camera.x) * Math.min(1, dt * 9);
      camera.y += (targetCamY - camera.y) * Math.min(1, dt * 9);

      const prevId = nearestInteractable ? nearestInteractable.id : null;
      nearestInteractable = findNearestInteractable(st);
      const nextId = nearestInteractable ? nearestInteractable.id : null;
      if (prevId !== nextId && typeof cb.onNearestChange === 'function') {
        cb.onNearestChange(nearestInteractable);
      }
    }

    // =================================================================
    // PEMBANTU LUKISAN 2.5D LIVING KAMPUNG (ALA STARDEW VALLEY)
    // =================================================================
    function pxRect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function pxBox(x, y, w, h, fillColor, borderColor, bSize) {
      const b = bSize || 2;
      pxRect(x - b, y - b, w + b * 2, h + b * 2, borderColor || '#0f172a');
      pxRect(x, y, w, h, fillColor);
    }

    function drawSoftShadow(cx, cy, rx, ry) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawCobblestoneStrip(x, y, w, h) {
      pxBox(x, y, w, h, '#b99970', '#8b6f4e', 2);
      const step = 22;
      for (let sy = y + 4; sy < y + h - 8; sy += 16) {
        const offset = ((Math.floor(sy / 16) % 2) * 10);
        for (let sx = x + 4 + offset; sx < x + w - 12; sx += step) {
          const shade = ((sx + sy) % 3 === 0) ? '#d8cab4' : (((sx + sy) % 2 === 0) ? '#cfc0a8' : '#beae94');
          pxBox(sx, sy, 15, 10, shade, '#8f7b62', 1);
          pxRect(sx + 2, sy + 1, 10, 2, '#ede5d8');
        }
      }
    }

    function drawWoodPlankStrip(x, y, w, h) {
      pxBox(x, y, w, h, '#7c4d2b', '#4a2c16', 2);
      let row = 0;
      for (let py = y + 3; py < y + h - 4; py += 10) {
        const plankTone = row % 2 === 0 ? '#a97449' : '#9b673e';
        pxRect(x + 3, py, w - 6, 8, plankTone);
        pxRect(x + 3, py, w - 6, 2, '#c89262');
        pxRect(x + 3, py + 7, w - 6, 1, '#5e381d');
        // Urat kayu & paku sudut papan
        const grainOff = (row * 17) % Math.max(12, w - 26);
        pxRect(x + 8 + grainOff, py + 3, 12, 1, '#7c4d2b');
        pxRect(x + 5, py + 3, 2, 2, '#4a2c16');
        pxRect(x + w - 8, py + 3, 2, 2, '#4a2c16');
        row++;
      }
    }

    function drawPixelSign(x, y, label) {
      drawSoftShadow(x, y + 16, 12, 5);
      pxBox(x - 3, y, 6, 16, '#78350f', '#0f172a', 2);
      pxBox(x - 30, y - 16, 60, 18, '#d97706', '#0f172a', 2);
      pxRect(x - 28, y - 14, 56, 3, '#fbbf24');
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, Math.round(x), Math.round(y - 6));
    }

    function drawPixelPalmTree(tx, ty) {
      drawSoftShadow(tx, ty + 36, 20, 7);
      pxBox(tx - 5, ty + 2, 10, 34, '#92400e', '#0f172a', 2);
      pxRect(tx - 4, ty + 10, 8, 3, '#78350f');
      pxRect(tx - 4, ty + 22, 8, 3, '#78350f');
      pxBox(tx - 30, ty - 12, 26, 12, '#15803d', '#0f172a', 2);
      pxBox(tx + 4, ty - 12, 26, 12, '#15803d', '#0f172a', 2);
      pxBox(tx - 22, ty - 24, 44, 14, '#22c55e', '#0f172a', 2);
      pxRect(tx - 16, ty - 22, 32, 4, '#4ade80');
      pxRect(tx - 7, ty - 2, 5, 5, '#451a03');
      pxRect(tx + 2, ty - 2, 5, 5, '#451a03');
    }

    function drawPixelRambutanTree(tx, ty) {
      drawSoftShadow(tx, ty + 36, 22, 8);
      pxBox(tx - 6, ty + 4, 12, 32, '#78350f', '#0f172a', 2);
      pxBox(tx - 28, ty - 18, 56, 26, '#166534', '#0f172a', 2);
      pxBox(tx - 22, ty - 30, 44, 24, '#16a34a', '#0f172a', 2);
      pxRect(tx - 16, ty - 28, 28, 6, '#4ade80');
      pxRect(tx - 16, ty - 14, 6, 6, '#ef4444');
      pxRect(tx - 14, ty - 12, 2, 2, '#facc15');
      pxRect(tx + 10, ty - 18, 6, 6, '#ef4444');
      pxRect(tx + 12, ty - 16, 2, 2, '#facc15');
      pxRect(tx - 2, ty - 6, 6, 6, '#ef4444');
    }

    function drawLushBushTree(tx, ty) {
      drawSoftShadow(tx, ty + 24, 22, 8);
      pxBox(tx - 5, ty + 6, 10, 18, '#78350f', '#0f172a', 2);
      pxBox(tx - 24, ty - 14, 48, 24, '#15803d', '#0f172a', 2);
      pxBox(tx - 16, ty - 24, 32, 16, '#22c55e', '#0f172a', 2);
      pxRect(tx - 10, ty - 20, 18, 5, '#86efac');
    }

    function drawDecorativeRock(rx, ry) {
      ctx.save();
      drawSoftShadow(rx + 1, ry + 6, 15, 5.5);

      // Rumpun lumut lembut di pangkal batu
      ctx.fillStyle = '#4e8339';
      ctx.beginPath();
      ctx.ellipse(rx - 9, ry + 5, 5.5, 2.8, -0.2, 0, Math.PI * 2);
      ctx.ellipse(rx + 11, ry + 6, 4.5, 2.3, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Batu sungai utama (bulat bertona hangat)
      ctx.beginPath();
      ctx.ellipse(rx - 2, ry + 1, 11, 7.2, -0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#9f9587';
      ctx.fill();

      // Bayang bahagian bawah batu utama
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#80776b';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 6.5, 13, 6.2, -0.05, 0, Math.PI * 2);
      ctx.fill();
      // Sorotan cahaya hangat di atas kiri
      ctx.fillStyle = '#c9c0b1';
      ctx.beginPath();
      ctx.ellipse(rx - 5.5, ry - 2.6, 5.8, 3, -0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#575047';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(rx - 2, ry + 1, 11, 7.2, -0.1, 0, Math.PI * 2);
      ctx.stroke();

      // Anak batu kecil di sebelah kanan
      ctx.beginPath();
      ctx.ellipse(rx + 8.5, ry + 3.5, 5.5, 4, 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#8e8578';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#b8afa0';
      ctx.beginPath();
      ctx.ellipse(rx + 7, ry + 1.8, 2.8, 1.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#575047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(rx + 8.5, ry + 3.5, 5.5, 4, 0.18, 0, Math.PI * 2);
      ctx.stroke();

      // Lumut hijau halus menyentuh sisi bawah batu
      ctx.fillStyle = '#4e8339';
      ctx.beginPath();
      ctx.ellipse(rx - 8.5, ry + 5.6, 3.8, 1.8, 0.25, 0, Math.PI * 2);
      ctx.ellipse(rx + 4.5, ry + 6.4, 3.2, 1.6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6ca84f';
      ctx.beginPath();
      ctx.ellipse(rx - 9.2, ry + 4.9, 2.3, 1.2, 0.2, 0, Math.PI * 2);
      ctx.ellipse(rx + 5, ry + 5.8, 2, 1.0, -0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawWildFlowerClump(fx, fy, colA, colB, scaleH) {
      const spr = getReadySprite('bunga_hiasan');
      if (spr) {
        const drawH = scaleH || 30;
        const drawW = Math.round(drawH * (spr.naturalWidth / spr.naturalHeight));
        drawSoftShadow(fx, fy + 4, Math.round(drawW * 0.4), 5);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spr, Math.round(fx - drawW / 2), Math.round(fy + 6 - drawH), drawW, drawH);
        return;
      }
      pxRect(fx - 10, fy - 2, 20, 6, '#22c55e');
      pxRect(fx - 8, fy - 5, 5, 5, colA || '#f43f5e');
      pxRect(fx - 6, fy - 3, 2, 2, '#fef08a');
      pxRect(fx + 3, fy - 6, 5, 5, colB || '#f6e8a6');
      pxRect(fx + 5, fy - 4, 2, 2, '#ffffff');
    }

    function drawPixelCharacter(x, y, facing, walkPhase, moving, cfg) {
      const stepFrame = moving ? Math.floor(walkPhase) % 2 : -1;
      const bob = stepFrame === 0 ? 2 : 0;
      const cx = Math.round(x);
      const cy = Math.round(y - bob);

      drawSoftShadow(cx, y + 15, 12, 5);

      const leftLegY = stepFrame === 0 ? cy + 7 : cy + 9;
      const rightLegY = stepFrame === 1 ? cy + 7 : cy + 9;
      pxBox(cx - 7, leftLegY, 5, 7, '#1e293b', '#0f172a', 1);
      pxBox(cx + 2, rightLegY, 5, 7, '#1e293b', '#0f172a', 1);

      const shirt = cfg.shirtColor || '#2563eb';
      pxBox(cx - 10, cy - 6, 20, 14, shirt, '#0f172a', 2);
      pxRect(cx - 8, cy - 5, 16, 3, 'rgba(255,255,255,0.22)');
      pxBox(cx - 14, cy - 5, 4, 10, shirt, '#0f172a', 1);
      pxBox(cx + 10, cy - 5, 4, 10, shirt, '#0f172a', 1);

      if (cfg.headwear === 'tudung') {
        pxBox(cx - 12, cy - 26, 24, 24, '#14b8a6', '#0f172a', 2);
        pxRect(cx - 10, cy - 24, 20, 4, '#5eead4');
      }

      pxBox(cx - 9, cy - 23, 18, 16, '#fde68a', '#0f172a', 2);

      const look = facing > 0 ? 1 : -1;
      pxRect(cx - 5 + look, cy - 17, 3, 4, '#0f172a');
      pxRect(cx + 2 + look, cy - 17, 3, 4, '#0f172a');
      pxRect(cx - 5 + look, cy - 17, 1, 1, '#ffffff');
      pxRect(cx + 2 + look, cy - 17, 1, 1, '#ffffff');
      pxRect(cx - 7, cy - 12, 3, 2, '#fda4af');
      pxRect(cx + 4, cy - 12, 3, 2, '#fda4af');

      if (cfg.moustache) {
        pxRect(cx - 5 + look, cy - 11, 10, 2, '#cbd5e1');
      }

      if (cfg.headwear === 'kopiah') {
        pxBox(cx - 9, cy - 30, 18, 8, '#f8fafc', '#0f172a', 2);
        pxRect(cx - 7, cy - 25, 14, 2, '#cbd5e1');
      } else if (cfg.headwear === 'songkok') {
        pxBox(cx - 10, cy - 31, 20, 9, '#1e293b', '#0f172a', 2);
        pxRect(cx - 8, cy - 25, 16, 2, '#facc15');
      } else if (cfg.headwear === 'topi') {
        pxBox(cx - 10, cy - 29, 20, 7, '#facc15', '#0f172a', 2);
        pxBox(facing > 0 ? cx - 4 : cx - 15, cy - 24, 19, 3, '#eab308', '#0f172a', 1);
      } else if (cfg.headwear === 'biasa') {
        pxBox(cx - 10, cy - 28, 20, 7, '#3e2723', '#0f172a', 2);
        pxRect(cx - 6, cy - 23, 4, 3, '#3e2723');
        pxRect(cx + 2, cy - 23, 4, 3, '#3e2723');
      } else if (cfg.headwear === 'reben') {
        pxBox(cx - 10, cy - 28, 20, 7, '#3e2723', '#0f172a', 2);
        pxRect(cx - 11, cy - 22, 3, 10, '#3e2723');
        pxRect(cx + 8, cy - 22, 3, 10, '#3e2723');
        pxBox(cx - 7, cy - 33, 6, 5, '#f472b6', '#0f172a', 1);
        pxBox(cx + 1, cy - 33, 6, 5, '#f472b6', '#0f172a', 1);
        pxRect(cx - 1, cy - 32, 3, 3, '#be185d');
      }

      if (cfg.name) {
        ctx.font = '700 11px Fredoka, sans-serif';
        const tw = Math.ceil(ctx.measureText(cfg.name).width) + 14;
        pxBox(cx - tw / 2, cy - 52, tw, 16, 'rgba(15, 23, 42, 0.9)', '#14b8a6', 1.5);
        ctx.fillStyle = '#facc15';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cfg.name, cx, cy - 44);
      }
    }

    function drawPixelPet(petType, x, y, phase, facing, moving, nowSec) {
      const px = Math.round(x);
      const py = Math.round(y);
      drawSoftShadow(px, py + 8, 11, 4);
      const isCapy = petType === 'capybara' || petType === 'bird';
      const petSheet = getReadySprite('pets_sheet');
      if (petSheet) {
        const cols = 4;
        const rows = 2;
        const cw = petSheet.naturalWidth / cols;
        const ch = petSheet.naturalHeight / rows;
        const rowIdx = isCapy ? 1 : 0;
        const colIdx = moving ? Math.floor(phase) % cols : 0;
        const drawH = isCapy ? 32 : 30;
        const drawW = Math.round(drawH * (cw / ch));
        const breathe = moving ? 0 : Math.sin(nowSec * 3.4) * 0.025;
        ctx.save();
        ctx.translate(px, py + 9);
        if (facing < 0) ctx.scale(-1, 1);
        ctx.scale(1, 1 + breathe);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(petSheet, colIdx * cw, rowIdx * ch, cw, ch, -Math.round(drawW / 2), -drawH, drawW, drawH);
        ctx.restore();
        return;
      }
      if (isCapy) {
        const hop = moving && Math.abs(Math.sin(phase)) > 0.5 ? 2 : 0;
        pxBox(px - 10, py - 10 - hop, 20, 14, '#b47b48', '#0f172a', 2);
        pxBox(px - 3, py - 15 - hop, 6, 5, '#f97316', '#0f172a', 1);
        pxRect(px + (facing > 0 ? 5 : -7), py - 6 - hop, 2, 2, '#0f172a');
      } else {
        const hop = moving && Math.abs(Math.sin(phase)) > 0.5 ? 2 : 0;
        pxBox(px - 8, py - 8 - hop, 16, 14, '#fb923c', '#0f172a', 2);
        pxBox(px - 8, py - 13 - hop, 5, 5, '#fb923c', '#0f172a', 1);
        pxBox(px + 3, py - 13 - hop, 5, 5, '#fb923c', '#0f172a', 1);
        pxRect(px - 5, py - 4 - hop, 2, 3, '#0f172a');
        pxRect(px + 3, py - 4 - hop, 2, 3, '#0f172a');
        pxRect(px - 1, py - 1 - hop, 2, 2, '#f43f5e');
        pxBox(px - 13, py - 4 - hop, 5, 3, '#f97316', '#0f172a', 1);
      }
    }

    function drawChickens(nowSec) {
      const ayamSheet = getReadySprite('ayam_sheet');
      const ayamSpr = SPRITE_PATHS.ayam ? getReadySprite('ayam') : null;
      chickens.forEach((ch) => {
        const ax = ch.cx + Math.cos(nowSec * ch.speed + ch.phase) * ch.rX;
        const ay = ch.cy + Math.sin(nowSec * ch.speed * 0.8 + ch.phase) * ch.rY;
        const dir = -Math.sin(nowSec * ch.speed + ch.phase) >= 0 ? 1 : -1;
        const peckWave = Math.sin(nowSec * 5.5 + ch.phase);
        const peckRot = peckWave > 0.72 ? -0.18 : 0;
        const peckDrop = peckWave > 0.72 ? 2 : 0;

        if (ayamSheet) {
          const cols = 4;
          const cw = ayamSheet.naturalWidth / cols;
          const chH = ayamSheet.naturalHeight;
          const colIdx = Math.floor(nowSec * 6 + ch.phase * 2) % cols;
          const drawH = ch.kind === 'hen' ? 28 : 19;
          const drawW = Math.round(drawH * (cw / chH));
          drawSoftShadow(ax, ay + 6, ch.kind === 'hen' ? 9 : 6, 4);
          ctx.save();
          ctx.translate(Math.round(ax), Math.round(ay + 5));
          // ayam_sheet.png menghadap KANAN secara semula jadi; flip apabila bergerak ke kiri
          if (dir < 0) ctx.scale(-1, 1);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(ayamSheet, colIdx * cw, 0, cw, chH, -Math.round(drawW / 2), -drawH, drawW, drawH);
          ctx.restore();
          return;
        }

        if (ayamSpr) {
          const drawH = ch.kind === 'hen' ? 28 : 19;
          const drawW = Math.round(drawH * (ayamSpr.naturalWidth / ayamSpr.naturalHeight));
          drawSoftShadow(ax, ay + 6, ch.kind === 'hen' ? 9 : 6, 4);
          ctx.save();
          ctx.translate(Math.round(ax), Math.round(ay + 5 + peckDrop));
          // ayam.png menghadap KIRI secara semula jadi; flip apabila bergerak ke kanan
          if (dir > 0) ctx.scale(-1, 1);
          if (peckRot) ctx.rotate(peckRot);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(ayamSpr, -Math.round(drawW / 2), -drawH, drawW, drawH);
          ctx.restore();
          return;
        }

        if (ch.kind === 'hen') {
          drawSoftShadow(ax, ay + 6, 9, 4);
          pxBox(ax - 7, ay - 6 + peckDrop, 14, 10, '#f8fafc', '#0f172a', 1.5);
          pxRect(ax + dir * 2, ay - 9 + peckDrop, 4, 3, '#ef4444');
          pxRect(ax + dir * 7, ay - 3 + peckDrop, 4, 3, '#facc15');
          pxRect(ax + dir * 3, ay - 4 + peckDrop, 2, 2, '#0f172a');
        } else {
          drawSoftShadow(ax, ay + 5, 6, 3);
          pxBox(ax - 4, ay - 4 + peckDrop, 9, 7, '#fde047', '#0f172a', 1);
          pxRect(ax + dir * 4, ay - 2 + peckDrop, 3, 2, '#f97316');
          pxRect(ax + dir * 1, ay - 2 + peckDrop, 1.5, 1.5, '#0f172a');
        }
      });
    }

    function drawTreeSpriteOrFallback(tx, ty, kind, nowSec, idx) {
      const sprKey = kind === 'palm' ? 'pokok_kelapa' : (kind === 'rambutan' ? 'pokok_rambutan' : 'pokok');
      const spr = getReadySprite(sprKey) || getReadySprite('pokok');
      const sway = Math.sin((nowSec || 0) * 1.45 + (idx || 0) * 0.9) * 0.045;
      if (spr) {
        const natRatio = spr.naturalWidth / spr.naturalHeight;
        const drawH = kind === 'palm' ? 112 : (kind === 'rambutan' ? 98 : 96);
        const drawW = Math.round(drawH * natRatio);
        const baseY = ty + 36;
        drawSoftShadow(tx, baseY - 4, Math.round(drawW * 0.34), 9);
        ctx.save();
        ctx.translate(Math.round(tx), Math.round(baseY));
        ctx.transform(1, 0, sway, 1, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spr, -Math.round(drawW / 2), -drawH, drawW, drawH);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.translate(tx, ty + 36);
      ctx.transform(1, 0, sway, 1, 0, 0);
      ctx.translate(-tx, -(ty + 36));
      if (kind === 'palm') drawPixelPalmTree(tx, ty);
      else if (kind === 'rambutan') drawPixelRambutanTree(tx, ty);
      else drawLushBushTree(tx, ty);
      ctx.restore();
    }

    function drawVillageDirtPath(points, width) {
      if (!points || points.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const traceCurve = () => {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length - 1; i++) {
          const xc = (points[i][0] + points[i + 1][0]) * 0.5;
          const yc = (points[i][1] + points[i + 1][1]) * 0.5;
          ctx.quadraticCurveTo(points[i][0], points[i][1], xc, yc);
        }
        const last = points[points.length - 1];
        ctx.lineTo(last[0], last[1]);
      };

      // Tebing rumput gelap lembut & bingkai pasir hangat
      ctx.strokeStyle = 'rgba(92, 70, 44, 0.36)';
      ctx.lineWidth = width + 8;
      traceCurve();
      ctx.stroke();

      ctx.strokeStyle = '#b48a5a';
      ctx.lineWidth = width + 2;
      traceCurve();
      ctx.stroke();

      // Laluan tanah kampung berpasir hangat serasi dengan padang_bola.png
      ctx.strokeStyle = '#d9b583';
      ctx.lineWidth = width - 4;
      traceCurve();
      ctx.stroke();

      ctx.strokeStyle = '#e6c89a';
      ctx.lineWidth = Math.max(10, Math.round(width * 0.45));
      traceCurve();
      ctx.stroke();
      ctx.restore();

      // Taburan batu kecil semula jadi sepanjang laluan tanah
      for (let i = 0; i < points.length - 1; i++) {
        const [x0, y0] = points[i];
        const [x1, y1] = points[i + 1];
        const segLen = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.floor(segLen / 34));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const off = (s % 2 === 0 ? -11 : 10);
          const colA = s % 3 === 0 ? '#c49d6c' : '#b78d5d';
          const colB = s % 2 === 0 ? '#edd4aa' : '#caa678';
          ctx.fillStyle = colA;
          ctx.beginPath(); ctx.ellipse(cx + off, cy - 5, 4, 2.5, 0.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = colB;
          ctx.beginPath(); ctx.ellipse(cx - off * 0.7, cy + 6, 3, 2, -0.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    function drawPixelTerrain(nowSec) {
      // Lantai rumput utama menggunakan jubin bg_grass_tile.png (sandaran hijau hangat #6ea854)
      const grassTile = getReadySprite('bg_grass_tile');
      if (grassTile) {
        if (!cachedGrassPattern || cachedGrassTileRef !== grassTile) {
          cachedGrassPattern = ctx.createPattern(grassTile, 'repeat');
          cachedGrassTileRef = grassTile;
        }
        if (cachedGrassPattern) {
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = cachedGrassPattern;
          ctx.fillRect(0, 0, WORLD_W, WORLD_H);
          ctx.restore();
        } else {
          pxRect(0, 0, WORLD_W, WORLD_H, '#6ea854');
        }
      } else {
        pxRect(0, 0, WORLD_W, WORLD_H, '#6ea854');

        const startX = Math.max(0, Math.floor(camera.x / 72) * 72);
        const startY = Math.max(0, Math.floor(camera.y / 72) * 72);
        const endX = Math.min(WORLD_W, camera.x + canvas.width + 72);
        const endY = Math.min(WORLD_H, camera.y + canvas.height + 72);

        for (let py = startY; py < endY; py += 72) {
          for (let px = startX; px < endX; px += 72) {
            const seed = ((px * 73856093) ^ (py * 19349663)) >>> 0;
            const h = seed % 100;
            const gx = px + 10 + (seed % 48);
            const gy = py + 12 + ((seed >> 6) % 48);
            if (h < 72) {
              pxRect(gx, gy, 2, 5, '#4e8339');
              pxRect(gx + 3, gy - 2, 2, 7, '#7ab65f');
              pxRect(gx + 6, gy + 1, 2, 4, '#5c9445');
            }
          }
        }
      }

      // Laluan tanah kampung berpasir hangat (mengelilingi Gelanggang Warisan, Kebun & Padang Bola)
      drawVillageDirtPath([[262, 324], [404, 345], [615, 335], [845, 330], [1025, 325], [1246, 324]], 50);
      drawVillageDirtPath([[630, 335], [632, 548]], 42);
      drawVillageDirtPath([[404, 345], [404, 515], [385, 735], [360, 885], [210, 938]], 48);
      drawVillageDirtPath([[210, 938], [380, 972], [540, 940], [690, 978], [915, 982], [1145, 945], [1318, 760]], 48);
      drawVillageDirtPath([[540, 940], [540, 886]], 38);
      drawVillageDirtPath([[1025, 325], [1025, 512], [905, 526], [886, 628], [924, 738], [1045, 742], [1195, 755], [1318, 760]], 44);

      // Padang Cergas menggunakan sprite padang_bola.png + bayang lembut
      drawSoftShadow(PADANG_RECT.x + PADANG_RECT.w / 2, PADANG_RECT.y + PADANG_RECT.h - 6, Math.round(PADANG_RECT.w * 0.46), 16);
      const padangSpr = getReadySprite('padang_bola');
      if (padangSpr) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(padangSpr, PADANG_RECT.x, PADANG_RECT.y, PADANG_RECT.w, PADANG_RECT.h);
        ctx.restore();
      } else {
        pxBox(PADANG_RECT.x, PADANG_RECT.y, PADANG_RECT.w, PADANG_RECT.h, '#629a49', '#5a8d42', 3);
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 240, 220, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(PADANG_RECT.x + 14, PADANG_RECT.y + 14, PADANG_RECT.w - 28, PADANG_RECT.h - 28);
        ctx.restore();
      }

      // Sungai berkelok (meandering river) dengan aliran air piksel bergerak berterusan & pantulan berkilau
      const segW = 8;
      const wavePhase = nowSec * 28;
      const glintPhase = nowSec * 3.6;
      const viewX0 = Math.max(0, Math.floor(camera.x / segW) * segW - 16);
      const viewX1 = Math.min(WORLD_W, Math.ceil((camera.x + canvas.width) / segW) * segW + 16);
      for (let x = viewX0; x < viewX1; x += segW) {
        const top = Math.round(riverTopAt(x));
        const bot = Math.round(riverBotAt(x));
        const waterH = bot - top;
        const mid = top + Math.round(waterH * 0.5);

        // Tebing pasir hangat & sempadan tanah
        pxRect(x, top - 11, segW, 13, '#d9be8c');
        pxRect(x, top - 13, segW, 4, '#9a7d52');
        pxRect(x, bot - 2, segW, 13, '#d9be8c');
        pxRect(x, bot + 9, segW, 4, '#9a7d52');

        // Asas air sungai dalam
        pxRect(x, top, segW, waterH, '#327e96');
        pxRect(x, top, segW, 7, '#27657a');
        pxRect(x, bot - 7, segW, 7, '#27657a');

        // Gelombang piksel arus air mengalir berterusan dari kiri ke kanan
        const flowOffA = Math.round(Math.sin((x - wavePhase) * 0.055) * 6);
        const flowOffB = Math.round(Math.cos((x - wavePhase * 1.35) * 0.07) * 5);
        pxRect(x, mid - 16 + flowOffA, segW, 6, '#3f95af');
        pxRect(x, mid + 6 + flowOffB, segW, 6, '#48a4bf');

        // Puncak ombak piksel beralun berterusan (#8ecae6 & #bae6fd)
        if (((Math.floor((x - wavePhase) / segW)) % 5 + 5) % 5 < 3) {
          pxRect(x, top + 14 + flowOffA, segW, 3, '#8ecae6');
        }
        if (((Math.floor((x - wavePhase * 1.4) / segW)) % 6 + 6) % 6 < 3) {
          pxRect(x, mid + flowOffB, segW, 3, '#bae6fd');
        }
        if (((Math.floor((x - wavePhase * 0.9) / segW)) % 7 + 7) % 7 < 3) {
          pxRect(x, bot - 16 - flowOffA, segW, 3, '#7cc0d8');
        }

        // Pantulan air berkilau piksel mengikut fasa masa
        const glint = Math.sin(x * 0.13 - glintPhase);
        if (glint > 0.92) {
          pxRect(x + 2, mid - 8 + flowOffA, 4, 3, '#ffffff');
        } else if (glint < -0.9) {
          pxRect(x + 1, mid + 10 + flowOffB, 5, 3, '#e0f2fe');
        }
      }

      // Daun teratai bulat organik bertakik V & bunga teratai lembut
      const lotusXs = [195, 560, 795, 1185, 1410];
      lotusXs.forEach((lx, i) => {
        const driftX = Math.cos(nowSec * 1.1 + i * 1.5) * 3;
        const cx = lx + driftX;
        const cy = riverCenterY(lx) + ((i % 2 === 0) ? -6 : 8) + Math.sin(nowSec * 2 + i) * 2.5;
        const notchAng = (i % 2 === 0) ? 0.35 : 2.6;
        ctx.save();
        // Bayang teratai dalam air
        ctx.fillStyle = 'rgba(20, 62, 74, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + 1, cy + 3, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Daun bulat organik bertakik V
        ctx.fillStyle = '#3f8a3c';
        ctx.strokeStyle = '#235123';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, 11, notchAng + 0.32, notchAng + Math.PI * 2 - 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Urat daun halus
        ctx.strokeStyle = '#75bf65';
        ctx.lineWidth = 1;
        for (let v = 1; v <= 3; v++) {
          const va = notchAng + v * 1.45;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(va) * 7, cy + Math.sin(va) * 5.5);
          ctx.stroke();
        }
        // Bunga teratai lembut berkelopak
        if (i % 2 === 0) {
          const fx = cx - 2;
          const fy = cy - 4;
          ctx.fillStyle = '#f472b6';
          for (let p = 0; p < 5; p++) {
            const pa = (p * Math.PI * 2) / 5 - Math.PI / 2;
            ctx.beginPath();
            ctx.ellipse(fx + Math.cos(pa) * 3.5, fy + Math.sin(pa) * 2.8, 3.2, 2.2, pa, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#fbcfe8';
          ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(fx, fy, 1.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      // 2 Jambatan Kayu menggunakan sprite jambatan.png (atau sandaran papan kayu)
      const bridgeSpr = getReadySprite('jambatan');
      BRIDGES.forEach((b) => {
        const bTopRaw = Math.min(riverTopAt(b.x), riverTopAt(b.x + b.w)) - 14;
        const bBotRaw = Math.max(riverBotAt(b.x), riverBotAt(b.x + b.w)) + 14;
        const rawSpan = bBotRaw - bTopRaw;
        if (bridgeSpr) {
          const natRatio = bridgeSpr.naturalWidth / bridgeSpr.naturalHeight;
          const drawW = b.w + 8;
          const drawH = Math.max(rawSpan + 16, Math.round(drawW / natRatio));
          const midY = (bTopRaw + bBotRaw) * 0.5;
          const drawX = Math.round(b.x - 4);
          const drawY = Math.round(midY - drawH * 0.5);
          pxRect(drawX + 6, drawY + 18, drawW - 4, drawH - 34, 'rgba(15, 23, 42, 0.24)');
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(bridgeSpr, drawX, drawY, drawW, drawH);
          ctx.restore();
        } else {
          pxRect(b.x + 5, bTopRaw + 14, b.w, rawSpan - 22, 'rgba(15, 23, 42, 0.24)');
          drawWoodPlankStrip(b.x, bTopRaw, b.w, rawSpan);
          pxBox(b.x - 3, bTopRaw - 2, 9, rawSpan + 4, '#8b5a34', '#452812', 2);
          pxBox(b.x + b.w - 6, bTopRaw - 2, 9, rawSpan + 4, '#8b5a34', '#452812', 2);
        }
      });

      // Rumpun bunga kampung (menggunakan bunga_hiasan.png) & batu hiasan
      const flowers = [[465, 255], [790, 250], [1075, 235], [1425, 275], [275, 675], [670, 745], [1495, 845]];
      flowers.forEach(([fx, fy], idx) => {
        drawWildFlowerClump(fx, fy, idx % 2 === 0 ? '#f43f5e' : '#a855f7', '#f6e8a6', 28);
      });
      const rocks = [[115, 425], [472, 462], [885, 445], [1495, 520], [92, 985]];
      rocks.forEach(([rx, ry]) => drawDecorativeRock(rx, ry));

      // Kepelbagaian pokok: kelapa tepi sungai/rumah, rambutan kawasan kampung, & pokok rimbun sempadan
      TREE_SPOTS.forEach(([tx, ty, kind], idx) => drawTreeSpriteOrFallback(tx, ty, kind, nowSec, idx));

      SIGNPOSTS.forEach((sp) => drawPixelSign(sp.x, sp.y, sp.text));
    }

    function drawOrganicPlant(px, py, stage, idx, nowSec) {
      const sway = Math.sin((nowSec || 0) * 2.1 + idx * 1.1) * (1.2 + stage * 0.5);
      const stemH = 10 + stage * 6.5;
      const topX = px + sway;
      const topY = py - stemH;

      ctx.save();
      // Bayang pokok di atas batas tanah
      ctx.fillStyle = 'rgba(28, 17, 9, 0.35)';
      ctx.beginPath();
      ctx.ellipse(px, py + 2, 7 + stage * 1.2, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Batang melengkung lembut
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = stage >= 3 ? 3 : 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + sway * 0.3 - 2, py - stemH * 0.55, topX, topY);
      ctx.stroke();

      // Daun rimbun berbentuk titisan / bujur organik
      const drawLeaf = (lx, ly, rx, ry, rot, fill) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      const leafScale = 0.75 + stage * 0.16;
      drawLeaf(px - 5 * leafScale, py - stemH * 0.45, 5.5 * leafScale, 2.8 * leafScale, -0.55, '#22c55e');
      drawLeaf(px + 5 * leafScale, py - stemH * 0.55, 5.5 * leafScale, 2.8 * leafScale, 0.55, '#4ade80');
      if (stage >= 2) {
        drawLeaf(topX - 4 * leafScale, topY + 4, 5 * leafScale, 2.6 * leafScale, -0.35, '#16a34a');
        drawLeaf(topX + 4 * leafScale, topY + 3, 5 * leafScale, 2.6 * leafScale, 0.35, '#22c55e');
      }
      if (stage >= 3) {
        const petalCol = idx % 2 === 0 ? '#fb7185' : '#facc15';
        for (let p = 0; p < 5; p++) {
          const pa = (p * Math.PI * 2) / 5;
          ctx.fillStyle = petalCol;
          ctx.beginPath();
          ctx.arc(topX + Math.cos(pa) * 3.5, topY + Math.sin(pa) * 3.5, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(topX, topY, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (stage >= 4) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(px - 4, py - stemH * 0.35, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 5, py - stemH * 0.48, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawKebunMini(st, nowSec) {
      const gx = KEBUN_RECT.x;
      const gy = KEBUN_RECT.y;
      const gw = KEBUN_RECT.w;
      const gh = KEBUN_RECT.h;

      drawSoftShadow(gx + gw / 2, gy + gh, gw / 2 - 4, 12);
      const plotSpr = getReadySprite('kebun_plot');
      if (plotSpr) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(plotSpr, gx, gy, gw, gh);
      } else {
        pxRect(gx + 8, gy + 8, gw - 16, gh - 16, '#5c4033');
      }

      const waterCount = (st && st.gardenWaterCount) || 0;
      const stage = Math.min(4, waterCount);

      // Lukis tumbuhan organik di atas 3 batas tanah pada kebun_plot.png
      const rowYRatios = [0.35, 0.54, 0.73];
      const colXRatios = [0.26, 0.50, 0.74];
      rowYRatios.forEach((yr, rIdx) => {
        colXRatios.forEach((xr, cIdx) => {
          const px = gx + gw * xr;
          const py = gy + gh * yr;
          drawOrganicPlant(px, py, stage, rIdx * 3 + cIdx, nowSec);
        });
      });

      pxBox(gx + 38, gy - 24, 162, 20, '#0f172a', '#14b8a6', 2);
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 12px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🌱 Kebun Mini (${stage}/4)`, gx + gw / 2, gy - 14);
    }

    function drawPixelBuildings(isLampLit, nowSec) {
      BUILDINGS.forEach((b) => {
        const customSprite = getReadySprite(b.id);
        if (customSprite) {
          // Bayang-bayang lembut di bawah tapak bangunan & skala nisbah aspek sebenar
          drawSoftShadow(b.x + b.w / 2, b.y + b.h - 10, Math.round(b.w * 0.46), 16);
          const natRatio = customSprite.naturalWidth / customSprite.naturalHeight;
          const drawW = b.w;
          const drawH = Math.round(drawW / natRatio);
          const drawX = Math.round(b.x);
          const drawY = Math.round(b.y + b.h - drawH);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(customSprite, drawX, drawY, drawW, drawH);

          const roofLabelY = Math.max(10, drawY - 18);
          const pillW = Math.min(drawW - 12, 168);
          pxBox(b.x + (b.w - pillW) / 2, roofLabelY, pillW, 21, 'rgba(15, 23, 42, 0.92)', '#facc15', 2);
          ctx.fillStyle = '#facc15';
          ctx.font = '700 12px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${b.icon} ${b.label}`, b.x + b.w / 2, roofLabelY + 10.5);
          return;
        }

        // Bayang-bayang lembut di bawah bangunan (sandaran kanvas)
        drawSoftShadow(b.x + b.w / 2 + 4, b.y + b.h + 4, b.w / 2 + 6, 14);

        const winCol = isLampLit ? '#fde047' : '#bae6fd';
        let labelY = b.y - 14;
        if (b.id === 'surau') labelY = b.y - 38;

        // Dinding bangunan
        pxBox(b.x, b.y + 42, b.w, b.h - 42, b.wallColor, '#0f172a', 3);
        pxRect(b.x, b.y + b.h - 14, b.w, 14, '#e2e8f0');

        // Reka bentuk unik setiap bangunan
        if (b.id === 'home') {
          // Rumah Kampung: Bumbung genting kayu berlapis + tangga anjung + pasu bunga + perigi batu
          pxBox(b.x - 8, b.y + 24, b.w + 16, 22, b.roofColor, '#0f172a', 3);
          pxBox(b.x + 12, b.y + 8, b.w - 24, 18, b.roofHi, '#0f172a', 3);
          // Tangga anjung tengah
          const sx = b.x + Math.round(b.w / 2) - 22;
          pxBox(sx, b.y + b.h - 2, 44, 16, '#92400e', '#0f172a', 2);
          pxRect(sx + 4, b.y + b.h + 2, 36, 4, '#d97706');
          pxRect(sx + 4, b.y + b.h + 9, 36, 4, '#b45309');
          // Pasu bunga kiri & kanan tangga
          pxBox(sx - 18, b.y + b.h - 8, 12, 10, '#c2410c', '#0f172a', 1);
          pxRect(sx - 16, b.y + b.h - 14, 8, 6, '#f43f5e');
          pxBox(sx + 50, b.y + b.h - 8, 12, 10, '#c2410c', '#0f172a', 1);
          pxRect(sx + 52, b.y + b.h - 14, 8, 6, '#facc15');
          // Perigi batu kecil di sisi kanan rumah
          const wx = b.x + b.w + 26;
          const wy = b.y + b.h - 20;
          drawSoftShadow(wx, wy + 16, 22, 7);
          pxBox(wx - 16, wy - 6, 32, 20, '#94a3b8', '#0f172a', 2);
          pxBox(wx - 12, wy - 2, 24, 8, '#0284c7', '#0f172a', 1);
          pxRect(wx - 14, wy - 26, 4, 22, '#78350f');
          pxRect(wx + 10, wy - 26, 4, 22, '#78350f');
          pxBox(wx - 18, wy - 34, 36, 10, '#b45309', '#0f172a', 2);
          // Katil di beranda kanan
          pxBox(b.x + b.w - 58, b.y + b.h - 28, 40, 20, '#ef4444', '#0f172a', 2);
          pxRect(b.x + b.w - 54, b.y + b.h - 25, 11, 12, '#ffffff');
        } else if (b.id === 'surau') {
          // Surau: Bumbung berundak + kubah emas + bulan sabit + pintu gerbang melengkung
          pxBox(b.x - 8, b.y + 30, b.w + 16, 16, b.roofColor, '#0f172a', 3);
          pxBox(b.x + 14, b.y + 16, b.w - 28, 16, b.roofHi, '#0f172a', 3);
          const cx = b.x + Math.round(b.w / 2);
          pxBox(cx - 26, b.y - 2, 52, 20, '#eab308', '#0f172a', 2);
          pxBox(cx - 14, b.y - 10, 28, 10, '#facc15', '#0f172a', 2);
          // Bulan sabit pixel di puncak kubah
          pxRect(cx - 2, b.y - 18, 4, 8, '#facc15');
          pxRect(cx - 6, b.y - 24, 8, 6, '#fef08a');
          pxRect(cx - 3, b.y - 23, 5, 4, '#0f172a');
          labelY = b.y - 38;
        } else if (b.id === 'school') {
          // Sekolah Ilmu: Bangunan memanjang biru + jam bulat di atas pintu + tiang bendera kecil
          pxBox(b.x - 8, b.y + 24, b.w + 16, 22, b.roofColor, '#0f172a', 3);
          pxBox(b.x + 12, b.y + 8, b.w - 24, 18, b.roofHi, '#0f172a', 3);
          // Jam dinding bulat atas pintu
          const clockX = b.x + Math.round(b.w / 2);
          const clockY = b.y + 62;
          ctx.save();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(clockX, clockY, 15, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(clockX, clockY, 12, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(clockX, clockY); ctx.lineTo(clockX, clockY - 7);
          ctx.moveTo(clockX, clockY); ctx.lineTo(clockX + 6, clockY + 2);
          ctx.stroke();
          ctx.restore();
          // Tiang bendera berkibar di sisi kiri sekolah
          const fx = b.x - 16;
          const fy = b.y + b.h;
          drawSoftShadow(fx, fy + 2, 8, 3);
          pxBox(fx - 2, fy - 90, 4, 90, '#cbd5e1', '#0f172a', 1);
          const wave = Math.sin(nowSec * 5) > 0 ? 1 : -1;
          pxBox(fx + 2, fy - 88, 22, 13, '#ef4444', '#0f172a', 1);
          pxRect(fx + 2, fy - 82 + wave, 22, 4, '#ffffff');
          pxRect(fx + 2, fy - 88, 10, 7, '#1d4ed8');
        } else if (b.id === 'hall') {
          // Dewan Trofi: Bumbung emas + tiang depan + lambang piala besar di muka depan
          pxBox(b.x - 8, b.y + 24, b.w + 16, 22, '#a16207', '#0f172a', 3);
          pxBox(b.x + 12, b.y + 8, b.w - 24, 18, '#facc15', '#0f172a', 3);
          pxBox(b.x + 12, b.y + 46, 12, b.h - 46, '#fde68a', '#0f172a', 2);
          pxBox(b.x + b.w - 24, b.y + 46, 12, b.h - 46, '#fde68a', '#0f172a', 2);
          // Lambang piala emas besar di tengah muka depan
          const tx = b.x + Math.round(b.w / 2);
          const ty = b.y + 66;
          pxBox(tx - 16, ty - 14, 32, 26, '#0f172a', '#facc15', 2);
          ctx.font = '20px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🏆', tx, ty);
        } else if (b.id === 'art') {
          // Pondok Seni: Pondok terbuka berbumbung nipah + kanvas & palet warna di luar
          pxBox(b.x - 10, b.y + 24, b.w + 20, 22, '#92400e', '#0f172a', 3);
          pxBox(b.x + 10, b.y + 8, b.w - 20, 18, '#d97706', '#0f172a', 3);
          // Tekstur jerami nipah bumbung
          for (let nx = b.x; nx < b.x + b.w - 6; nx += 14) {
            pxRect(nx, b.y + 38, 8, 8, '#fbbf24');
          }
          // Kanvas lukisan & palet warna di luar sebelah kanan pondok
          const ex = b.x + b.w + 22;
          const ey = b.y + b.h - 14;
          drawSoftShadow(ex, ey + 14, 16, 5);
          pxRect(ex - 8, ey - 16, 4, 28, '#78350f');
          pxRect(ex + 6, ey - 16, 4, 28, '#78350f');
          pxBox(ex - 11, ey - 32, 24, 20, '#ffffff', '#0f172a', 2);
          pxRect(ex - 7, ey - 28, 16, 6, '#38bdf8');
          pxRect(ex - 7, ey - 22, 16, 6, '#22c55e');
          pxRect(ex + 2, ey - 28, 4, 4, '#facc15');
          // Palet warna
          pxBox(ex + 18, ey - 8, 16, 12, '#d97706', '#0f172a', 1);
          pxRect(ex + 20, ey - 6, 4, 4, '#ef4444');
          pxRect(ex + 26, ey - 6, 4, 4, '#3b82f6');
          pxRect(ex + 23, ey - 1, 4, 4, '#facc15');
        } else if (b.id === 'gelanggang') {
          // Gelanggang Warisan: Pavilion kayu terbuka + papan congkak mini & bulatan guli di laman
          pxBox(b.x - 10, b.y + 24, b.w + 20, 22, b.roofColor, '#0f172a', 3);
          pxBox(b.x + 12, b.y + 8, b.w - 24, 18, b.roofHi, '#0f172a', 3);
          // Tiang kayu kiri-kanan
          pxBox(b.x + 10, b.y + 46, 10, b.h - 46, '#92400e', '#0f172a', 2);
          pxBox(b.x + b.w - 20, b.y + 46, 10, b.h - 46, '#92400e', '#0f172a', 2);
          // Lantai papan congkak & bulatan guli hiasan di tengah pavilion
          const gx = b.x + Math.round(b.w / 2);
          const gy = b.y + 72;
          pxBox(gx - 34, gy - 11, 68, 22, '#b45309', '#451a03', 2);
          pxRect(gx - 28, gy - 6, 8, 5, '#fef08a');
          pxRect(gx - 12, gy - 6, 8, 5, '#38bdf8');
          pxRect(gx + 4, gy - 6, 8, 5, '#f43f5e');
          pxRect(gx + 20, gy - 6, 8, 5, '#4ade80');
          pxRect(gx - 28, gy + 2, 8, 5, '#4ade80');
          pxRect(gx - 12, gy + 2, 8, 5, '#facc15');
          pxRect(gx + 4, gy + 2, 8, 5, '#c084fc');
          pxRect(gx + 20, gy + 2, 8, 5, '#38bdf8');
        }

        // Pintu masuk bangunan (gerbang melengkung untuk Surau)
        const doorX = b.x + Math.round(b.w / 2) - 18;
        const doorY = b.y + b.h - 46;
        if (b.id === 'surau') {
          pxBox(doorX - 4, doorY - 6, 44, 52, '#facc15', '#0f172a', 2);
          pxBox(doorX, doorY + 2, 36, 44, '#0f766e', '#0f172a', 2);
        } else {
          pxBox(doorX, doorY, 36, 46, '#78350f', '#0f172a', 2);
          pxRect(doorX + 6, doorY + 6, 24, 36, '#92400e');
          pxRect(doorX + 24, doorY + 22, 4, 4, '#facc15');
        }

        // Tingkap
        pxBox(b.x + 26, b.y + 68, 28, 24, winCol, '#0f172a', 2);
        pxRect(b.x + 39, b.y + 68, 2, 24, '#0f172a');
        pxRect(b.x + 26, b.y + 79, 28, 2, '#0f172a');

        pxBox(b.x + b.w - 54, b.y + 68, 28, 24, winCol, '#0f172a', 2);
        pxRect(b.x + b.w - 41, b.y + 68, 2, 24, '#0f172a');
        pxRect(b.x + b.w - 54, b.y + 79, 28, 2, '#0f172a');

        // Papan nama diletakkan di ATAS bumbung supaya tidak bertindih dengan kepala NPC!
        pxBox(b.x + 20, labelY, b.w - 40, 21, 'rgba(15, 23, 42, 0.92)', '#facc15', 2);
        ctx.fillStyle = '#facc15';
        ctx.font = '700 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${b.icon} ${b.label}`, b.x + b.w / 2, labelY + 10.5);
      });
    }

    function drawDecorations(st, isLampLit, nowSec) {
      const decos = (st && st.purchasedDecorations) || [];

      if (decos.includes('deco_flowers')) {
        const beds = [[185, 315], [345, 315], [1175, 285], [1345, 285], [150, 910], [300, 910], [1195, 750], [1385, 750]];
        beds.forEach(([fx, fy]) => {
          drawWildFlowerClump(fx, fy, '#f43f5e', '#facc15', 34);
        });
      }

      if (decos.includes('deco_pond')) {
        const px = 445;
        const py = 200;
        drawSoftShadow(px, py + 6, 56, 34);
        pxBox(px - 52, py - 32, 104, 64, '#64748b', '#0f172a', 3);
        pxBox(px - 44, py - 24, 88, 48, '#0ea5e9', '#0369a1', 2);
        pxRect(px - 26, py - 12, 16, 12, '#22c55e');
        pxRect(px - 22, py - 14, 8, 6, '#f472b6');
        const fishX = Math.round(px + Math.cos(nowSec * 1.8) * 20);
        const fishY = Math.round(py + Math.sin(nowSec * 1.8) * 10);
        pxBox(fishX - 6, fishY - 3, 12, 6, '#fb923c', '#0f172a', 1);
      }

      if (decos.includes('deco_gazebo')) {
        const wx = 850;
        const wy = 425;
        drawSoftShadow(wx, wy + 22, 34, 14);
        pxBox(wx - 28, wy, 56, 36, '#92400e', '#0f172a', 2);
        pxBox(wx - 34, wy - 16, 68, 18, '#b45309', '#0f172a', 2);
      }

      if (decos.includes('deco_arch')) {
        const ax = 1025;
        const ay = Math.round(riverCenterY(ax));
        pxBox(ax - 56, ay - 26, 8, 66, '#facc15', '#0f172a', 2);
        pxBox(ax + 48, ay - 26, 8, 66, '#facc15', '#0f172a', 2);
        pxBox(ax - 56, ay - 36, 112, 20, '#2563eb', '#facc15', 2);
        ctx.fillStyle = '#facc15';
        ctx.font = '700 10px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KAMPUNG ILMU', ax, ay - 25);
      }

      if (decos.includes('deco_pelita')) {
        PELITA_SPOTS.forEach(({ x: lx, y: ly }) => {
          drawSoftShadow(lx, ly + 4, 6, 3);
          pxBox(lx - 3, ly - 16, 6, 18, '#92400e', '#0f172a', 1);
          pxRect(lx - 5, ly - 19, 10, 5, '#facc15');
          if (isLampLit) {
            const flicker = Math.sin(nowSec * 9 + lx) > 0 ? 20 : 16;
            ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
            ctx.fillRect(lx - flicker, ly - 22 - flicker, flicker * 2, flicker * 2);
          }
          pxRect(lx - 3, ly - 25, 6, 6, isLampLit ? '#fef08a' : '#f97316');
        });
      }
    }

    function drawStreetLamps(isLampLit, nowSec) {
      const lampSpr = getReadySprite('lampu_kampung');
      LAMP_POSTS.forEach((lp, idx) => {
        if (lampSpr) {
          const drawH = 74;
          const drawW = Math.round(drawH * (lampSpr.naturalWidth / lampSpr.naturalHeight));
          const drawX = Math.round(lp.x - drawW / 2);
          const drawY = Math.round(lp.y + 4 - drawH);
          drawSoftShadow(lp.x, lp.y + 4, 11, 4);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(lampSpr, drawX, drawY, drawW, drawH);

          if (isLampLit) {
            const lanternX = lp.x;
            const lanternY = drawY + Math.round(drawH * 0.28);
            const flicker = 36 + Math.sin((nowSec || 0) * 7 + idx * 1.3) * 4;
            ctx.save();
            const grad = ctx.createRadialGradient(lanternX, lanternY, 3, lanternX, lanternY, flicker);
            grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
            grad.addColorStop(0.45, 'rgba(251, 191, 36, 0.28)');
            grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(lanternX, lanternY, flicker, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          return;
        }

        drawSoftShadow(lp.x, lp.y + 4, 7, 3);
        pxBox(lp.x - 3, lp.y - 36, 6, 38, '#334155', '#0f172a', 1);
        pxBox(lp.x - 6, lp.y - 44, 12, 10, isLampLit ? '#fef08a' : '#94a3b8', '#0f172a', 2);
        if (isLampLit) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
          ctx.fillRect(lp.x - 28, lp.y - 66, 56, 56);
        }
      });
    }

    function drawNpcSpriteOrFallback(spriteKey, x, y, facing, walkPhase, moving, cfg, nowSec) {
      const sheet = spriteKey && SPRITE_PATHS[`${spriteKey}_sheet`] ? getReadySprite(`${spriteKey}_sheet`) : null;
      const spr = !sheet && spriteKey && SPRITE_PATHS[spriteKey] ? getReadySprite(spriteKey) : null;
      if (sheet) {
        const cols = 4;
        const cw = sheet.naturalWidth / cols;
        const ch = sheet.naturalHeight;
        const colIdx = moving ? Math.floor(walkPhase) % cols : 0;
        const drawH = 56;
        const drawW = Math.round(drawH * (cw / ch));
        const breathe = Math.sin((nowSec || 0) * 2.4 + x * 0.05) * 0.015;
        drawSoftShadow(x, y + 15, 12, 5);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y + 15));
        if (facing < 0) ctx.scale(-1, 1);
        ctx.scale(1, 1 + breathe);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(sheet, colIdx * cw, 0, cw, ch, -Math.round(drawW / 2), -drawH, drawW, drawH);
        ctx.restore();
        if (cfg && cfg.name) {
          ctx.font = '700 11px Fredoka, sans-serif';
          const tw = Math.ceil(ctx.measureText(cfg.name).width) + 14;
          pxBox(x - tw / 2, y - 56, tw, 16, 'rgba(15, 23, 42, 0.9)', '#14b8a6', 1.5);
          ctx.fillStyle = '#facc15';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cfg.name, x, y - 48);
        }
        return;
      }
      if (spr) {
        const breathe = Math.sin((nowSec || 0) * 2.4 + x * 0.05) * 0.015;
        const drawH = 56;
        const drawW = Math.round(drawH * (spr.naturalWidth / spr.naturalHeight));
        drawSoftShadow(x, y + 15, 12, 5);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y + 15));
        if (facing < 0) ctx.scale(-1, 1);
        ctx.scale(1, 1 + breathe);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spr, -Math.round(drawW / 2), -drawH, drawW, drawH);
        ctx.restore();
        if (cfg && cfg.name) {
          ctx.font = '700 11px Fredoka, sans-serif';
          const tw = Math.ceil(ctx.measureText(cfg.name).width) + 14;
          pxBox(x - tw / 2, y - 56, tw, 16, 'rgba(15, 23, 42, 0.9)', '#14b8a6', 1.5);
          ctx.fillStyle = '#facc15';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cfg.name, x, y - 48);
        }
        return;
      }
      drawPixelCharacter(x, y, facing, walkPhase, moving, cfg);
    }

    function drawFlyingBirds(nowSec) {
      const birdSheet = getReadySprite('burung_sheet');
      const birdSpr = SPRITE_PATHS.burung_terbang ? getReadySprite('burung_terbang') : null;
      flyingBirds.forEach((b) => {
        const by = b.y + Math.sin(nowSec * 2.2 + b.phase) * b.amp;
        const dir = b.vx >= 0 ? 1 : -1;
        drawSoftShadow(b.x, by + 44, Math.round(9 * b.scale), 3);

        if (birdSheet) {
          const cols = 4;
          const cw = birdSheet.naturalWidth / cols;
          const ch = birdSheet.naturalHeight;
          const colIdx = Math.floor(nowSec * 9 + b.phase * 2) % cols;
          const drawH = Math.round(28 * b.scale);
          const drawW = Math.round(drawH * (cw / ch));
          ctx.save();
          ctx.translate(Math.round(b.x), Math.round(by));
          if (dir < 0) ctx.scale(-1, 1);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(birdSheet, colIdx * cw, 0, cw, ch, -Math.round(drawW / 2), -Math.round(drawH / 2), drawW, drawH);
          ctx.restore();
          return;
        }

        if (birdSpr) {
          const drawH = Math.round(28 * b.scale);
          const drawW = Math.round(drawH * (birdSpr.naturalWidth / birdSpr.naturalHeight));
          const wingPulse = 1 + Math.sin(nowSec * 10 + b.phase) * 0.12;
          ctx.save();
          ctx.translate(Math.round(b.x), Math.round(by));
          if (dir < 0) ctx.scale(-1, 1);
          ctx.scale(1, wingPulse);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(birdSpr, -Math.round(drawW / 2), -Math.round(drawH / 2), drawW, drawH);
          ctx.restore();
          return;
        }

        const flap = Math.sin(nowSec * 12 + b.phase) > 0 ? -5 : 3;
        const bx = Math.round(b.x);
        const yy = Math.round(by);
        pxBox(bx - 6, yy - 3, 12, 6, '#f8fafc', '#0f172a', 1);
        pxRect(bx - 10, yy - 4 + flap, 7, 4, '#cbd5e1');
        pxRect(bx + 3, yy - 4 + flap, 7, 4, '#cbd5e1');
        pxRect(bx + dir * 6, yy - 1, 4, 2, '#facc15');
      });
    }

    function drawNpcsAndItems(st, phase, nowSec) {
      const showSenjaBubble = phase === 'senja' || phase === 'malam';
      const npcSpriteMap = {
        surau: 'npc_ustazah',
        school: 'npc_cikgu',
        field: 'npc_jurulatih',
        gelanggang: 'npc_pak_long',
        hall: 'npc_penjaga'
      };

      // Tentukan 1 NPC paling hampir dengan pemain supaya dialog Senja tidak bertindih di atas bangunan
      let closestNpcId = null;
      let closestNpcDist = Infinity;
      HOTSPOTS.forEach((h) => {
        if (!h.npc) return;
        const ns = npcStates[h.id];
        const nx = ns ? ns.x : h.x;
        const ny = ns ? ns.y : (h.y - 8);
        const d = Math.hypot(player.x - nx, player.y - ny);
        if (d < closestNpcDist) {
          closestNpcDist = d;
          closestNpcId = h.id;
        }
      });

      HOTSPOTS.forEach((h) => {
        const isNear = nearestInteractable && nearestInteractable.id === h.id;
        ctx.save();
        ctx.fillStyle = isNear ? 'rgba(250, 204, 21, 0.36)' : 'rgba(255, 255, 255, 0.14)';
        ctx.strokeStyle = isNear ? 'rgba(250, 204, 21, 0.85)' : 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(h.x, h.y + 10, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        if (h.npc) {
          const ns = npcStates[h.id];
          const nx = ns ? ns.x : h.x;
          const ny = ns ? ns.y : (h.y - 8);
          const nFacing = ns ? ns.facing : 1;
          const nMoving = ns ? ns.moving : false;
          const nPhase = ns ? ns.phase * 4 : 0;
          drawNpcSpriteOrFallback(npcSpriteMap[h.id], nx, ny, nFacing, nPhase, nMoving, {
            shirtColor: h.npc.color,
            headwear: h.npc.head,
            name: h.npc.name
          }, nowSec);
          if (showSenjaBubble) {
            const isActiveTalker = (h.id === closestNpcId && (closestNpcDist <= 95 || isNear));
            if (isActiveTalker) {
              const msg = phase === 'senja' ? 'Sudah Senja, jom siap pulang!' : 'Sudah Malam, jom tidur di rumah!';
              ctx.font = '700 10px Nunito, sans-serif';
              const bw = Math.ceil(ctx.measureText(msg).width) + 14;
              pxBox(nx - bw / 2, ny - 74, bw, 20, '#fef08a', '#0f172a', 2);
              ctx.fillStyle = '#0f172a';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(msg, nx, ny - 64);
            } else {
              const bob = Math.sin(nowSec * 3.5 + nx * 0.04) > 0 ? -2 : 0;
              pxBox(nx - 10, ny - 72 + bob, 20, 15, 'rgba(254, 240, 138, 0.92)', '#0f172a', 1.5);
              ctx.fillStyle = '#0f172a';
              ctx.font = '700 10px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('💬', nx, ny - 64.5 + bob);
            }
          }
        }
      });

      // NPC Tok Ketua berdiri tetap di pos tengah kampung
      drawNpcSpriteOrFallback('npc_tok_ketua', tokKetua.x, tokKetua.y, tokKetua.facing, 0, false, {
        shirtColor: '#7c3aed',
        headwear: 'songkok',
        moustache: true,
        name: 'Tok Ketua'
      }, nowSec);
      if (!st.tokKetuaClaimed) {
        const bounce = Math.sin(nowSec * 5) > 0 ? -3 : 0;
        pxBox(tokKetua.x - 9, tokKetua.y - 74 + bounce, 18, 18, '#facc15', '#0f172a', 2);
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', tokKetua.x, tokKetua.y - 65 + bounce);
      }

      // Spesies Teroka Alam yang belum dikaji hari ini (sprite sheet 5x2 dengan bayang lembut)
      const activeCritters = getActiveCritters(st);
      const natureSheet = getReadySprite('nature_sheet');
      activeCritters.forEach((c, idx) => {
        const bobY = Math.round(Math.sin(nowSec * 3.2 + idx) * 4);
        const dx = Math.round(Math.cos(nowSec * 1.4 + idx * 2) * 8);
        const cx = Math.round(c.x + dx);
        const cy = Math.round(c.y + bobY);
        if (natureSheet) {
          const [col, row] = NATURE_SPRITE_INDEX[c.id] || [0, 0];
          const cw = natureSheet.naturalWidth / 5;
          const ch = natureSheet.naturalHeight / 2;
          const drawSize = 38;
          drawSoftShadow(cx, Math.round(c.y + 15), 13, 4.5);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(
            natureSheet,
            col * cw, row * ch, cw, ch,
            cx - Math.round(drawSize / 2), cy - Math.round(drawSize / 2), drawSize, drawSize
          );
          ctx.restore();
        } else {
          drawSoftShadow(cx, c.y + 13, 11, 4);
          ctx.font = '23px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(c.emoji, cx, cy);
        }
      });

      // Sampah Kitar Semula yang belum dikutip hari ini (sprite sheet 4x1 dengan bayang lembut)
      const activeLitter = getActiveLitter(st);
      const litterSheet = getReadySprite('litter_sheet');
      activeLitter.forEach((l, idx) => {
        const bob = Math.sin(nowSec * 4 + idx) > 0 ? -2 : 0;
        const lx = Math.round(l.x);
        const ly = Math.round(l.y + bob);
        if (litterSheet) {
          const col = getLitterSpriteCol(l);
          const cw = litterSheet.naturalWidth / 4;
          const ch = litterSheet.naturalHeight;
          const drawSize = 32;
          drawSoftShadow(lx, Math.round(l.y + 13), 12, 4);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(
            litterSheet,
            col * cw, 0, cw, ch,
            lx - Math.round(drawSize / 2), ly - Math.round(drawSize / 2), drawSize, drawSize
          );
          ctx.restore();
        } else {
          drawSoftShadow(lx, l.y + 12, 10, 4);
          ctx.font = '22px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(l.emoji, lx, ly);
        }
      });
    }

    function drawAtmosphereAndFireflies(phase, nowSec) {
      if (phase === 'petang') {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.06)';
        ctx.fillRect(camera.x, camera.y, canvas.width, canvas.height);
      } else if (phase === 'senja') {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.24)';
        ctx.fillRect(camera.x, camera.y, canvas.width, canvas.height);
      } else if (phase === 'malam') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
        ctx.fillRect(camera.x, camera.y, canvas.width, canvas.height);

        stars.forEach((s) => {
          const alpha = 0.4 + 0.55 * Math.abs(Math.sin(nowSec * 2.2 + s.twinkleOffset));
          pxRect(s.x, s.y, s.size, s.size, `rgba(254, 240, 138, ${alpha.toFixed(2)})`);
        });

        fireflies.forEach((f) => {
          const fx = f.baseX + Math.sin(nowSec * 1.1 + f.phase) * 26;
          const fy = f.baseY + Math.cos(nowSec * 0.9 + f.phase) * 18;
          const glow = 0.45 + 0.55 * Math.sin(nowSec * 3.5 + f.phase);
          pxRect(fx, fy, 4, 4, `rgba(250, 204, 21, ${(0.85 * glow).toFixed(2)})`);
        });
      }
    }

    function drawMinimap() {
      const mw = 128;
      const mh = 88;
      const mx = canvas.width - mw - 12;
      const my = 66;
      const sx = mw / WORLD_W;
      const sy = mh / WORLD_H;

      pxBox(mx, my, mw, mh, 'rgba(15, 23, 42, 0.85)', '#14b8a6', 2);
      for (let x = 2; x < mw - 2; x += 4) {
        const wx = (x / mw) * WORLD_W;
        const rTop = riverTopAt(wx) * sy;
        const rH = Math.max(4, (riverBotAt(wx) - riverTopAt(wx)) * sy);
        pxRect(mx + x, my + rTop, 4, rH, '#0284c7');
      }

      BUILDINGS.forEach((b) => {
        pxRect(mx + b.x * sx, my + b.y * sy, Math.max(6, b.w * sx), Math.max(5, b.h * sy), b.roofColor);
      });

      pxBox(mx + tokKetua.x * sx - 2, my + tokKetua.y * sy - 2, 4, 4, '#a855f7', '#ffffff', 1);
      pxBox(mx + player.x * sx - 3, my + player.y * sy - 3, 6, 6, '#facc15', '#0f172a', 1);
    }

    function render(nowSec) {
      resizeCanvas();
      ctx.imageSmoothingEnabled = false;
      const st = stateProvider();
      const phase = st.dayPhase || 'pagi';
      const isLampLit = phase === 'senja' || phase === 'malam';

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

      drawPixelTerrain(nowSec);
      drawKebunMini(st, nowSec);
      drawDecorations(st, isLampLit, nowSec);
      drawPixelBuildings(isLampLit, nowSec);
      drawChickens(nowSec);
      drawNpcsAndItems(st, phase, nowSec);

      // Jejak kosmetik (Kasut Laju / Jejak Pelangi)
      footTrails.forEach((tr) => {
        const alpha = Math.max(0, Math.min(1, tr.life / tr.maxLife)) * 0.72;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = tr.color;
        ctx.beginPath();
        ctx.arc(Math.round(tr.x), Math.round(tr.y), tr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      const equipped = (st && Array.isArray(st.equippedCosmetics)) ? st.equippedCosmetics : [];
      const hasAura = equipped.includes('cos_aura');
      const hasCrown = equipped.includes('cos_crown');

      drawPixelPet((st.avatar && st.avatar.pet) || 'oyen', pet.x, pet.y, pet.phase, pet.facing, pet.moving, nowSec);

      if (hasAura) {
        ctx.save();
        const pulse = 1 + Math.sin(nowSec * 4) * 0.08;
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(Math.round(player.x), Math.round(player.y + 14), 21 * pulse, 8.5 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        ctx.fill();
        ctx.restore();
      }

      const isGirl = st.avatar && st.avatar.gender === 'girl';
      const playerSheet = getReadySprite(isGirl ? 'player_girl_sheet' : 'player_boy_sheet');
      if (playerSheet) {
        const cols = 4;
        const rows = 3;
        const cw = playerSheet.naturalWidth / cols;
        const ch = playerSheet.naturalHeight / rows;
        const rowMap = { down: 0, up: 1, right: 2, left: 2 };
        const rowIdx = rowMap[player.dir] !== undefined ? rowMap[player.dir] : 0;
        const colIdx = player.moving ? Math.floor(player.walkPhase) % cols : 0;
        const drawH = 54;
        const drawW = Math.round(drawH * (cw / ch));
        const breathe = player.moving ? 0 : Math.sin(nowSec * 2.8) * 0.015;
        drawSoftShadow(player.x, player.y + 15, 12, 5);
        ctx.save();
        ctx.translate(Math.round(player.x), Math.round(player.y + 15));
        if (player.dir === 'left') ctx.scale(-1, 1);
        ctx.scale(1, 1 + breathe);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(playerSheet, colIdx * cw, rowIdx * ch, cw, ch, -Math.round(drawW / 2), -drawH, drawW, drawH);
        ctx.restore();
      } else {
        drawPixelCharacter(
          player.x,
          player.y,
          player.facing,
          player.walkPhase,
          player.moving,
          Object.assign({}, st.avatar || {}, { name: '' })
        );
      }

      if (hasAura) {
        for (let si = 0; si < 5; si++) {
          const ang = nowSec * 2.4 + (si * Math.PI * 2) / 5;
          const sx = Math.round(player.x + Math.cos(ang) * 23);
          const sy = Math.round(player.y - 12 + Math.sin(ang) * 14);
          pxBox(sx - 2, sy - 2, 4, 4, '#fef08a', '#b45309', 1);
        }
      }

      if (hasCrown) {
        const hover = Math.round(Math.sin(nowSec * 3.5) * 1.5);
        const cx = Math.round(player.x);
        const cy = Math.round(player.y - 45 + hover);
        pxBox(cx - 8, cy, 16, 6, '#facc15', '#78350f', 1.5);
        pxRect(cx - 8, cy - 4, 4, 4, '#facc15');
        pxRect(cx - 2, cy - 5, 4, 5, '#fef08a');
        pxRect(cx + 4, cy - 4, 4, 4, '#facc15');
        pxRect(cx - 1, cy + 2, 2, 2, '#ef4444');
      }

      const pName = (st.avatar && st.avatar.name) || '';
      if (pName) {
        const labelOffset = hasCrown ? 69 : 62;
        ctx.font = '700 11px Fredoka, sans-serif';
        const tw = Math.ceil(ctx.measureText(pName).width) + 14;
        pxBox(player.x - tw / 2, player.y - labelOffset, tw, 16, 'rgba(15, 23, 42, 0.9)', '#14b8a6', 1.5);
        ctx.fillStyle = '#facc15';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pName, player.x, player.y - labelOffset + 8);
      }
      drawStreetLamps(isLampLit, nowSec);
      drawFlyingBirds(nowSec);
      drawAtmosphereAndFireflies(phase, nowSec);

      ctx.restore();

      if (canvas.width >= 520) {
        drawMinimap();
      }
    }

    function loop(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const nowSec = ts / 1000;

      update(dt);
      render(nowSec);
      requestAnimationFrame(loop);
    }

    function start() {
      if (running) return;
      running = true;
      resizeCanvas();
      requestAnimationFrame(loop);
    }

    return {
      start,
      setStateProvider,
      setModalOpen,
      setDpad,
      triggerInteraction,
      resetPlayerToHome
    };
  }

  global.CQWorld = {
    createEngine
  };
})(window);
