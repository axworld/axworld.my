(function (global) {
  'use strict';

  const WORLD_W = 1600;
  const WORLD_H = 1100;

  // Bangunan pepejal (AABB collision)
  const BUILDINGS = [
    { id: 'home', x: 130, y: 120, w: 220, h: 150, roofColor: '#b45309', wallColor: '#fef3c7', label: 'Rumah & Katil', icon: '🏠' },
    { id: 'surau', x: 520, y: 115, w: 230, h: 155, roofColor: '#0d9488', wallColor: '#ecfeff', label: 'Surau Kampung', icon: '🕌' },
    { id: 'school', x: 920, y: 115, w: 250, h: 160, roofColor: '#2563eb', wallColor: '#eff6ff', label: 'Sekolah Ilmu', icon: '🏫' },
    { id: 'hall', x: 1280, y: 125, w: 220, h: 155, roofColor: '#ca8a04', wallColor: '#fefce8', label: 'Dewan Trofi & Kedai', icon: '🏆' },
    { id: 'art', x: 140, y: 690, w: 200, h: 140, roofColor: '#7c3aed', wallColor: '#f5f3ff', label: 'Pondok Seni', icon: '🎨' }
  ];

  // Zon Interaksi NPC / Lokasi
  const HOTSPOTS = [
    { id: 'home', type: 'location', x: 240, y: 310, r: 58, label: 'Katil Rumah (Tidur & Simpan)', btnText: '🛏️ Tidur / Rehat', icon: '🛏️' },
    { id: 'surau', type: 'location', x: 635, y: 315, r: 62, label: 'Surau • Ustazah Aminah', btnText: '🕌 Jumpa Ustazah', icon: '🕌', npc: { name: 'Ustazah', color: '#14b8a6', head: 'tudung' } },
    { id: 'school', type: 'location', x: 1045, y: 320, r: 64, label: 'Sekolah Ilmu • Cikgu Amir', btnText: '📚 Masuk Kelas', icon: '📚', npc: { name: 'Cikgu', color: '#2563eb', head: 'kopiah' } },
    { id: 'hall', type: 'location', x: 1390, y: 320, r: 62, label: 'Dewan Trofi & Kedai Hiasan', btnText: '🏆 Masuk Dewan', icon: '🏆', npc: { name: 'Penjaga', color: '#eab308', head: 'topi' } },
    { id: 'art', type: 'location', x: 240, y: 870, r: 60, label: 'Pondok Seni • Lakaran Jawi', btnText: '✍️ Lukis & Trace', icon: '✍️' },
    { id: 'field', type: 'location', x: 690, y: 855, r: 72, label: 'Padang Cergas • Jurulatih', btnText: '🏃 Misi 60 Saat', icon: '🏃', npc: { name: 'Jurulatih', color: '#ef4444', head: 'topi' } },
    { id: 'garden', type: 'location', x: 1290, y: 785, r: 68, label: 'Kebun Mini • Siram Pokok', btnText: '🌱 Siram Kebun', icon: '🌱' }
  ];

  // Sungai & 2 Jambatan Kayu
  const RIVER_Y = 515;
  const RIVER_H = 92;
  const BRIDGES = [
    { x: 335, w: 125 },
    { x: 1020, w: 130 }
  ];

  const LAMP_POSTS = [
    { x: 375, y: 325 },
    { x: 790, y: 330 },
    { x: 1215, y: 330 },
    { x: 385, y: 690 },
    { x: 895, y: 705 },
    { x: 1170, y: 700 }
  ];

  const PELITA_SPOTS = [
    { x: 200, y: 335 },
    { x: 280, y: 335 },
    { x: 585, y: 335 },
    { x: 685, y: 335 },
    { x: 335, y: 505 },
    { x: 460, y: 505 },
    { x: 1020, y: 505 },
    { x: 1150, y: 505 }
  ];

  function createEngine(canvas, callbacks) {
    const ctx = canvas.getContext('2d');
    const cb = callbacks || {};

    const keys = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    const dpad = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    const player = {
      x: 240,
      y: 350,
      r: 16,
      speed: 225,
      facing: 1,
      walkPhase: 0,
      moving: false
    };

    const pet = {
      x: 205,
      y: 355,
      phase: 0
    };

    const camera = {
      x: 0,
      y: 0
    };

    // Kunang-kunang malam & bintang
    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 193) % 1560) + 20,
      y: ((i * 97) % 1040) + 20,
      twinkleOffset: i * 0.7,
      size: (i % 3) + 1.2
    }));

    const fireflies = Array.from({ length: 22 }, (_, i) => ({
      baseX: ((i * 227) % 1480) + 60,
      baseY: ((i * 139) % 980) + 60,
      phase: i * 1.1
    }));

    let stateProvider = () => ({
      avatar: { name: 'Juara Cilik', gender: 'boy', headwear: 'kopiah', shirtColor: '#2563eb', pet: 'cat' },
      purchasedDecorations: [],
      collectedCritters: [],
      recycledLitter: [],
      gardenWaterCount: 0,
      dayPhase: 'pagi'
    });

    let nearestInteractable = null;
    let modalOpen = false;
    let running = false;
    let lastTs = 0;

    function setStateProvider(fn) {
      stateProvider = fn;
    }

    function setModalOpen(flag) {
      modalOpen = Boolean(flag);
      if (modalOpen) {
        keys.up = keys.down = keys.left = keys.right = false;
        dpad.up = dpad.down = dpad.left = dpad.right = false;
      }
    }

    function setDpad(dir, active) {
      if (Object.prototype.hasOwnProperty.call(dpad, dir)) {
        dpad[dir] = Boolean(active);
      }
    }

    function resetPlayerToHome() {
      player.x = 240;
      player.y = 350;
      pet.x = 205;
      pet.y = 355;
    }

    function isBlocked(nx, ny, radius) {
      if (nx - radius < 24 || nx + radius > WORLD_W - 24) return true;
      if (ny - radius < 24 || ny + radius > WORLD_H - 24) return true;

      // Sungai kecuali di atas jambatan kayu
      if (ny + radius > RIVER_Y + 6 && ny - radius < RIVER_Y + RIVER_H - 6) {
        const onBridge = BRIDGES.some((b) => nx >= b.x + 12 && nx <= b.x + b.w - 12);
        if (!onBridge) return true;
      }

      // Bangunan
      for (let i = 0; i < BUILDINGS.length; i++) {
        const b = BUILDINGS[i];
        if (
          nx + radius > b.x + 8 &&
          nx - radius < b.x + b.w - 8 &&
          ny + radius > b.y + 18 &&
          ny - radius < b.y + b.h
        ) {
          return true;
        }
      }
      return false;
    }

    function findNearestInteractable(st) {
      let best = null;
      let bestDist = Infinity;

      // 1. Lokasi & NPC utama
      for (let i = 0; i < HOTSPOTS.length; i++) {
        const h = HOTSPOTS[i];
        const d = Math.hypot(player.x - h.x, player.y - h.y);
        if (d <= h.r && d < bestDist) {
          bestDist = d;
          best = h;
        }
      }

      // 2. Pengesan Alam (Critters)
      const critters = (global.CQData && global.CQData.NATURE_CRITTERS) || [];
      for (let i = 0; i < critters.length; i++) {
        const c = critters[i];
        const d = Math.hypot(player.x - c.x, player.y - c.y);
        if (d <= 54 && d < bestDist) {
          bestDist = d;
          best = {
            id: c.id,
            type: 'critter',
            data: c,
            x: c.x,
            y: c.y,
            label: `${c.emoji} ${c.name}`,
            btnText: `${c.emoji} Kenali Haiwan`
          };
        }
      }

      // 3. Sampah Kitar Semula (yang belum dikutip hari ini)
      const recycled = (st && st.recycledLitter) || [];
      const litter = (global.CQData && global.CQData.LITTER_POOL) || [];
      for (let i = 0; i < litter.length; i++) {
        const l = litter[i];
        if (recycled.includes(l.id)) continue;
        const d = Math.hypot(player.x - l.x, player.y - l.y);
        if (d <= 54 && d < bestDist) {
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

    // Sokongan klik / sentuh terus atas haiwan atau sampah di kanvas
    canvas.addEventListener('pointerdown', (ev) => {
      if (modalOpen) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const wx = ((ev.clientX - rect.left) / rect.width) * canvas.width + camera.x;
      const wy = ((ev.clientY - rect.top) / rect.height) * canvas.height + camera.y;
      const st = stateProvider();

      const critters = (global.CQData && global.CQData.NATURE_CRITTERS) || [];
      for (let i = 0; i < critters.length; i++) {
        const c = critters[i];
        if (Math.hypot(wx - c.x, wy - c.y) <= 34) {
          if (typeof cb.onInteract === 'function') {
            cb.onInteract({ id: c.id, type: 'critter', data: c, x: c.x, y: c.y });
          }
          return;
        }
      }

      const recycled = (st && st.recycledLitter) || [];
      const litter = (global.CQData && global.CQData.LITTER_POOL) || [];
      for (let i = 0; i < litter.length; i++) {
        const l = litter[i];
        if (recycled.includes(l.id)) continue;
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

    // Kawalan Papan Kekunci (Arrow / WASD + Space / Enter / E)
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
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const targetW = Math.max(320, Math.min(WORLD_W, Math.round(rect.width)));
      const targetH = Math.max(240, Math.min(WORLD_H, Math.round(rect.height)));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }

    window.addEventListener('resize', resizeCanvas);

    function update(dt, nowSec) {
      const st = stateProvider();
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
        const vx = (dx / len) * player.speed * dt;
        const vy = (dy / len) * player.speed * dt;
        if (dx !== 0) player.facing = dx > 0 ? 1 : -1;

        if (!isBlocked(player.x + vx, player.y, player.r)) {
          player.x += vx;
        }
        if (!isBlocked(player.x, player.y + vy, player.r)) {
          player.y += vy;
        }
        player.moving = true;
        player.walkPhase += dt * 11;
      } else {
        player.moving = false;
      }

      // Haiwan Peneman (Pet) mengikut di belakang pemain
      const targetPetX = player.x - player.facing * 32;
      const targetPetY = player.y + 12;
      const pdx = targetPetX - pet.x;
      const pdy = targetPetY - pet.y;
      const pdist = Math.hypot(pdx, pdy);
      if (pdist > 4) {
        const followStep = Math.min(pdist, 195 * dt);
        pet.x += (pdx / pdist) * followStep;
        pet.y += (pdy / pdist) * followStep;
        pet.phase += dt * 10;
      }

      // Kamera mengekori pemain secara lancar
      const targetCamX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
      const targetCamY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));
      camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);
      camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8);

      const prevId = nearestInteractable ? nearestInteractable.id : null;
      nearestInteractable = findNearestInteractable(st);
      const nextId = nearestInteractable ? nearestInteractable.id : null;
      if (prevId !== nextId && typeof cb.onNearestChange === 'function') {
        cb.onNearestChange(nearestInteractable);
      }

      // Pastikan nowSec digunakan untuk animasi ringan
      void nowSec;
    }

    // =================================================================
    // LUKISAN PETA KAMPUNG ILMU
    // =================================================================
    function drawRoundedRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function drawCharacterSprite(x, y, facing, walkPhase, moving, cfg) {
      const bob = moving ? Math.abs(Math.sin(walkPhase)) * 3.5 : 0;
      ctx.save();
      ctx.translate(x, y - bob);

      // Bayang-bayang
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 17 + bob, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Kaki
      const legSwing = moving ? Math.sin(walkPhase) * 4 : 0;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-7, 7 + legSwing * 0.4, 5, 10);
      ctx.fillRect(2, 7 - legSwing * 0.4, 5, 10);

      // Badan / Baju
      ctx.fillStyle = cfg.shirtColor || '#2563eb';
      drawRoundedRect(-11, -7, 22, 16, 6);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Tudung (jika dipilih, menutup bahu & kepala)
      if (cfg.headwear === 'tudung') {
        ctx.fillStyle = '#14b8a6';
        ctx.beginPath();
        ctx.arc(0, -14, 14, Math.PI * 0.9, Math.PI * 2.1);
        ctx.lineTo(13, 3);
        ctx.quadraticCurveTo(0, 7, -13, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Kepala / Muka
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -14, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Mata
      const eyeOffset = facing * 2;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-3.5 + eyeOffset, -15, 1.8, 0, Math.PI * 2);
      ctx.arc(3.5 + eyeOffset, -15, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Senyuman
      ctx.beginPath();
      ctx.arc(eyeOffset, -12, 3.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Aksesori Kepala
      if (cfg.headwear === 'kopiah') {
        ctx.fillStyle = '#f8fafc';
        drawRoundedRect(-10, -28, 20, 8, 3);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (cfg.headwear === 'topi') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -19, 11.5, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#eab308';
        ctx.fillRect(facing > 0 ? -2 : -15, -20, 17, 4);
      }

      // Tag nama
      if (cfg.name) {
        ctx.font = '700 11px Nunito, sans-serif';
        const w = ctx.measureText(cfg.name).width + 12;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        drawRoundedRect(-w / 2, -46, w, 17, 7);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cfg.name, 0, -37.5);
      }

      ctx.restore();
    }

    function drawPetSprite(petType, x, y, phase, nowSec) {
      ctx.save();
      if (petType === 'bird') {
        const hover = Math.sin(nowSec * 5 + phase) * 4;
        ctx.translate(x, y - 14 + hover);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Sayap
        const flap = Math.sin(nowSec * 14) * 5;
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(-2, -2);
        ctx.lineTo(-10, -8 + flap);
        ctx.lineTo(2, 2);
        ctx.closePath();
        ctx.fill();
        // Paruh
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(8, -2);
        ctx.lineTo(14, 0);
        ctx.lineTo(8, 2);
        ctx.closePath();
        ctx.fill();
      } else {
        // Kucing comel
        const hop = Math.abs(Math.sin(phase)) * 2.5;
        ctx.translate(x, y - hop);
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Telinga kucing
        ctx.beginPath();
        ctx.moveTo(-8, -4); ctx.lineTo(-10, -13); ctx.lineTo(-2, -8);
        ctx.moveTo(8, -4); ctx.lineTo(10, -13); ctx.lineTo(2, -8);
        ctx.fill();
        ctx.stroke();
        // Mata
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4, -2, 2, 2);
        ctx.fillRect(2, -2, 2, 2);
      }
      ctx.restore();
    }

    function drawTreesAndTerrain(nowSec) {
      // Rumput latar kampung
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Corak padang rumput ceria
      ctx.fillStyle = '#348e38';
      for (let gx = 40; gx < WORLD_W; gx += 120) {
        for (let gy = 40; gy < WORLD_H; gy += 110) {
          ctx.beginPath();
          ctx.ellipse(gx + (gy % 40), gy, 24, 10, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Laluan kampung berbatu/pasir
      ctx.fillStyle = '#e7c98f';
      drawRoundedRect(140, 295, 1320, 62, 24);
      ctx.fill();
      drawRoundedRect(365, 315, 70, 560, 20);
      ctx.fill();
      drawRoundedRect(1050, 315, 72, 480, 20);
      ctx.fill();
      drawRoundedRect(200, 825, 1140, 58, 22);
      ctx.fill();

      // Garisan tepi laluan
      ctx.strokeStyle = '#caa363';
      ctx.lineWidth = 3;
      drawRoundedRect(140, 295, 1320, 62, 24);
      ctx.stroke();

      // Padang Cergas (kawasan sukan hijau terang & garisan trek)
      ctx.fillStyle = '#16a34a';
      drawRoundedRect(510, 740, 370, 240, 48);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(695, 748);
      ctx.lineTo(695, 972);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(695, 860, 36, 0, Math.PI * 2);
      ctx.stroke();

      // Sungai Kampung + Ombak Animasi
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, RIVER_Y, WORLD_W, RIVER_H);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, RIVER_Y, WORLD_W, 12);
      ctx.fillRect(0, RIVER_Y + RIVER_H - 10, WORLD_W, 10);

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 2.5;
      for (let wx = 0; wx < WORLD_W; wx += 90) {
        const shift = (nowSec * 35) % 90;
        const rx = wx + shift;
        ctx.beginPath();
        ctx.moveTo(rx, RIVER_Y + 34);
        ctx.quadraticCurveTo(rx + 22, RIVER_Y + 26, rx + 44, RIVER_Y + 34);
        ctx.moveTo(rx + 18, RIVER_Y + 62);
        ctx.quadraticCurveTo(rx + 40, RIVER_Y + 70, rx + 62, RIVER_Y + 62);
        ctx.stroke();
      }

      // 2 Jambatan Kayu
      BRIDGES.forEach((b) => {
        ctx.fillStyle = '#92400e';
        drawRoundedRect(b.x, RIVER_Y - 12, b.w, RIVER_H + 24, 10);
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        for (let py = RIVER_Y - 2; py < RIVER_Y + RIVER_H + 6; py += 14) {
          ctx.beginPath();
          ctx.moveTo(b.x + 6, py);
          ctx.lineTo(b.x + b.w - 6, py);
          ctx.stroke();
        }
        // Pagar jambatan
        ctx.fillStyle = '#78350f';
        ctx.fillRect(b.x, RIVER_Y - 12, 8, RIVER_H + 24);
        ctx.fillRect(b.x + b.w - 8, RIVER_Y - 12, 8, RIVER_H + 24);
      });

      // Pokok-pokok Kelapa / Kampung di pinggir peta
      const treeSpots = [
        [68, 95], [440, 120], [835, 115], [1225, 110], [1535, 120],
        [75, 420], [1525, 440], [72, 690], [450, 995], [960, 990], [1525, 970]
      ];
      treeSpots.forEach(([tx, ty]) => {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tx - 6, ty + 8, 12, 32);
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(tx, ty, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(tx - 7, ty - 6, 17, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawKebunMini(st) {
      const gx = 1190;
      const gy = 720;
      const gw = 250;
      const gh = 165;

      // Pagar kebun
      ctx.fillStyle = '#78350f';
      drawRoundedRect(gx, gy, gw, gh, 16);
      ctx.fill();
      ctx.fillStyle = '#5c4033';
      drawRoundedRect(gx + 12, gy + 12, gw - 24, gh - 24, 10);
      ctx.fill();

      const waterCount = (st && st.gardenWaterCount) || 0;
      const stage = Math.min(4, waterCount); // 0..4 peringkat tumbesaran

      // 3 batas tanaman
      for (let i = 0; i < 3; i++) {
        const px = gx + 54 + i * 70;
        const py = gy + 92;

        ctx.fillStyle = '#3e2723';
        drawRoundedRect(px - 22, py + 12, 44, 18, 6);
        ctx.fill();

        // Batang & daun membesar mengikut jumlah siraman
        const stemH = 12 + stage * 11;
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(px, py + 12);
        ctx.lineTo(px, py + 12 - stemH);
        ctx.stroke();

        const leafSize = 6 + stage * 3.2;
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(px - 10, py + 10 - stemH * 0.65, leafSize, leafSize * 0.55, -0.4, 0, Math.PI * 2);
        ctx.ellipse(px + 10, py + 10 - stemH * 0.65, leafSize, leafSize * 0.55, 0.4, 0, Math.PI * 2);
        ctx.fill();

        if (stage >= 3) {
          ctx.fillStyle = i === 1 ? '#facc15' : '#fb7185';
          ctx.beginPath();
          ctx.arc(px, py + 10 - stemH, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        if (stage >= 4) {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(px - 7, py + 6 - stemH * 0.4, 4.5, 0, Math.PI * 2);
          ctx.arc(px + 7, py + 6 - stemH * 0.4, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Papan tanda kebun
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      drawRoundedRect(gx + 46, gy - 16, 158, 24, 8);
      ctx.fill();
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 12px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🌱 Kebun Mini (Tahap ${stage}/4)`, gx + gw / 2, gy - 4);
    }

    function drawBuildings(isNightOrSenja) {
      BUILDINGS.forEach((b) => {
        // Bayang bangunan
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        drawRoundedRect(b.x + 8, b.y + 14, b.w, b.h, 14);
        ctx.fill();

        // Dinding
        ctx.fillStyle = b.wallColor;
        drawRoundedRect(b.x, b.y + 38, b.w, b.h - 38, 12);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Bumbung atau Kubah Surau
        if (b.id === 'surau') {
          ctx.fillStyle = b.roofColor;
          ctx.beginPath();
          ctx.moveTo(b.x - 10, b.y + 46);
          ctx.lineTo(b.x + b.w / 2, b.y + 6);
          ctx.lineTo(b.x + b.w + 10, b.y + 46);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Kubah kecil
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(b.x + b.w / 2, b.y + 12, 20, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = b.roofColor;
          ctx.beginPath();
          ctx.moveTo(b.x - 12, b.y + 46);
          ctx.lineTo(b.x + 26, b.y);
          ctx.lineTo(b.x + b.w - 26, b.y);
          ctx.lineTo(b.x + b.w + 12, b.y + 46);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Pintu
        ctx.fillStyle = '#78350f';
        drawRoundedRect(b.x + b.w / 2 - 20, b.y + b.h - 52, 40, 52, 6);
        ctx.fill();
        ctx.stroke();

        // Tingkap bercahaya waktu malam/senja
        const winColor = isNightOrSenja ? '#fde047' : '#bae6fd';
        ctx.fillStyle = winColor;
        drawRoundedRect(b.x + 22, b.y + 68, 34, 30, 6);
        ctx.fill();
        ctx.stroke();
        drawRoundedRect(b.x + b.w - 56, b.y + 68, 34, 30, 6);
        ctx.fill();
        ctx.stroke();

        // Katil kelihatan di beranda Rumah Sendiri
        if (b.id === 'home') {
          ctx.fillStyle = '#ef4444';
          drawRoundedRect(b.x + b.w - 64, b.y + b.h - 32, 46, 22, 5);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(b.x + b.w - 60, b.y + b.h - 29, 13, 14);
        }

        // Papan nama bangunan
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        drawRoundedRect(b.x + 12, b.y + b.h - 8, b.w - 24, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.font = '700 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${b.icon} ${b.label}`, b.x + b.w / 2, b.y + b.h + 4);
      });
    }

    function drawDecorations(st, isLampLit, nowSec) {
      const decos = (st && st.purchasedDecorations) || [];

      // 1. Taman Pokok Bunga
      if (decos.includes('deco_flowers')) {
        const beds = [[155, 290], [315, 290], [540, 290], [720, 290], [955, 295], [1140, 295]];
        beds.forEach(([fx, fy]) => {
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.ellipse(fx, fy, 18, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          const colors = ['#f43f5e', '#facc15', '#c084fc'];
          colors.forEach((col, ci) => {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(fx - 9 + ci * 9, fy - 2 + (ci % 2) * 3, 4.2, 0, Math.PI * 2);
            ctx.fill();
          });
        });
      }

      // 2. Kolam Ikan Teratai (tepi Rumah)
      if (decos.includes('deco_pond')) {
        const px = 420;
        const py = 220;
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(px, py, 56, 36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.ellipse(px, py, 48, 29, 0, 0, Math.PI * 2);
        ctx.fill();
        // Teratai
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(px - 18, py - 8, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(px - 18, py - 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Ikan berenang
        const fishX = px + Math.cos(nowSec * 1.8) * 20;
        const fishY = py + Math.sin(nowSec * 1.8) * 10;
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(fishX, fishY, 6.5, 3.5, nowSec * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Wakaf Rehat Teduh (berhampiran Kebun)
      if (decos.includes('deco_gazebo')) {
        const wx = 1090;
        const wy = 755;
        ctx.fillStyle = '#92400e';
        ctx.fillRect(wx - 28, wy, 56, 40);
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(wx - 38, wy + 8);
        ctx.lineTo(wx, wy - 24);
        ctx.lineTo(wx + 38, wy + 8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 4. Gerbang Kampung Ilmu (atas jambatan utama)
      if (decos.includes('deco_arch')) {
        const ax = 1085;
        const ay = RIVER_Y + 6;
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(ax - 55, ay + 40);
        ctx.lineTo(ax - 55, ay - 22);
        ctx.quadraticCurveTo(ax, ay - 46, ax + 55, ay - 22);
        ctx.lineTo(ax + 55, ay + 40);
        ctx.stroke();
        ctx.fillStyle = '#2563eb';
        drawRoundedRect(ax - 52, ay - 36, 104, 20, 7);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.font = '700 10px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KAMPUNG ILMU', ax, ay - 26);
      }

      // 5. Lampu Pelita Kampung
      if (decos.includes('deco_pelita')) {
        PELITA_SPOTS.forEach(({ x: lx, y: ly }) => {
          ctx.fillStyle = '#92400e';
          ctx.fillRect(lx - 2.5, ly - 16, 5, 18);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(lx - 5, ly - 19, 10, 5);
          if (isLampLit) {
            const flicker = 24 + Math.sin(nowSec * 9 + lx) * 4;
            const grad = ctx.createRadialGradient(lx, ly - 22, 2, lx, ly - 22, flicker);
            grad.addColorStop(0, 'rgba(253, 224, 71, 0.92)');
            grad.addColorStop(0.5, 'rgba(251, 146, 60, 0.45)');
            grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(lx, ly - 22, flicker, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = isLampLit ? '#fef08a' : '#f97316';
          ctx.beginPath();
          ctx.arc(lx, ly - 22, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    function drawStreetLamps(isLampLit) {
      LAMP_POSTS.forEach((lp) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(lp.x - 3, lp.y - 36, 6, 38);
        ctx.fillStyle = isLampLit ? '#fef08a' : '#94a3b8';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y - 38, 7, 0, Math.PI * 2);
        ctx.fill();
        if (isLampLit) {
          const grad = ctx.createRadialGradient(lp.x, lp.y - 38, 4, lp.x, lp.y - 38, 52);
          grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
          grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(lp.x, lp.y - 38, 52, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    function drawNpcsAndItems(st, phase, nowSec) {
      const showSenjaBubble = phase === 'senja' || phase === 'malam';

      // NPC & Pad Interaksi
      HOTSPOTS.forEach((h) => {
        const isNear = nearestInteractable && nearestInteractable.id === h.id;
        ctx.save();
        ctx.strokeStyle = isNear ? '#facc15' : 'rgba(20, 184, 166, 0.6)';
        ctx.lineWidth = isNear ? 3.5 : 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.ellipse(h.x, h.y + 8, 22, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (h.npc) {
          drawCharacterSprite(h.x, h.y - 8, 1, 0, false, {
            shirtColor: h.npc.color,
            headwear: h.npc.head,
            name: h.npc.name
          });
          if (showSenjaBubble) {
            ctx.save();
            const msg = phase === 'senja' ? 'Sudah Senja, jom siap pulang!' : 'Sudah Malam, jom tidur di rumah!';
            ctx.font = '700 10px Nunito, sans-serif';
            const bw = ctx.measureText(msg).width + 14;
            ctx.fillStyle = 'rgba(250, 204, 21, 0.95)';
            drawRoundedRect(h.x - bw / 2, h.y - 76, bw, 22, 8);
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(msg, h.x, h.y - 65);
            ctx.restore();
          }
        }
      });

      // Pengesan Alam (Critters)
      const collected = (st && st.collectedCritters) || [];
      const critters = (global.CQData && global.CQData.NATURE_CRITTERS) || [];
      critters.forEach((c, idx) => {
        const bobY = Math.sin(nowSec * 3.2 + idx) * 4;
        const dx = Math.cos(nowSec * 1.4 + idx * 2) * 8;
        const found = collected.includes(c.id);

        ctx.save();
        ctx.translate(c.x + dx, c.y + bobY);
        ctx.fillStyle = found ? 'rgba(20, 184, 166, 0.25)' : 'rgba(250, 204, 21, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '24px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.emoji, 0, 1);
        ctx.restore();
      });

      // Sampah Kitar Semula
      const recycled = (st && st.recycledLitter) || [];
      const litter = (global.CQData && global.CQData.LITTER_POOL) || [];
      litter.forEach((l, idx) => {
        if (recycled.includes(l.id)) return;
        const pulse = 1 + Math.sin(nowSec * 4 + idx) * 0.08;
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '21px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(l.emoji, 0, 1);
        ctx.restore();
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

        // Bintang berkelipan
        stars.forEach((s) => {
          const alpha = 0.4 + 0.55 * Math.abs(Math.sin(nowSec * 2.2 + s.twinkleOffset));
          ctx.fillStyle = `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        });

        // Kunang-kunang bercahaya
        fireflies.forEach((f) => {
          const fx = f.baseX + Math.sin(nowSec * 1.1 + f.phase) * 26;
          const fy = f.baseY + Math.cos(nowSec * 0.9 + f.phase) * 18;
          const glow = 0.45 + 0.55 * Math.sin(nowSec * 3.5 + f.phase);
          ctx.fillStyle = `rgba(250, 204, 21, ${(0.8 * glow).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    function drawMinimap() {
      const mw = 132;
      const mh = 90;
      const mx = canvas.width - mw - 12;
      const my = 66;
      const sx = mw / WORLD_W;
      const sy = mh / WORLD_H;

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      drawRoundedRect(mx, my, mw, mh, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sungai di minimap
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(mx + 2, my + RIVER_Y * sy, mw - 4, Math.max(4, RIVER_H * sy));

      // Bangunan di minimap
      BUILDINGS.forEach((b) => {
        ctx.fillStyle = b.roofColor;
        ctx.fillRect(mx + b.x * sx, my + b.y * sy, Math.max(6, b.w * sx), Math.max(5, b.h * sy));
      });

      // Pemain di minimap
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(mx + player.x * sx, my + player.y * sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function render(nowSec) {
      resizeCanvas();
      const st = stateProvider();
      const phase = st.dayPhase || 'pagi';
      const isLampLit = phase === 'senja' || phase === 'malam';

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

      drawTreesAndTerrain(nowSec);
      drawKebunMini(st);
      drawDecorations(st, isLampLit, nowSec);
      drawBuildings(isLampLit);
      drawNpcsAndItems(st, phase, nowSec);
      drawPetSprite((st.avatar && st.avatar.pet) || 'cat', pet.x, pet.y, pet.phase, nowSec);
      drawCharacterSprite(
        player.x,
        player.y,
        player.facing,
        player.walkPhase,
        player.moving,
        st.avatar || {}
      );
      drawStreetLamps(isLampLit);
      drawAtmosphereAndFireflies(phase, nowSec);

      ctx.restore();

      // Minimap di sudut kanan atas di bawah HUD terapung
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

      update(dt, nowSec);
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
