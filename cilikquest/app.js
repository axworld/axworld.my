(function () {
  'use strict';

  const STORE_KEY = 'cilikquest_v3_store';
  const LEGACY_KEY = 'cilikquest_v2_state';
  const AI_DAILY_CACHE_PREFIX = 'cilikquest_ai_daily_v1_';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 58;
  const Data = window.CQData;

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function normalizePetId(pet) {
    if (pet === 'bird' || pet === 'capybara') return 'capybara';
    return 'oyen';
  }

  function defaultDailyMetrics() {
    return { recycled: 0, schoolCorrect: 0, nature: 0, surau: 0, art: 0, field: 0, garden: 0 };
  }

  function createDefaultShared() {
    return {
      soundEnabled: true,
      parentPin: '1234',
      screenTimeLimitMins: 20,
      hardLockOnTimeout: false,
      prayerZone: 'SGR01',
      prayerReminderEnabled: true,
      prayerPinOnly: false,
      coupons: Data.DEFAULT_COUPONS.map((c) => Object.assign({}, c))
    };
  }

  function createDefaultSlotState(slotNum) {
    const limitMins = 20;
    return {
      version: 3,
      avatarCreated: false,
      avatar: {
        name: slotNum ? `Adik ${slotNum}` : 'Juara Cilik',
        age: 8,
        gender: 'boy',
        headwear: 'kopiah',
        shirtColor: '#2563eb',
        pet: 'oyen'
      },
      xp: 0,
      spentXp: 0,
      gameDay: 1,
      checkInDays: [],
      lastMood: 'happy',
      dailyDate: getTodayKey(),
      sessionDate: getTodayKey(),
      sessionRemainingSec: limitMins * 60,
      gameDayElapsedSec: 0,
      surauCompletedCount: 0,
      schoolCompletedRounds: 0,
      completedTracingIds: [],
      completedFieldCount: 0,
      gardenWaterCount: 0,
      lastGardenWaterDay: 0,
      collectedCritters: [],
      studiedNatureToday: [],
      recycledLitter: [],
      totalRecycledCount: 0,
      tokKetuaClaimedDay: 0,
      dailyMetrics: defaultDailyMetrics(),
      notifiedPrayersToday: [],
      tradisiWins: 0,
      purchasedDecorations: [],
      purchasedCosmetics: [],
      equippedCosmetics: [],
      unlockedTrophies: [],
      redeemedHistory: []
    };
  }

  function sanitizeSlotState(parsed, shared) {
    const def = createDefaultSlotState();
    if (!parsed || typeof parsed !== 'object') return def;
    const merged = Object.assign({}, def, parsed);
    const av = Object.assign({}, def.avatar, parsed.avatar || {});
    av.age = Data.normalizeAge(av.age);
    av.pet = normalizePetId(av.pet);
    av.gender = av.gender === 'girl' ? 'girl' : 'boy';
    merged.avatar = av;
    if (!Array.isArray(merged.checkInDays)) merged.checkInDays = [];
    if (!Array.isArray(merged.completedTracingIds)) merged.completedTracingIds = [];
    if (!Array.isArray(merged.collectedCritters)) merged.collectedCritters = [];
    if (!Array.isArray(merged.studiedNatureToday)) merged.studiedNatureToday = [];
    if (!Array.isArray(merged.recycledLitter)) merged.recycledLitter = [];
    if (!Array.isArray(merged.purchasedDecorations)) merged.purchasedDecorations = [];
    if (!Array.isArray(merged.purchasedCosmetics)) merged.purchasedCosmetics = [];
    if (!Array.isArray(merged.equippedCosmetics)) merged.equippedCosmetics = [];
    if (!Array.isArray(merged.unlockedTrophies)) merged.unlockedTrophies = [];
    if (!Array.isArray(merged.redeemedHistory)) merged.redeemedHistory = [];
    if (!Array.isArray(merged.notifiedPrayersToday)) merged.notifiedPrayersToday = [];
    merged.dailyMetrics = Object.assign(defaultDailyMetrics(), parsed.dailyMetrics || {});
    const today = getTodayKey();
    if (merged.dailyDate !== today) {
      merged.dailyDate = today;
      merged.recycledLitter = [];
      merged.studiedNatureToday = [];
      merged.notifiedPrayersToday = [];
      merged.dailyMetrics = defaultDailyMetrics();
    }
    const maxSec = ((shared && shared.screenTimeLimitMins) || 20) * 60;
    if (merged.sessionDate !== today || typeof merged.sessionRemainingSec !== 'number') {
      merged.sessionDate = today;
      merged.sessionRemainingSec = maxSec;
      merged.gameDayElapsedSec = 0;
    } else {
      merged.sessionRemainingSec = Math.max(0, Math.min(maxSec, merged.sessionRemainingSec));
    }
    return merged;
  }

  function loadStore() {
    const sharedDef = createDefaultShared();
    const emptyStore = { version: 3, activeSlot: 0, shared: sharedDef, slots: [null, null, null] };
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const shared = Object.assign({}, sharedDef, parsed.shared || {});
        if (shared.prayerZone === 'NSN01') shared.prayerZone = 'NGS01';
        if (!Array.isArray(shared.coupons) || shared.coupons.length === 0) shared.coupons = sharedDef.coupons;
        const slots = [0, 1, 2].map((i) => {
          const sl = Array.isArray(parsed.slots) ? parsed.slots[i] : null;
          return sl ? sanitizeSlotState(sl, shared) : null;
        });
        const idx = (typeof parsed.activeSlot === 'number' && parsed.activeSlot >= 0 && parsed.activeSlot < 3) ? parsed.activeSlot : 0;
        return { version: 3, activeSlot: idx, shared, slots };
      }

      // Migrasi automatik daripada CilikQuest v2.x
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const leg = JSON.parse(legacyRaw);
        if (leg && typeof leg === 'object') {
          const shared = Object.assign({}, sharedDef, {
            soundEnabled: leg.soundEnabled !== false,
            parentPin: leg.parentPin || '1234',
            screenTimeLimitMins: leg.screenTimeLimitMins || 20,
            hardLockOnTimeout: Boolean(leg.hardLockOnTimeout),
            prayerZone: leg.prayerZone || 'SGR01',
            prayerReminderEnabled: leg.prayerReminderEnabled !== false,
            prayerPinOnly: Boolean(leg.prayerPinOnly),
            coupons: Array.isArray(leg.coupons) && leg.coupons.length ? leg.coupons : sharedDef.coupons
          });
          const migratedSlot = leg.avatarCreated ? sanitizeSlotState(leg, shared) : null;
          return { version: 3, activeSlot: 0, shared, slots: [migratedSlot, null, null] };
        }
      }
    } catch {
      // Abaikan ralat parse storan
    }
    return emptyStore;
  }

  const store = loadStore();
  let activeSlotIdx = store.activeSlot;
  let editingSlotIdx = 0;

  function buildRuntimeState(slotObj) {
    const s = slotObj || createDefaultSlotState(activeSlotIdx + 1);
    return Object.assign({}, s, {
      soundEnabled: store.shared.soundEnabled,
      parentPin: store.shared.parentPin,
      screenTimeLimitMins: store.shared.screenTimeLimitMins,
      hardLockOnTimeout: store.shared.hardLockOnTimeout,
      prayerZone: store.shared.prayerZone,
      prayerReminderEnabled: store.shared.prayerReminderEnabled,
      prayerPinOnly: Boolean(store.shared.prayerPinOnly),
      coupons: store.shared.coupons
    });
  }

  let state = buildRuntimeState(store.slots[activeSlotIdx]);

  function persistStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      // Abaikan jika localStorage disekat
    }
  }

  function bumpDailyMetric(key, amount) {
    if (!state.dailyMetrics) state.dailyMetrics = defaultDailyMetrics();
    state.dailyMetrics[key] = (state.dailyMetrics[key] || 0) + (amount || 1);
  }

  function saveState() {
    store.shared.soundEnabled = state.soundEnabled;
    store.shared.parentPin = state.parentPin;
    store.shared.screenTimeLimitMins = state.screenTimeLimitMins;
    store.shared.hardLockOnTimeout = state.hardLockOnTimeout;
    store.shared.prayerZone = state.prayerZone;
    store.shared.prayerReminderEnabled = state.prayerReminderEnabled;
    store.shared.prayerPinOnly = Boolean(state.prayerPinOnly);
    store.shared.coupons = state.coupons;
    store.activeSlot = activeSlotIdx;

    if (typeof sessionRemainingSec === 'number') {
      state.sessionDate = getTodayKey();
      state.sessionRemainingSec = Math.max(0, sessionRemainingSec);
      state.gameDayElapsedSec = Math.max(0, gameDayElapsedSec);
    }

    if (state.avatarCreated) {
      const slotCopy = Object.assign({}, state);
      delete slotCopy.soundEnabled;
      delete slotCopy.parentPin;
      delete slotCopy.screenTimeLimitMins;
      delete slotCopy.hardLockOnTimeout;
      delete slotCopy.prayerZone;
      delete slotCopy.prayerReminderEnabled;
      delete slotCopy.prayerPinOnly;
      delete slotCopy.coupons;
      store.slots[activeSlotIdx] = slotCopy;
    }
    persistStore();
  }

  // ===================================================================
  // WEB AUDIO SFX (POP, BLING, SORAKAN, LOCENG LEMBUT)
  // ===================================================================
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNotes(list) {
    if (!state.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    list.forEach(([freq, offset, dur, vol, type]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t + offset);
      gain.gain.setValueAtTime(0.0001, t + offset);
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, t + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + dur + 0.03);
    });
  }

  function playPop() { playNotes([[640, 0, 0.08, 0.07, 'sine']]); }
  function playBling() { playNotes([[783.99, 0, 0.12, 0.1, 'triangle'], [1046.5, 0.08, 0.22, 0.11, 'sine']]); }
  function playCheer() {
    playNotes([
      [523.25, 0, 0.14, 0.12, 'triangle'],
      [659.25, 0.09, 0.14, 0.12, 'triangle'],
      [783.99, 0.18, 0.18, 0.13, 'triangle'],
      [1046.5, 0.28, 0.4, 0.15, 'sine']
    ]);
  }
  function playOops() { playNotes([[320, 0, 0.13, 0.08, 'sine'], [260, 0.11, 0.2, 0.08, 'sine']]); }
  function playGentleBell() {
    playNotes([
      [587.33, 0, 0.5, 0.14, 'sine'],
      [880.0, 0.2, 0.7, 0.12, 'triangle'],
      [1174.66, 0.42, 0.9, 0.09, 'sine']
    ]);
  }

  // ===================================================================
  // MUZIK LATAR DINAMIK MP3 (KAMPUNG, BELAJAR, CERGAS & MALAM)
  // ===================================================================
  const BGM_TRACKS = {
    kampung: 'assets/audio/bgm_kampung.mp3',
    belajar: 'assets/audio/bgm_belajar.mp3',
    cergas: 'assets/audio/bgm_cergas.mp3',
    malam: 'assets/audio/bgm_malam.mp3'
  };
  const BGM_MAX_VOL = 0.28;
  const bgmPlayers = {};
  let bgmMalamFailed = false;
  let bgmUnlocked = false;
  let activeBgmKey = null;
  let bgmFadeTimer = null;

  function isModalVisible(id) {
    const el = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  }

  function shouldPlayBgm() {
    if (!bgmUnlocked || !state.soundEnabled || document.hidden) return false;
    if (isModalVisible('surauModal')) return false;
    if (isModalVisible('prayerModal')) return false;
    if (typeof activePlayingGlobalId !== 'undefined' && activePlayingGlobalId !== null) return false;
    if (typeof qariAudio !== 'undefined' && qariAudio && !qariAudio.paused && !qariAudio.ended) return false;
    return true;
  }

  function getDesiredBgmKey() {
    if (!shouldPlayBgm()) return null;
    if (isModalVisible('schoolModal') || isModalVisible('artModal') || isModalVisible('gardenModal')) return 'belajar';
    if (isModalVisible('fieldModal') || isModalVisible('tradisiModal')) return 'cergas';
    if (isModalVisible('homeSleepModal')) return bgmMalamFailed ? 'belajar' : 'malam';
    const phaseKey = typeof getDayPhaseInfo === 'function' ? getDayPhaseInfo().key : 'pagi';
    if (phaseKey === 'senja' || phaseKey === 'malam') return bgmMalamFailed ? 'belajar' : 'malam';
    return 'kampung';
  }

  function getBgmPlayer(key) {
    if (bgmPlayers[key]) return bgmPlayers[key];
    const audio = new Audio(BGM_TRACKS[key]);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    if (key === 'malam') {
      audio.addEventListener('error', () => {
        bgmMalamFailed = true;
        if (activeBgmKey === 'malam') {
          activeBgmKey = null;
          syncBgmState();
        }
      });
    }
    bgmPlayers[key] = audio;
    return audio;
  }

  function stopAllBgmImmediately() {
    if (bgmFadeTimer) {
      clearInterval(bgmFadeTimer);
      bgmFadeTimer = null;
    }
    Object.keys(bgmPlayers).forEach((k) => {
      const p = bgmPlayers[k];
      if (!p) return;
      try {
        p.volume = 0;
        p.pause();
      } catch {}
    });
    activeBgmKey = null;
  }

  function stepBgmFade() {
    if (!shouldPlayBgm() || !activeBgmKey) {
      stopAllBgmImmediately();
      return;
    }
    let allSettled = true;
    Object.keys(bgmPlayers).forEach((k) => {
      const p = bgmPlayers[k];
      if (!p) return;
      if (k === activeBgmKey) {
        if (p.volume < BGM_MAX_VOL - 0.002) {
          p.volume = Math.min(BGM_MAX_VOL, +(p.volume + 0.025).toFixed(3));
          allSettled = false;
        } else {
          p.volume = BGM_MAX_VOL;
        }
      } else if (!p.paused || p.volume > 0) {
        if (p.volume > 0.03) {
          p.volume = Math.max(0, +(p.volume - 0.03).toFixed(3));
          allSettled = false;
        } else {
          p.volume = 0;
          try { p.pause(); } catch {}
        }
      }
    });
    if (allSettled && bgmFadeTimer) {
      clearInterval(bgmFadeTimer);
      bgmFadeTimer = null;
    }
  }

  function syncBgmState() {
    if (!shouldPlayBgm()) {
      stopAllBgmImmediately();
      return;
    }
    const targetKey = getDesiredBgmKey();
    if (!targetKey) {
      stopAllBgmImmediately();
      return;
    }
    const targetPlayer = getBgmPlayer(targetKey);
    const sameTrackReady = activeBgmKey === targetKey && !targetPlayer.paused &&
      Math.abs(targetPlayer.volume - BGM_MAX_VOL) < 0.005 && !bgmFadeTimer;
    if (sameTrackReady) return;

    activeBgmKey = targetKey;
    if (targetPlayer.paused) {
      targetPlayer.play().catch(() => {});
    }
    if (!bgmFadeTimer) {
      bgmFadeTimer = setInterval(stepBgmFade, 40);
    }
  }

  function unlockBgmOnGesture() {
    if (!bgmUnlocked) {
      bgmUnlocked = true;
      getAudioCtx();
    }
    syncBgmState();
  }
  window.addEventListener('pointerdown', unlockBgmOnGesture, { passive: true });
  window.addEventListener('keydown', unlockBgmOnGesture);
  document.addEventListener('visibilitychange', syncBgmState);

  // ===================================================================
  // KAWALAN MODAL & PAUSE DUNIA 2D
  // ===================================================================
  let worldEngine = null;
  const MODAL_IDS = [
    'startPageOverlay', 'avatarOverlay', 'checkInModal', 'tokKetuaModal', 'journalModal', 'surauModal', 'schoolModal', 'artModal',
    'fieldModal', 'gardenModal', 'natureModal', 'recycleModal', 'homeSleepModal',
    'hallModal', 'parentModal', 'prayerModal', 'tradisiModal', 'softTimeoutModal', 'restOverlay', 'hardLockModal', 'tip-modal'
  ];

  function refreshModalLockState() {
    const anyOpen = MODAL_IDS.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
    if (worldEngine) worldEngine.setModalOpen(anyOpen);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
    refreshModalLockState();
    syncBgmState();
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    refreshModalLockState();
    syncBgmState();
  }

  // ===================================================================
  // KOLEKSI TROFI & XP
  // ===================================================================
  const TIER_LABELS = { bronze: 'Gangsa', silver: 'Perak', gold: 'Emas', platinum: 'Berlian' };
  const toastQueue = [];
  let toastBusy = false;

  function showNextTrophyToast() {
    const toast = document.getElementById('trophyToast');
    if (!toastQueue.length) {
      toastBusy = false;
      toast.classList.add('hidden');
      return;
    }
    toastBusy = true;
    const item = toastQueue.shift();
    document.getElementById('trophyToastBadge').textContent = item.medal;
    document.getElementById('trophyToastTitle').textContent = item.title;
    const tierName = TIER_LABELS[item.tier] || item.tier;
    document.getElementById('trophyToastSub').textContent = `${tierName.toUpperCase()} • ${item.desc}`;
    toast.classList.remove('hidden');
    playCheer();

    setTimeout(() => {
      toast.classList.add('hidden');
      setTimeout(showNextTrophyToast, 220);
    }, 3400);
  }

  function evaluateTrophies() {
    const checks = {
      t_checkin: state.checkInDays.length >= 1,
      t_surau1: state.surauCompletedCount >= 1,
      t_recycle3: state.totalRecycledCount >= 3,
      t_school1: state.schoolCompletedRounds >= 1,
      t_art3: state.completedTracingIds.length >= 3,
      t_nature4: state.collectedCritters.length >= 4,
      t_deco1: state.purchasedDecorations.length >= 1,
      t_sleep: state.gameDay >= 2
    };

    let changed = false;
    Object.keys(checks).forEach((id) => {
      if (checks[id] && !state.unlockedTrophies.includes(id)) {
        state.unlockedTrophies.push(id);
        changed = true;
        const found = Data.TROPHIES.find((t) => t.id === id);
        if (found) {
          toastQueue.push(found);
          if (!toastBusy) showNextTrophyToast();
        }
      }
    });

    const nonPlat = Data.TROPHIES.filter((t) => t.tier !== 'platinum').map((t) => t.id);
    if (nonPlat.every((id) => state.unlockedTrophies.includes(id)) && !state.unlockedTrophies.includes('t_platinum')) {
      state.unlockedTrophies.push('t_platinum');
      changed = true;
      const plat = Data.TROPHIES.find((t) => t.id === 't_platinum');
      if (plat) {
        toastQueue.push(plat);
        if (!toastBusy) showNextTrophyToast();
      }
    }

    if (changed) saveState();
  }

  function grantXp(amount) {
    state.xp += amount;
    saveState();
    evaluateTrophies();
    updateHud();
  }

  // ===================================================================
  // KITARAN MASA 1 HARI = 20 MINIT (PAGI, PETANG, SENJA, MALAM)
  // ===================================================================
  let sessionRemainingSec = typeof state.sessionRemainingSec === 'number'
    ? state.sessionRemainingSec
    : (state.screenTimeLimitMins || 20) * 60;
  let gameDayElapsedSec = state.gameDayElapsedSec || 0;
  let timerPaused = false;
  let timeoutShown = sessionRemainingSec <= 0;

  function getDayPhaseInfo() {
    const total = Math.max(60, (state.screenTimeLimitMins || 20) * 60);
    const elapsedRatio = Math.max(0, Math.min(1, gameDayElapsedSec / total));
    if (elapsedRatio < 0.30) return { key: 'pagi', icon: '🌅', label: 'Pagi' };
    if (elapsedRatio < 0.70) return { key: 'petang', icon: '☀️', label: 'Petang' };
    if (elapsedRatio < 0.90) return { key: 'senja', icon: '🌇', label: 'Senja' };
    return { key: 'malam', icon: '🌙', label: 'Malam' };
  }

  function formatMmSs(sec) {
    const safe = Math.max(0, sec);
    return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
  }

  function updateHud() {
    const level = Math.floor(state.xp / 100) + 1;
    const name = (state.avatar && state.avatar.name) || 'Juara Cilik';
    const age = Data.normalizeAge(state.avatar && state.avatar.age);
    const headIcons = { kopiah: '🧢', topi: '👒', biasa: '👦', tudung: '🧕', reben: '🎀' };
    document.getElementById('hudAvatarIcon').textContent = headIcons[(state.avatar && state.avatar.headwear) || 'kopiah'] || '🧢';
    document.getElementById('hudPlayerXp').textContent = `${name} (${age} Thn) • ${state.xp} XP • Thp ${level}`;

    const phase = getDayPhaseInfo();
    const pill = document.getElementById('hudTimerPill');
    document.getElementById('hudPhaseIcon').textContent = phase.icon;
    document.getElementById('hudDayPhaseText').textContent = `Hari ${state.gameDay} • ${phase.label}`;
    document.getElementById('hudTimerText').textContent = formatMmSs(sessionRemainingSec);
    pill.classList.toggle('is-senja', phase.key === 'senja');
    pill.classList.toggle('is-malam', phase.key === 'malam');

    document.getElementById('btnSoundToggle').textContent = state.soundEnabled ? '🔊' : '🔇';
    syncBgmState();
  }

  setInterval(() => {
    const tipModalElCheck = document.getElementById('tip-modal');
    const modalBlocking = !document.getElementById('startPageOverlay').classList.contains('hidden') ||
      !document.getElementById('avatarOverlay').classList.contains('hidden') ||
      !document.getElementById('parentModal').classList.contains('hidden') ||
      !document.getElementById('restOverlay').classList.contains('hidden') ||
      !document.getElementById('prayerModal').classList.contains('hidden') ||
      Boolean(tipModalElCheck && !tipModalElCheck.classList.contains('hidden'));
    if (timerPaused || modalBlocking) return;

    if (sessionRemainingSec > 0) {
      sessionRemainingSec -= 1;
      gameDayElapsedSec += 1;
      if (sessionRemainingSec % 5 === 0) saveState();
      updateHud();
      if (sessionRemainingSec <= 0 && !timeoutShown) {
        timeoutShown = true;
        timerPaused = true;
        saveState();
        playGentleBell();
        if (state.hardLockOnTimeout) {
          document.getElementById('hardLockPinInput').value = '';
          document.getElementById('hardLockError').classList.add('hidden');
          openModal('hardLockModal');
        } else {
          document.getElementById('softPinBox').classList.add('hidden');
          document.getElementById('softPinInput').value = '';
          document.getElementById('softPinError').classList.add('hidden');
          openModal('softTimeoutModal');
        }
      }
    }
  }, 1000);

  document.getElementById('btnSoftRest').addEventListener('click', () => {
    playPop();
    closeModal('softTimeoutModal');
    document.getElementById('restPinInput').value = '';
    document.getElementById('restPinError').classList.add('hidden');
    openModal('restOverlay');
  });

  document.getElementById('btnSoftExtend').addEventListener('click', () => {
    playPop();
    const box = document.getElementById('softPinBox');
    box.classList.toggle('hidden');
    document.getElementById('softPinInput').value = '';
    document.getElementById('softPinError').classList.add('hidden');
  });

  document.getElementById('btnSoftExtendConfirm').addEventListener('click', () => {
    const pin = document.getElementById('softPinInput').value.trim();
    const err = document.getElementById('softPinError');
    if (pin === (state.parentPin || '1234')) {
      playCheer();
      err.classList.add('hidden');
      document.getElementById('softPinBox').classList.add('hidden');
      closeModal('softTimeoutModal');
      sessionRemainingSec = 5 * 60;
      timeoutShown = false;
      timerPaused = false;
      saveState();
      updateHud();
    } else {
      playOops();
      err.classList.remove('hidden');
    }
  });

  document.getElementById('btnRestResume').addEventListener('click', () => {
    const pin = document.getElementById('restPinInput').value.trim();
    const err = document.getElementById('restPinError');
    if (pin === (state.parentPin || '1234')) {
      playCheer();
      err.classList.add('hidden');
      document.getElementById('restPinInput').value = '';
      closeModal('restOverlay');
      sessionRemainingSec = (state.screenTimeLimitMins || 20) * 60;
      gameDayElapsedSec = 0;
      timeoutShown = false;
      timerPaused = false;
      saveState();
      updateHud();
    } else {
      playOops();
      err.classList.remove('hidden');
    }
  });

  document.getElementById('btnHardLockUnlock').addEventListener('click', () => {
    const pin = document.getElementById('hardLockPinInput').value.trim();
    const err = document.getElementById('hardLockError');
    if (pin === (state.parentPin || '1234')) {
      playCheer();
      err.classList.add('hidden');
      closeModal('hardLockModal');
      sessionRemainingSec = (state.screenTimeLimitMins || 20) * 60;
      gameDayElapsedSec = 0;
      timeoutShown = false;
      timerPaused = false;
      saveState();
      updateHud();
    } else {
      playOops();
      err.classList.remove('hidden');
    }
  });

  document.getElementById('btnSoundToggle').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    updateHud();
    syncBgmState();
    if (state.soundEnabled) playPop();
  });

  // ===================================================================
  // 0. START PAGE (3 SLOT PROFIL ADIK-BERADIK) & AI DAILY CACHE
  // ===================================================================
  const previewImgs = {};
  ['assets/sprites/player_boy_sheet.png', 'assets/sprites/player_girl_sheet.png', 'assets/sprites/pets_sheet.png'].forEach((src) => {
    const im = new Image();
    im.onload = () => {
      if (!document.getElementById('avatarOverlay').classList.contains('hidden')) renderAvatarPreview();
    };
    im.src = src;
    previewImgs[src] = im;
  });

  function getAiDailyCacheKey(age) {
    return `${AI_DAILY_CACHE_PREFIX}${Data.normalizeAge(age)}`;
  }

  function isValidQuestionItem(q) {
    return q && typeof q === 'object' && typeof q.q === 'string' && Array.isArray(q.opts) && q.opts.length === 4 && typeof q.ans === 'number' && q.ans >= 0 && q.ans < 4;
  }

  async function prefetchAiDailySyllabus(age) {
    const aLevel = Data.normalizeAge(age);
    const today = getTodayKey();
    const key = getAiDailyCacheKey(aLevel);
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.day === today) return;
      }
    } catch {}

    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
    try {
      const url = `https://mia.axworld.my/api/cilikquest/daily?age=${aLevel}&day=${encodeURIComponent(today)}`;
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error('HTTP error');
      const json = await res.json();
      const payload = {
        day: today,
        age: aLevel,
        fetched: true,
        math: Array.isArray(json && json.math) ? json.math.filter(isValidQuestionItem) : [],
        science: Array.isArray(json && json.science) ? json.science.filter(isValidQuestionItem) : [],
        bahasa: Array.isArray(json && json.bahasa) ? json.bahasa.filter(isValidQuestionItem) : []
      };
      localStorage.setItem(key, JSON.stringify(payload));
    } catch {
      try {
        localStorage.setItem(key, JSON.stringify({ day: today, age: aLevel, fetched: true, fallback: true }));
      } catch {}
    } finally {
      if (tid) clearTimeout(tid);
    }
  }

  function getCachedAiQuestions(subject, age, count) {
    const aLevel = Data.normalizeAge(age);
    const today = getTodayKey();
    try {
      const raw = localStorage.getItem(getAiDailyCacheKey(aLevel));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.day !== today) return null;
      const aiKey = subject === 'lang' ? 'bahasa' : subject;
      const list = parsed[aiKey] || parsed[subject];
      if (Array.isArray(list) && list.length >= (count || 5)) {
        return list.slice(0, count || 5);
      }
    } catch {}
    return null;
  }

  function activateSlot(slotIdx) {
    saveState();
    activeSlotIdx = slotIdx;
    store.activeSlot = slotIdx;
    const slotData = store.slots[slotIdx];
    if (!slotData || !slotData.avatarCreated) {
      editingSlotIdx = slotIdx;
      openAvatarCreatorForSlot(slotIdx);
      closeModal('startPageOverlay');
      return;
    }
    state = buildRuntimeState(slotData);
    const today = getTodayKey();
    const maxSec = (store.shared.screenTimeLimitMins || 20) * 60;
    if (state.sessionDate !== today || typeof state.sessionRemainingSec !== 'number') {
      sessionRemainingSec = maxSec;
      gameDayElapsedSec = 0;
    } else {
      sessionRemainingSec = Math.max(0, Math.min(maxSec, state.sessionRemainingSec));
      gameDayElapsedSec = state.gameDayElapsedSec || 0;
    }
    timeoutShown = sessionRemainingSec <= 0;
    timerPaused = timeoutShown;
    saveState();
    if (worldEngine) worldEngine.resetPlayerToHome();
    closeModal('startPageOverlay');
    updateHud();
    prefetchAiDailySyllabus(state.avatar.age);
    if (sessionRemainingSec <= 0) {
      playGentleBell();
      if (state.hardLockOnTimeout) {
        document.getElementById('hardLockPinInput').value = '';
        document.getElementById('hardLockError').classList.add('hidden');
        openModal('hardLockModal');
      } else {
        document.getElementById('softPinBox').classList.add('hidden');
        document.getElementById('softPinInput').value = '';
        document.getElementById('softPinError').classList.add('hidden');
        openModal('softTimeoutModal');
      }
    } else {
      checkPrayerTimeNow();
    }
  }

  function renderStartPage() {
    const grid = document.getElementById('profileSlotList');
    if (!grid) return;
    grid.innerHTML = '';
    const maxSec = (store.shared.screenTimeLimitMins || 20) * 60;
    const today = getTodayKey();

    [0, 1, 2].forEach((idx) => {
      const sl = store.slots[idx];
      const card = document.createElement('div');
      if (!sl || !sl.avatarCreated) {
        card.className = 'profile-slot-card profile-slot-empty';
        const badge = document.createElement('div');
        badge.className = 'zone-chip';
        badge.textContent = `Slot ${idx + 1} • Kosong`;
        const hint = document.createElement('div');
        hint.className = 'profile-slot-meta';
        hint.textContent = 'Cipta watak pengembara baharu (Umur 7, 8 atau 9 Tahun)';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-teal';
        btn.textContent = `➕ Cipta Profil ${idx + 1}`;
        btn.addEventListener('click', () => {
          playPop();
          editingSlotIdx = idx;
          closeModal('startPageOverlay');
          openAvatarCreatorForSlot(idx);
        });
        card.appendChild(badge);
        card.appendChild(hint);
        card.appendChild(btn);
      } else {
        card.className = `profile-slot-card${idx === activeSlotIdx ? ' is-active-slot' : ''}`;
        const av = sl.avatar || {};
        const age = Data.normalizeAge(av.age);
        const petId = normalizePetId(av.pet);
        const petTxt = petId === 'capybara' ? '🦫 Capybara' : '🐱 Oyen';
        const remSec = sl.sessionDate === today && typeof sl.sessionRemainingSec === 'number'
          ? Math.max(0, Math.min(maxSec, sl.sessionRemainingSec))
          : maxSec;
        const level = Math.floor((sl.xp || 0) / 100) + 1;
        const trophiesCount = Array.isArray(sl.unlockedTrophies) ? sl.unlockedTrophies.length : 0;

        const head = document.createElement('div');
        head.className = 'profile-slot-head';
        const nm = document.createElement('div');
        nm.className = 'profile-slot-title';
        nm.textContent = `${av.gender === 'girl' ? '👧' : '👦'} ${av.name || 'Juara Cilik'}`;
        const tPill = document.createElement('span');
        tPill.className = 'profile-slot-timer';
        tPill.textContent = `⏱️ ${formatMmSs(remSec)}`;
        head.appendChild(nm);
        head.appendChild(tPill);

        const meta = document.createElement('div');
        meta.className = 'profile-slot-meta';
        meta.textContent = `🎓 Umur ${age} Thn (Darjah ${age - 6}) • ${petTxt}`;

        const stats = document.createElement('div');
        stats.className = 'profile-slot-meta';
        stats.textContent = `⭐ ${sl.xp || 0} XP (Thp ${level}) • 🏆 ${trophiesCount}/${Data.TROPHIES.length} • 🌞 Hari ${sl.gameDay || 1}`;

        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'btn btn-gold';
        playBtn.textContent = '🚀 Masuk Kampung';
        playBtn.addEventListener('click', () => {
          playCheer();
          activateSlot(idx);
        });

        card.appendChild(head);
        card.appendChild(meta);
        card.appendChild(stats);
        card.appendChild(playBtn);
      }
      grid.appendChild(card);
    });
  }

  function openStartPage() {
    saveState();
    timerPaused = true;
    renderStartPage();
    openModal('startPageOverlay');
  }

  document.getElementById('btnSwitchProfile').addEventListener('click', () => {
    playPop();
    openStartPage();
  });

  document.getElementById('btnStartOpenParent').addEventListener('click', () => {
    playPop();
    document.getElementById('parentPinInput').value = '';
    document.getElementById('parentPinError').classList.add('hidden');
    document.getElementById('parentPinGate').classList.remove('hidden');
    document.getElementById('parentDashboard').classList.add('hidden');
    openModal('parentModal');
  });

  // ===================================================================
  // 1. AVATAR CREATOR & DAILY CHECK-IN MOOD
  // ===================================================================
  function sanitizeHeadwearForGender(gender, headwear) {
    const allowed = (Data.HEADWEAR_BY_GENDER && Data.HEADWEAR_BY_GENDER[gender]) || [];
    if (allowed.some((opt) => opt.id === headwear)) return headwear;
    return allowed.length ? allowed[0].id : 'kopiah';
  }

  const avDraft = {
    name: state.avatar.name || 'Juara Cilik',
    age: Data.normalizeAge(state.avatar.age),
    gender: state.avatar.gender === 'girl' ? 'girl' : 'boy',
    headwear: sanitizeHeadwearForGender(state.avatar.gender === 'girl' ? 'girl' : 'boy', state.avatar.headwear),
    shirtColor: state.avatar.shirtColor || '#2563eb',
    pet: normalizePetId(state.avatar.pet),
    mood: state.lastMood || 'happy'
  };

  function openAvatarCreatorForSlot(slotIdx) {
    editingSlotIdx = slotIdx;
    avDraft.name = `Adik ${slotIdx + 1}`;
    avDraft.age = 8;
    avDraft.gender = 'boy';
    avDraft.headwear = 'kopiah';
    avDraft.shirtColor = '#2563eb';
    avDraft.pet = 'oyen';
    avDraft.mood = 'happy';

    document.getElementById('avInputName').value = avDraft.name;
    document.querySelectorAll('#avAgeRow .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.age) === avDraft.age);
    });
    document.querySelectorAll('#avGenderRow .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.gender === avDraft.gender);
    });
    document.querySelectorAll('#avPetRow .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.pet === avDraft.pet);
    });
    document.querySelectorAll('#avMoodGrid .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.mood === avDraft.mood);
    });
    renderAvatarPreview();
    openModal('avatarOverlay');
  }

  function renderAvatarPreview() {
    const cvs = document.getElementById('avPreviewCanvas');
    const c = cvs.getContext('2d');
    c.imageSmoothingEnabled = false;
    const w = cvs.width;
    const h = cvs.height;
    c.clearRect(0, 0, w, h);

    // Bingkai pixel latar
    c.fillStyle = '#0f172a';
    c.fillRect(10, 10, w - 20, h - 20);
    c.strokeStyle = '#14b8a6';
    c.lineWidth = 4;
    c.strokeRect(10, 10, w - 20, h - 20);

    const charSheetPath = avDraft.gender === 'girl'
      ? 'assets/sprites/player_girl_sheet.png'
      : 'assets/sprites/player_boy_sheet.png';
    const charImg = previewImgs[charSheetPath];
    const petImg = previewImgs['assets/sprites/pets_sheet.png'];

    if (charImg && charImg.complete && charImg.naturalWidth > 0) {
      const cw = charImg.naturalWidth / 4;
      const ch = charImg.naturalHeight / 3;
      const drawH = 104;
      const drawW = Math.round(drawH * (cw / ch));
      c.drawImage(charImg, 0, 0, cw, ch, Math.round(w / 2 - drawW / 2 - 18), Math.round(h / 2 - drawH / 2 + 4), drawW, drawH);
    } else {
      c.save();
      c.translate(Math.round(w / 2 - 18), Math.round(h / 2 + 18));
      c.scale(2.1, 2.1);
      c.fillStyle = '#1e293b';
      c.fillRect(-7, 8, 5, 7);
      c.fillRect(2, 8, 5, 7);
      c.fillStyle = avDraft.shirtColor;
      c.fillRect(-10, -6, 20, 14);
      c.fillStyle = '#fde68a';
      c.fillRect(-9, -23, 18, 16);
      c.restore();
    }

    if (petImg && petImg.complete && petImg.naturalWidth > 0) {
      const pw = petImg.naturalWidth / 4;
      const ph = petImg.naturalHeight / 2;
      const pRow = avDraft.pet === 'capybara' ? 1 : 0;
      const dH = 44;
      const dW = Math.round(dH * (pw / ph));
      c.drawImage(petImg, 0, pRow * ph, pw, ph, Math.round(w / 2 + 18), Math.round(h / 2 + 12), dW, dH);
    } else {
      c.save();
      c.translate(Math.round(w / 2 + 40), Math.round(h / 2 + 32));
      c.font = '32px serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(avDraft.pet === 'capybara' ? '🦫' : '🐱', 0, 0);
      c.restore();
    }

    const petLabel = avDraft.pet === 'capybara' ? 'Capybara' : 'Oyen';
    document.getElementById('avPreviewCaption').textContent = `${avDraft.name || 'Juara Cilik'} (${avDraft.age} Thn) & ${petLabel}`;
  }

  function initAvatarCreatorUi() {
    document.getElementById('avInputName').addEventListener('input', (e) => {
      avDraft.name = e.target.value.trim() || 'Juara Cilik';
      renderAvatarPreview();
    });

    document.querySelectorAll('#avGenderRow .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playPop();
        avDraft.gender = btn.dataset.gender === 'girl' ? 'girl' : 'boy';
        avDraft.headwear = avDraft.gender === 'girl' ? 'tudung' : 'kopiah';
        document.querySelectorAll('#avGenderRow .pill-btn').forEach((x) => x.classList.toggle('is-active', x === btn));
        renderAvatarPreview();
      });
    });

    document.querySelectorAll('#avAgeRow .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playPop();
        avDraft.age = Data.normalizeAge(btn.dataset.age);
        document.querySelectorAll('#avAgeRow .pill-btn').forEach((x) => x.classList.toggle('is-active', x === btn));
        renderAvatarPreview();
      });
    });

    document.querySelectorAll('#avPetRow .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playPop();
        avDraft.pet = normalizePetId(btn.dataset.pet);
        document.querySelectorAll('#avPetRow .pill-btn').forEach((x) => x.classList.toggle('is-active', x === btn));
        renderAvatarPreview();
      });
    });

    document.querySelectorAll('#avMoodGrid .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playPop();
        avDraft.mood = btn.dataset.mood;
        document.querySelectorAll('#avMoodGrid .pill-btn').forEach((x) => x.classList.toggle('is-active', x === btn));
      });
    });

    document.getElementById('btnBackToStart').addEventListener('click', () => {
      playPop();
      closeModal('avatarOverlay');
      openStartPage();
    });

    document.getElementById('btnSaveAvatar').addEventListener('click', () => {
      const nameVal = document.getElementById('avInputName').value.trim() || `Adik ${editingSlotIdx + 1}`;
      activeSlotIdx = editingSlotIdx;
      store.activeSlot = editingSlotIdx;
      const fresh = createDefaultSlotState(editingSlotIdx + 1);
      fresh.avatarCreated = true;
      fresh.avatar = {
        name: nameVal,
        age: Data.normalizeAge(avDraft.age),
        gender: avDraft.gender,
        headwear: avDraft.headwear,
        shirtColor: avDraft.shirtColor,
        pet: normalizePetId(avDraft.pet)
      };
      fresh.lastMood = avDraft.mood;
      const today = getTodayKey();
      fresh.checkInDays.push(today);
      fresh.xp = 10;
      const maxSec = (store.shared.screenTimeLimitMins || 20) * 60;
      fresh.sessionDate = today;
      fresh.sessionRemainingSec = maxSec;
      fresh.gameDayElapsedSec = 0;

      store.slots[editingSlotIdx] = fresh;
      state = buildRuntimeState(fresh);
      sessionRemainingSec = maxSec;
      gameDayElapsedSec = 0;
      timeoutShown = false;
      timerPaused = false;
      saveState();
      if (worldEngine) worldEngine.resetPlayerToHome();
      playCheer();
      closeModal('avatarOverlay');
      evaluateTrophies();
      updateHud();
      prefetchAiDailySyllabus(state.avatar.age);
    });

    renderAvatarPreview();
  }

  // Daily Check-In Modal
  let modalMoodChoice = state.lastMood || 'happy';
  function openCheckInModal() {
    modalMoodChoice = state.lastMood || 'happy';
    document.querySelectorAll('#modalMoodGrid .mood-tile').forEach((t) => {
      t.classList.toggle('is-selected', t.dataset.mood === modalMoodChoice);
    });
    const today = getTodayKey();
    const done = state.checkInDays.includes(today);
    const btn = document.getElementById('btnClaimCheckIn');
    const msg = document.getElementById('checkInModalMsg');
    btn.disabled = done;
    btn.textContent = done ? '✅ Sudah Check-In Hari Ini' : '✨ Check-In Hari Ini (+10 XP)';
    msg.textContent = done
      ? `Check-In hari ini (${today}) selesai! Jumlah hari aktif: ${state.checkInDays.length}.`
      : 'Pilih mood kamu dan tekan Check-In untuk bonus +10 XP!';
    openModal('checkInModal');
  }

  function renderJournalModal() {
    const moodLabels = { happy: '😊 Gembira', energetic: '⚡ Bertenaga', tired: '😴 Penat' };
    const today = getTodayKey();
    const checked = state.checkInDays.includes(today);
    document.getElementById('journalMoodText').textContent =
      `${moodLabels[state.lastMood] || '😊 Gembira'} • ${checked ? 'Sudah Check-In Hari Ini' : 'Belum Check-In (+10 XP)'}`;

    const tk = getTokKetuaProgress();
    const rows = [
      { ico: '👴', name: `Misi Khas Tok Ketua: ${tk.quest.title}`, desc: tk.quest.desc, done: tk.claimed },
      { ico: '🕌', name: 'Surau Kampung (Ustazah)', desc: 'Dengar Al-Quran Qari sebenar, Doa Harian & Tertib Wuduk', done: state.surauCompletedCount >= 1 },
      { ico: '🏫', name: 'Sekolah Ilmu (Cikgu)', desc: 'Jawab 1 pusingan Matematik Tanpa Had / Sains / BM & BI', done: state.schoolCompletedRounds >= 1 },
      { ico: '🎨', name: 'Pondok Seni (Motor Halus)', desc: 'Lakar sekurang-kurangnya 3 huruf Hijaiyah / nombor 1–9', done: state.completedTracingIds.length >= 3 },
      { ico: '🏃', name: 'Padang Cergas (Jurulatih)', desc: 'Selesaikan cabaran luar skrin Misi Cergas 60 Saat', done: state.completedFieldCount >= 1 },
      { ico: '🌱', name: 'Kebun Mini', desc: `Siram anak pokok hari ini (Pertumbuhan Tahap ${Math.min(4, state.gardenWaterCount)}/4)`, done: state.lastGardenWaterDay === state.gameDay },
      { ico: '🦋', name: 'Pengesan Alam', desc: `Kumpul Kad Fakta Sains haiwan kampung (${state.collectedCritters.length}/${Data.NATURE_CRITTERS.length})`, done: state.collectedCritters.length >= Data.NATURE_CRITTERS.length },
      { ico: '♻️', name: 'Kitar Semula Kampung', desc: `Asingkan sampah jalanan ke Tong Biru/Coklat/Jingga (${state.totalRecycledCount} dikitar)`, done: state.totalRecycledCount >= 3 },
      { ico: '🎲', name: 'Gelanggang Warisan (Pak Long)', desc: 'Main Congkak Kira-Kira atau Main Guli Kampung', done: (state.tradisiWins || 0) >= 1 }
    ];

    const wrap = document.getElementById('journalMissionList');
    wrap.innerHTML = '';
    rows.forEach((r) => {
      const row = document.createElement('div');
      row.className = `journal-row${r.done ? ' is-done' : ''}`;

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.style.fontWeight = '800';
      title.textContent = `${r.ico} ${r.name}`;
      const desc = document.createElement('div');
      desc.style.fontSize = '0.8rem';
      desc.style.color = '#cbd5e1';
      desc.textContent = r.desc;
      left.appendChild(title);
      left.appendChild(desc);

      const pill = document.createElement('span');
      pill.className = 'zone-chip';
      pill.style.marginBottom = '0';
      pill.textContent = r.done ? '✓ Selesai' : 'Kembara';

      row.appendChild(left);
      row.appendChild(pill);
      wrap.appendChild(row);
    });
  }

  document.getElementById('btnOpenJournal').addEventListener('click', () => {
    playPop();
    renderJournalModal();
    openModal('journalModal');
  });
  document.getElementById('btnCloseJournal').addEventListener('click', () => {
    playPop();
    closeModal('journalModal');
  });
  document.getElementById('btnJournalOpenCheckIn').addEventListener('click', () => {
    playPop();
    closeModal('journalModal');
    openCheckInModal();
  });
  document.getElementById('btnCloseCheckIn').addEventListener('click', () => { playPop(); closeModal('checkInModal'); });

  document.querySelectorAll('#modalMoodGrid .mood-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      playPop();
      modalMoodChoice = tile.dataset.mood;
      state.lastMood = modalMoodChoice;
      saveState();
      updateHud();
      document.querySelectorAll('#modalMoodGrid .mood-tile').forEach((x) => {
        x.classList.toggle('is-selected', x === tile);
      });
    });
  });

  document.getElementById('btnClaimCheckIn').addEventListener('click', () => {
    const today = getTodayKey();
    if (state.checkInDays.includes(today)) return;
    state.checkInDays.push(today);
    state.lastMood = modalMoodChoice;
    saveState();
    playCheer();
    grantXp(10);
    openCheckInModal();
  });

  // ===================================================================
  // 2. SURAU KAMPUNG (AUDIO QARI .MP3 SEBENAR + DOA + TERTIB WUDUK)
  // ===================================================================
  const qariAudio = new Audio();
  let currentSurahIdx = 0;
  let repeat3Enabled = false;
  let playQueue = [];
  let queuePos = 0;
  let ayahRepeatLeft = 0;
  let activePlayingGlobalId = null;

  function stopQariAudio() {
    qariAudio.pause();
    qariAudio.currentTime = 0;
    playQueue = [];
    queuePos = 0;
    ayahRepeatLeft = 0;
    activePlayingGlobalId = null;
    document.getElementById('surauAudioStatus').textContent = 'Audio Qari Mishary Alafasy (.mp3)';
    highlightPlayingAyah();
    syncBgmState();
  }

  function highlightPlayingAyah() {
    document.querySelectorAll('#surauAyahList .ayah-card').forEach((card) => {
      const gid = Number(card.dataset.gid);
      card.classList.toggle('is-playing', gid === activePlayingGlobalId);
    });
  }

  function playAyahGlobalId(globalId) {
    activePlayingGlobalId = globalId;
    syncBgmState();
    highlightPlayingAyah();
    document.getElementById('surauAudioStatus').textContent = `⏳ Memuatkan bacaan Qari (Ayat #${globalId})...`;
    qariAudio.src = `${Data.QARI_CDN}${globalId}.mp3`;
    qariAudio.play().then(() => {
      syncBgmState();
      const repNote = repeat3Enabled ? ` • Ulang (${4 - ayahRepeatLeft}/3)` : '';
      document.getElementById('surauAudioStatus').textContent = `🔊 Sedang dibaca oleh Qari Mishary Alafasy${repNote}`;
      state.surauCompletedCount += 1;
      bumpDailyMetric('surau');
      saveState();
      evaluateTrophies();
    }).catch(() => {
      activePlayingGlobalId = null;
      syncBgmState();
      document.getElementById('surauAudioStatus').textContent = '⚠️ Audio memerlukan sambungan internet aktif ke CDN Qari.';
    });
  }

  qariAudio.addEventListener('ended', () => {
    if (ayahRepeatLeft > 1) {
      ayahRepeatLeft -= 1;
      playAyahGlobalId(activePlayingGlobalId);
      return;
    }
    if (playQueue.length > 0 && queuePos + 1 < playQueue.length) {
      queuePos += 1;
      ayahRepeatLeft = repeat3Enabled ? 3 : 1;
      playAyahGlobalId(playQueue[queuePos]);
      return;
    }
    activePlayingGlobalId = null;
    highlightPlayingAyah();
    syncBgmState();
    document.getElementById('surauAudioStatus').textContent = '✅ Bacaan selesai! Barakallahu fiikum.';
    grantXp(10);
  });

  function renderSurauSurahPanel() {
    const tabsWrap = document.getElementById('surauSurahTabs');
    tabsWrap.innerHTML = '';
    Data.SURAHS.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn${idx === currentSurahIdx ? ' is-active' : ''}`;
      btn.textContent = s.title;
      btn.addEventListener('click', () => {
        playPop();
        stopQariAudio();
        currentSurahIdx = idx;
        renderSurauSurahPanel();
      });
      tabsWrap.appendChild(btn);
    });

    const surah = Data.SURAHS[currentSurahIdx];
    const listWrap = document.getElementById('surauAyahList');
    listWrap.innerHTML = '';

    // Papar pembuka Bismillah di bahagian atas untuk semua Surah selain Al-Fatihah
    if (surah.id !== 'fatihah' && Data.BISMILLAH) {
      const bCard = document.createElement('div');
      bCard.className = 'ayah-card';
      bCard.dataset.gid = String(Data.BISMILLAH.globalId);

      const bTop = document.createElement('div');
      bTop.className = 'ayah-top';

      const bTag = document.createElement('span');
      bTag.className = 'zone-chip';
      bTag.textContent = `${surah.title} • Pembuka (Bismillah)`;

      const bPlayBtn = document.createElement('button');
      bPlayBtn.type = 'button';
      bPlayBtn.className = 'btn btn-blue btn-sm';
      bPlayBtn.textContent = '🔊 Dengar Bismillah';
      bPlayBtn.addEventListener('click', () => {
        playQueue = [];
        queuePos = 0;
        ayahRepeatLeft = repeat3Enabled ? 3 : 1;
        playAyahGlobalId(Data.BISMILLAH.globalId);
      });

      bTop.appendChild(bTag);
      bTop.appendChild(bPlayBtn);

      const bAr = document.createElement('div');
      bAr.className = 'ayah-ar';
      bAr.setAttribute('dir', 'rtl');
      bAr.setAttribute('lang', 'ar');
      bAr.textContent = Data.BISMILLAH.ar;

      const bRumi = document.createElement('div');
      bRumi.className = 'ayah-rumi';
      bRumi.textContent = Data.BISMILLAH.rumi;

      const bMs = document.createElement('div');
      bMs.className = 'ayah-ms';
      bMs.textContent = Data.BISMILLAH.ms;

      bCard.appendChild(bTop);
      bCard.appendChild(bAr);
      bCard.appendChild(bRumi);
      bCard.appendChild(bMs);
      listWrap.appendChild(bCard);
    }

    surah.ayat.forEach((a) => {
      const card = document.createElement('div');
      card.className = 'ayah-card';
      card.dataset.gid = String(a.globalId);

      const top = document.createElement('div');
      top.className = 'ayah-top';

      const tag = document.createElement('span');
      tag.className = 'zone-chip';
      tag.textContent = `${surah.title} • Ayat ${a.num}`;

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn btn-blue btn-sm';
      playBtn.textContent = '🔊 Dengar Ayat';
      playBtn.addEventListener('click', () => {
        playQueue = [];
        queuePos = 0;
        ayahRepeatLeft = repeat3Enabled ? 3 : 1;
        playAyahGlobalId(a.globalId);
      });

      top.appendChild(tag);
      top.appendChild(playBtn);

      const ar = document.createElement('div');
      ar.className = 'ayah-ar';
      ar.setAttribute('dir', 'rtl');
      ar.setAttribute('lang', 'ar');
      ar.textContent = a.ar;

      const rumi = document.createElement('div');
      rumi.className = 'ayah-rumi';
      rumi.textContent = a.rumi;

      const ms = document.createElement('div');
      ms.className = 'ayah-ms';
      ms.textContent = a.ms;

      card.appendChild(top);
      card.appendChild(ar);
      card.appendChild(rumi);
      card.appendChild(ms);
      listWrap.appendChild(card);
    });

    highlightPlayingAyah();
  }

  function renderSurauDoaPanel() {
    const wrap = document.getElementById('surauDoaList');
    wrap.innerHTML = '';
    Data.DOAS.forEach((d) => {
      const card = document.createElement('div');
      card.className = 'doa-card';

      const title = document.createElement('h4');
      title.style.margin = '0 0 6px';
      title.style.color = '#facc15';
      title.textContent = d.title;

      const bismillahEl = document.createElement('div');
      bismillahEl.className = 'ayah-ar';
      bismillahEl.setAttribute('dir', 'rtl');
      bismillahEl.setAttribute('lang', 'ar');
      bismillahEl.style.fontSize = '1.25rem';
      bismillahEl.style.color = '#fde047';
      bismillahEl.style.marginBottom = '4px';
      bismillahEl.textContent = Data.BISMILLAH ? Data.BISMILLAH.ar : 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

      const ar = document.createElement('div');
      ar.className = 'ayah-ar';
      ar.setAttribute('dir', 'rtl');
      ar.textContent = d.ar;

      const rumi = document.createElement('div');
      rumi.className = 'ayah-rumi';
      rumi.textContent = d.rumi;

      const ms = document.createElement('div');
      ms.className = 'ayah-ms';
      ms.textContent = d.ms;

      const tip = document.createElement('div');
      tip.className = 'adab-note-box';
      tip.textContent = `💡 Adab: ${d.tip}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-teal btn-sm';
      btn.textContent = '🤲 Saya Sudah Baca Doa (+10 XP)';
      btn.addEventListener('click', () => {
        playBling();
        state.surauCompletedCount += 1;
        bumpDailyMetric('surau');
        grantXp(10);
        btn.disabled = true;
        btn.textContent = '✓ Alhamdulillah (+10 XP)';
      });

      card.appendChild(title);
      card.appendChild(bismillahEl);
      card.appendChild(ar);
      card.appendChild(rumi);
      card.appendChild(ms);
      card.appendChild(tip);
      card.appendChild(btn);
      wrap.appendChild(card);
    });
  }

  // Tertib Wuduk Scramble
  let wudukBank = [];
  let wudukBuilt = [];

  function initWudukScramble() {
    const items = Data.WUDUK_STEPS.map((text, idx) => ({ idx, text }));
    wudukBank = Data.shuffleWithRng(items, Math.random);
    if (wudukBank.every((item, i) => item.idx === i)) wudukBank.reverse();
    wudukBuilt = [];
    document.getElementById('wudukFeedback').classList.add('hidden');
    renderWudukScramble();
  }

  function renderWudukScramble() {
    const builtEl = document.getElementById('wudukBuilt');
    const bankEl = document.getElementById('wudukBank');
    builtEl.innerHTML = '';
    bankEl.innerHTML = '';

    wudukBuilt.forEach((item, pos) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip is-placed';
      chip.textContent = item.text;
      chip.addEventListener('click', () => {
        playPop();
        wudukBank.push(wudukBuilt.splice(pos, 1)[0]);
        renderWudukScramble();
      });
      builtEl.appendChild(chip);
    });

    wudukBank.forEach((item, pos) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip';
      chip.textContent = item.text;
      chip.addEventListener('click', () => {
        playPop();
        wudukBuilt.push(wudukBank.splice(pos, 1)[0]);
        renderWudukScramble();
      });
      bankEl.appendChild(chip);
    });
  }

  document.getElementById('btnSurauPlayAll').addEventListener('click', () => {
    const surah = Data.SURAHS[currentSurahIdx];
    const ayatIds = surah.ayat.map((a) => a.globalId);
    playQueue = (surah.id !== 'fatihah' && Data.BISMILLAH)
      ? [Data.BISMILLAH.globalId].concat(ayatIds)
      : ayatIds;
    queuePos = 0;
    ayahRepeatLeft = repeat3Enabled ? 3 : 1;
    playAyahGlobalId(playQueue[0]);
  });

  document.getElementById('btnSurauRepeat3').addEventListener('click', () => {
    playPop();
    repeat3Enabled = !repeat3Enabled;
    const btn = document.getElementById('btnSurauRepeat3');
    btn.setAttribute('aria-pressed', repeat3Enabled ? 'true' : 'false');
    btn.textContent = repeat3Enabled ? '🔁 Ulang 3x: HIDUP' : '🔁 Ulang 3x: MATI';
    btn.classList.toggle('btn-gold', repeat3Enabled);
    btn.classList.toggle('btn-outline', !repeat3Enabled);
  });

  document.getElementById('btnSurauStop').addEventListener('click', () => {
    playPop();
    stopQariAudio();
  });

  document.querySelectorAll('#surauMainTabs .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPop();
      const target = btn.dataset.st;
      document.querySelectorAll('#surauMainTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.getElementById('surauPanelSurah').classList.toggle('hidden', target !== 'surah');
      document.getElementById('surauPanelDoa').classList.toggle('hidden', target !== 'doa');
      document.getElementById('surauPanelWuduk').classList.toggle('hidden', target !== 'wuduk');
    });
  });

  document.getElementById('btnWudukUndo').addEventListener('click', () => {
    if (!wudukBuilt.length) return;
    playPop();
    wudukBank.push(wudukBuilt.pop());
    renderWudukScramble();
  });
  document.getElementById('btnWudukReset').addEventListener('click', () => {
    playPop();
    initWudukScramble();
  });
  document.getElementById('btnWudukCheck').addEventListener('click', () => {
    const fb = document.getElementById('wudukFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');
    if (wudukBuilt.length < Data.WUDUK_STEPS.length) {
      playOops();
      fb.classList.add('is-info');
      fb.textContent = 'Susun kesemua 6 langkah wuduk dahulu ya!';
      return;
    }
    const ok = wudukBuilt.every((item, idx) => item.idx === idx);
    if (ok) {
      playCheer();
      state.surauCompletedCount += 1;
      bumpDailyMetric('surau');
      grantXp(25);
      fb.classList.add('is-success');
      fb.textContent = '💧 Alhamdulillah! Tertib Wuduk tepat sekali! Kamu dapat +25 XP!';
    } else {
      playOops();
      fb.classList.add('is-error');
      fb.textContent = 'Cuba semak nombor dan susunan anggota wuduk dari muka hingga kaki.';
    }
  });

  function openSurauModal() {
    const age = Data.normalizeAge(state.avatar && state.avatar.age);
    if (typeof Data.getRecommendedSurahIndex === 'function') {
      currentSurahIdx = Data.getRecommendedSurahIndex(age);
    }
    renderSurauSurahPanel();
    renderSurauDoaPanel();
    initWudukScramble();
    openModal('surauModal');
  }

  document.getElementById('btnCloseSurau').addEventListener('click', () => {
    playPop();
    stopQariAudio();
    closeModal('surauModal');
  });

  // ===================================================================
  // 3. SEKOLAH ILMU (PENJANA MATEMATIK TANPA HAD & DAILY SEED)
  // ===================================================================
  let schoolSubject = 'math';
  let schoolQuestions = [];
  let schoolIdx = 0;
  let schoolScore = 0;
  let schoolOutcomes = [];
  let schoolAnswered = false;
  let schoolEndlessMode = false;
  let schoolEndlessAnswered = 0;

  function buildAnalogClockSvg(hour, minute) {
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    const minAngle = minute * 6;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('width', '118');
    svg.setAttribute('height', '118');
    svg.setAttribute('aria-label', `Jam analog menunjukkan pukul ${hour}:${String(minute).padStart(2, '0')}`);

    const face = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    face.setAttribute('cx', '60');
    face.setAttribute('cy', '60');
    face.setAttribute('r', '52');
    face.setAttribute('fill', '#0f172a');
    face.setAttribute('stroke', '#facc15');
    face.setAttribute('stroke-width', '4');
    svg.appendChild(face);

    for (let h = 1; h <= 12; h++) {
      const ang = ((h * 30) - 90) * Math.PI / 180;
      const tx = 60 + Math.cos(ang) * 40;
      const ty = 60 + Math.sin(ang) * 40;
      const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      txt.setAttribute('x', String(tx));
      txt.setAttribute('y', String(ty));
      txt.setAttribute('fill', '#e2e8f0');
      txt.setAttribute('font-size', '9');
      txt.setAttribute('font-weight', '700');
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('dominant-baseline', 'central');
      txt.textContent = String(h);
      svg.appendChild(txt);
    }

    const minHand = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    minHand.setAttribute('x1', '60');
    minHand.setAttribute('y1', '60');
    minHand.setAttribute('x2', '60');
    minHand.setAttribute('y2', '24');
    minHand.setAttribute('stroke', '#14b8a6');
    minHand.setAttribute('stroke-width', '3.5');
    minHand.setAttribute('stroke-linecap', 'round');
    minHand.setAttribute('transform', `rotate(${minAngle} 60 60)`);
    svg.appendChild(minHand);

    const hrHand = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    hrHand.setAttribute('x1', '60');
    hrHand.setAttribute('y1', '60');
    hrHand.setAttribute('x2', '60');
    hrHand.setAttribute('y2', '34');
    hrHand.setAttribute('stroke', '#facc15');
    hrHand.setAttribute('stroke-width', '5');
    hrHand.setAttribute('stroke-linecap', 'round');
    hrHand.setAttribute('transform', `rotate(${hourAngle} 60 60)`);
    svg.appendChild(hrHand);

    const centerDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    centerDot.setAttribute('cx', '60');
    centerDot.setAttribute('cy', '60');
    centerDot.setAttribute('r', '4');
    centerDot.setAttribute('fill', '#ffffff');
    svg.appendChild(centerDot);

    return svg;
  }

  function startSchoolRound(subject, endless) {
    schoolSubject = subject || schoolSubject;
    schoolEndlessMode = Boolean(endless);
    schoolEndlessAnswered = 0;
    document.querySelectorAll('#schoolSubjectTabs .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.sub === schoolSubject);
    });

    const today = getTodayKey();
    const age = Data.normalizeAge(state.avatar && state.avatar.age);
    const aiSet = !schoolEndlessMode ? getCachedAiQuestions(schoolSubject, age, 5) : null;
    schoolQuestions = schoolEndlessMode
      ? [Data.generatePracticeQuestion(schoolSubject, age)]
      : (aiSet || Data.getDailyQuizSet(schoolSubject, today, 5, age));
    schoolIdx = 0;
    schoolScore = 0;
    schoolOutcomes = new Array(schoolQuestions.length).fill('pending');

    document.getElementById('schoolDailySeedBadge').textContent = schoolEndlessMode
      ? `♾️ Mod Tanpa Had (${age} Thn • +5 XP/Betul)`
      : (aiSet ? `✨ Set AI Harian (${age} Thn • ${today})` : `🎓 Umur ${age} Thn • Set Harian (${today})`);
    document.getElementById('btnSchoolFinishEndless').classList.toggle('hidden', !schoolEndlessMode);
    document.getElementById('schoolBody').classList.remove('hidden');
    document.getElementById('schoolSummary').classList.add('hidden');
    renderSchoolQuestion();
  }

  function renderSchoolQuestion() {
    const q = schoolQuestions[schoolIdx];
    schoolAnswered = false;
    document.getElementById('schoolScore').textContent = schoolEndlessMode
      ? `Tanpa Had: ${schoolScore} / ${schoolEndlessAnswered}`
      : `Skor: ${schoolScore} / ${schoolQuestions.length}`;

    const dots = document.getElementById('schoolDots');
    dots.innerHTML = '';
    const dotSliceStart = Math.max(0, schoolOutcomes.length - 10);
    schoolOutcomes.slice(dotSliceStart).forEach((st, offset) => {
      const i = dotSliceStart + offset;
      const d = document.createElement('span');
      d.className = 'q-dot';
      if (st === 'correct') d.classList.add('is-correct');
      else if (st === 'wrong') d.classList.add('is-wrong');
      else if (i === schoolIdx) d.classList.add('is-current');
      dots.appendChild(d);
    });

    document.getElementById('schoolTopic').textContent = schoolEndlessMode
      ? `Latihan #${schoolIdx + 1} • ${q.topic}`
      : `Soalan ${schoolIdx + 1}/${schoolQuestions.length} • ${q.topic}`;
    document.getElementById('schoolQuestion').textContent = q.q;

    const clockWrap = document.getElementById('schoolClockWrap');
    clockWrap.innerHTML = '';
    if (q.clock) {
      clockWrap.classList.remove('hidden');
      clockWrap.appendChild(buildAnalogClockSvg(q.clock.hour, q.clock.minute));
    } else {
      clockWrap.classList.add('hidden');
    }

    document.getElementById('schoolFeedback').classList.add('hidden');
    document.getElementById('btnSchoolNext').classList.add('hidden');

    const optWrap = document.getElementById('schoolOptions');
    optWrap.innerHTML = '';
    q.opts.forEach((text, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.textContent = text;
      btn.addEventListener('click', () => handleSchoolAnswer(i));
      optWrap.appendChild(btn);
    });
  }

  function handleSchoolAnswer(chosen) {
    if (schoolAnswered) return;
    schoolAnswered = true;
    const q = schoolQuestions[schoolIdx];
    const btns = document.querySelectorAll('#schoolOptions .quiz-opt-btn');
    btns.forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.ans) b.classList.add('is-correct');
      else if (idx === chosen) b.classList.add('is-wrong');
    });

    const fb = document.getElementById('schoolFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error');
    if (chosen === q.ans) {
      schoolScore += 1;
      schoolOutcomes[schoolIdx] = 'correct';
      bumpDailyMetric('schoolCorrect');
      playBling();
      fb.classList.add('is-success');
      if (schoolEndlessMode) {
        grantXp(5);
        fb.textContent = `✅ Betul! (+5 XP) ${q.exp}`;
      } else {
        saveState();
        fb.textContent = `✅ Betul! ${q.exp}`;
      }
    } else {
      schoolOutcomes[schoolIdx] = 'wrong';
      saveState();
      playOops();
      fb.classList.add('is-error');
      fb.textContent = `💡 Jawapan tepat ialah "${q.opts[q.ans]}". ${q.exp}`;
    }

    if (schoolEndlessMode) {
      schoolEndlessAnswered += 1;
      document.getElementById('schoolScore').textContent = `Tanpa Had: ${schoolScore} / ${schoolEndlessAnswered}`;
    } else {
      document.getElementById('schoolScore').textContent = `Skor: ${schoolScore} / ${schoolQuestions.length}`;
    }
    const nextBtn = document.getElementById('btnSchoolNext');
    nextBtn.textContent = (!schoolEndlessMode && schoolIdx + 1 >= schoolQuestions.length)
      ? 'Lihat Keputusan 🏆'
      : 'Soalan Seterusnya ➔';
    nextBtn.classList.remove('hidden');
  }

  document.getElementById('btnSchoolNext').addEventListener('click', () => {
    playPop();
    if (schoolEndlessMode) {
      const age = Data.normalizeAge(state.avatar && state.avatar.age);
      schoolQuestions.push(Data.generatePracticeQuestion(schoolSubject, age));
      schoolOutcomes.push('pending');
      schoolIdx += 1;
      renderSchoolQuestion();
      return;
    }
    if (schoolIdx + 1 < schoolQuestions.length) {
      schoolIdx += 1;
      renderSchoolQuestion();
    } else {
      document.getElementById('schoolBody').classList.add('hidden');
      document.getElementById('schoolSummary').classList.remove('hidden');
      const bonus = schoolScore >= 3 ? 30 : 15;
      state.schoolCompletedRounds += 1;
      grantXp(bonus);
      playCheer();
      document.getElementById('schoolSummaryTitle').textContent =
        schoolScore >= 4 ? 'Cemerlang, Pelajar Pintar!' : 'Usaha Yang Bagus!';
      document.getElementById('schoolSummaryDesc').textContent =
        `Skor kamu ${schoolScore} / ${schoolQuestions.length}. Kamu menerima +${bonus} XP!`;
    }
  });

  document.querySelectorAll('#schoolSubjectTabs .pill-btn').forEach((b) => {
    b.addEventListener('click', () => { playPop(); startSchoolRound(b.dataset.sub, schoolEndlessMode); });
  });
  document.getElementById('btnSchoolReplay').addEventListener('click', () => { playPop(); startSchoolRound(schoolSubject, false); });
  document.getElementById('btnSchoolEndless').addEventListener('click', () => { playPop(); startSchoolRound(schoolSubject, true); });
  document.getElementById('btnSchoolFinishEndless').addEventListener('click', () => {
    playCheer();
    schoolEndlessMode = false;
    document.getElementById('schoolBody').classList.add('hidden');
    document.getElementById('schoolSummary').classList.remove('hidden');
    document.getElementById('schoolSummaryTitle').textContent = 'Syabas, Juara Latihan Tanpa Had!';
    document.getElementById('schoolSummaryDesc').textContent =
      `Kamu telah menjawab ${schoolScore} daripada ${schoolEndlessAnswered} soalan dengan betul dalam Mod Tanpa Had!`;
  });
  document.getElementById('btnCloseSchool').addEventListener('click', () => { playPop(); closeModal('schoolModal'); });

  // ===================================================================
  // 4. PONDOK SENI (TRACING CANVAS TOUCH-ACTION: NONE)
  // ===================================================================
  let artMode = 'hijaiyah';
  let artIdx = 0;
  let artColor = '#facc15';
  let artDrawing = false;
  let artStrokes = [];
  let artCurrentStroke = null;
  const artCanvas = document.getElementById('artTracingCanvas');
  const artCtx = artCanvas.getContext('2d');

  function getCurrentArtItem() {
    return Data.TRACING_SETS[artMode][artIdx];
  }

  function renderArtCharList() {
    const list = Data.TRACING_SETS[artMode];
    const grid = document.getElementById('artCharList');
    grid.innerHTML = '';
    list.forEach((item, idx) => {
      const done = state.completedTracingIds.includes(item.id);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `char-btn${idx === artIdx ? ' is-active' : ''}${done ? ' is-done' : ''}`;
      b.textContent = item.char;
      b.addEventListener('click', () => {
        playPop();
        artIdx = idx;
        artStrokes = [];
        document.getElementById('artFeedback').classList.add('hidden');
        renderArtCharList();
        renderArtCanvas();
      });
      grid.appendChild(b);
    });
    const cur = getCurrentArtItem();
    document.getElementById('artBigChar').textContent = cur.char;
    document.getElementById('artCharName').textContent = cur.name;
    document.getElementById('artCharHint').textContent = cur.hint;
  }

  function drawArtGuideGlyph(targetCtx, cur, w, h, lineWidth) {
    const fontPx = Math.round(h * (cur.boxScale || 0.66));
    const fontFamily = (artMode === 'hijaiyah' || artMode === 'jawi_sambung') ? '"Amiri", serif' : '"Fredoka", sans-serif';
    targetCtx.font = `700 ${fontPx}px ${fontFamily}`;
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';
    if (lineWidth) targetCtx.lineWidth = lineWidth;
    return { x: w / 2, y: h / 2 + 6 };
  }

  function syncArtAgeLocks() {
    const isAge7 = Data.normalizeAge(state.avatar && state.avatar.age) === 7;
    const jawiBtn = document.getElementById('btnArtModeJawiSambung');
    const lockNote = document.getElementById('artAgeLockNote');
    if (jawiBtn) {
      jawiBtn.disabled = isAge7;
      jawiBtn.classList.toggle('is-locked', isAge7);
      jawiBtn.textContent = isAge7 ? '🔒 Jawi Sambung (8–9 Thn)' : '✨ Jawi Bersambung (8–9 Thn)';
      jawiBtn.title = isAge7 ? '🔒 Khas untuk Tahap 8–9 Tahun' : 'Latihan Jawi Bersambung';
    }
    if (lockNote) {
      lockNote.classList.toggle('hidden', !isAge7);
    }
    if (isAge7 && artMode === 'jawi_sambung') {
      artMode = 'hijaiyah';
      artIdx = 0;
      artStrokes = [];
      document.querySelectorAll('#artModeTabs .pill-btn').forEach((x) => {
        x.classList.toggle('is-active', x.dataset.mode === 'hijaiyah');
      });
    }
  }

  function drawArtTargetShape(targetCtx, cur, w, h, lineWidth, drawFill, isDashed) {
    if (artMode === 'numbers' && cur.id === '1') {
      targetCtx.save();
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.lineWidth = lineWidth || 10;
      if (isDashed) targetCtx.setLineDash([7, 6]);
      targetCtx.beginPath();
      targetCtx.moveTo(w / 2, h * 0.20);
      targetCtx.lineTo(w / 2, h * 0.80);
      targetCtx.stroke();
      targetCtx.restore();
      return;
    }
    const gPos = drawArtGuideGlyph(targetCtx, cur, w, h, lineWidth);
    if (drawFill) targetCtx.fillText(cur.char, gPos.x, gPos.y);
    if (isDashed) targetCtx.setLineDash([7, 6]);
    targetCtx.strokeText(cur.char, gPos.x, gPos.y);
  }

  function renderArtCanvas() {
    const cur = getCurrentArtItem();
    const w = artCanvas.width;
    const h = artCanvas.height;
    artCtx.clearRect(0, 0, w, h);

    artCtx.save();
    artCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    artCtx.lineWidth = 1.5;
    artCtx.setLineDash([5, 5]);
    artCtx.beginPath();
    artCtx.moveTo(0, h / 2); artCtx.lineTo(w, h / 2);
    artCtx.moveTo(w / 2, 0); artCtx.lineTo(w / 2, h);
    artCtx.stroke();
    artCtx.restore();

    artCtx.save();
    artCtx.fillStyle = 'rgba(20, 184, 166, 0.14)';
    artCtx.strokeStyle = 'rgba(94, 234, 212, 0.62)';
    const guideW = (artMode === 'numbers' && cur.id === '1') ? 10 : 3;
    drawArtTargetShape(artCtx, cur, w, h, guideW, true, true);
    artCtx.restore();

    artCtx.save();
    artCtx.fillStyle = '#facc15';
    artCtx.beginPath();
    artCtx.arc(w * cur.start[0], h * cur.start[1], 8, 0, Math.PI * 2);
    artCtx.fill();
    artCtx.restore();

    artStrokes.forEach((s) => {
      if (s.points.length < 2) return;
      artCtx.save();
      artCtx.strokeStyle = s.color;
      artCtx.lineWidth = 13;
      artCtx.lineCap = 'round';
      artCtx.lineJoin = 'round';
      artCtx.beginPath();
      artCtx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) artCtx.lineTo(s.points[i].x, s.points[i].y);
      artCtx.stroke();
      artCtx.restore();
    });
  }

  function getArtPt(ev) {
    const rect = artCanvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * artCanvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * artCanvas.height
    };
  }

  artCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (artCanvas.setPointerCapture) {
      try { artCanvas.setPointerCapture(ev.pointerId); } catch {}
    }
    artDrawing = true;
    const p = getArtPt(ev);
    artCurrentStroke = { color: artColor, points: [p, { x: p.x + 0.5, y: p.y + 0.5 }] };
    artStrokes.push(artCurrentStroke);
    renderArtCanvas();
  });

  artCanvas.addEventListener('pointermove', (ev) => {
    if (!artDrawing || !artCurrentStroke) return;
    ev.preventDefault();
    artCurrentStroke.points.push(getArtPt(ev));
    renderArtCanvas();
  });

  const endArtStroke = () => { artDrawing = false; artCurrentStroke = null; };
  artCanvas.addEventListener('pointerup', endArtStroke);
  artCanvas.addEventListener('pointercancel', endArtStroke);

  document.querySelectorAll('#artModeTabs .pill-btn').forEach((b) => {
    b.addEventListener('click', () => {
      const isAge7 = Data.normalizeAge(state.avatar && state.avatar.age) === 7;
      if (b.dataset.mode === 'jawi_sambung' && isAge7) {
        playOops();
        const fb = document.getElementById('artFeedback');
        fb.classList.remove('hidden', 'is-success', 'is-error');
        fb.classList.add('is-info');
        fb.textContent = '🔒 Khas untuk Tahap 8–9 Tahun';
        return;
      }
      playPop();
      artMode = b.dataset.mode;
      artIdx = 0;
      artStrokes = [];
      document.querySelectorAll('#artModeTabs .pill-btn').forEach((x) => x.classList.toggle('is-active', x === b));
      document.getElementById('artFeedback').classList.add('hidden');
      renderArtCharList();
      renderArtCanvas();
    });
  });

  document.querySelectorAll('#artSwatches .swatch-btn').forEach((b) => {
    b.addEventListener('click', () => {
      playPop();
      artColor = b.dataset.col;
      document.querySelectorAll('#artSwatches .swatch-btn').forEach((x) => x.classList.toggle('is-active', x === b));
    });
  });

  document.getElementById('btnArtClear').addEventListener('click', () => {
    playPop();
    artStrokes = [];
    document.getElementById('artFeedback').classList.add('hidden');
    renderArtCanvas();
  });

  document.getElementById('btnArtVerify').addEventListener('click', () => {
    const cur = getCurrentArtItem();
    const fb = document.getElementById('artFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');

    const w = artCanvas.width;
    const h = artCanvas.height;

    function createStrokeMaskCanvas(strokeW) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const cx = c.getContext('2d');
      cx.lineCap = 'round';
      cx.lineJoin = 'round';
      cx.strokeStyle = '#ffffff';
      cx.lineWidth = strokeW;
      artStrokes.forEach((s) => {
        if (s.points.length < 2) return;
        cx.beginPath();
        cx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) cx.lineTo(s.points[i].x, s.points[i].y);
        cx.stroke();
      });
      return cx.getImageData(0, 0, w, h).data;
    }

    // 1. Kanvas strok pengguna untuk pengiraan ketepatan (precision) & liputan (coverage)
    const userPrecImg = createStrokeMaskCanvas(13);
    const userCovImg = createStrokeMaskCanvas(24);

    // 2. Offscreen Hit-Mask Canvas (zon sah 34px pada koordinat tepat garisan panduan)
    const hitMaskCanvas = document.createElement('canvas');
    hitMaskCanvas.width = w;
    hitMaskCanvas.height = h;
    const hCtx = hitMaskCanvas.getContext('2d');
    hCtx.fillStyle = '#ffffff';
    hCtx.strokeStyle = '#ffffff';
    drawArtTargetShape(hCtx, cur, w, h, 34, !(artMode === 'numbers' && cur.id === '1'), false);
    const hitImg = hCtx.getImageData(0, 0, w, h).data;

    let totalUserPixels = 0;
    let hitUserPixels = 0;
    for (let idx = 3; idx < userPrecImg.length; idx += 4) {
      if (userPrecImg[idx] > 20) {
        totalUserPixels += 1;
        if (hitImg[idx] > 20) hitUserPixels += 1;
      }
    }

    if (totalUserPixels < 140) {
      playOops();
      fb.classList.add('is-info');
      fb.textContent = 'Ikut garisan huruf atau nombor di kanvas dahulu ya!';
      return;
    }

    const precision = hitUserPixels / totalUserPixels;

    // 3. Liputan teras huruf/nombor sasaran (coverage >= 58%, precision >= 72%)
    const coreMaskCanvas = document.createElement('canvas');
    coreMaskCanvas.width = w;
    coreMaskCanvas.height = h;
    const cCtx = coreMaskCanvas.getContext('2d');
    cCtx.fillStyle = '#ffffff';
    cCtx.strokeStyle = '#ffffff';
    drawArtTargetShape(cCtx, cur, w, h, (artMode === 'numbers' && cur.id === '1') ? 10 : 6, !(artMode === 'numbers' && cur.id === '1'), false);
    const coreImg = cCtx.getImageData(0, 0, w, h).data;

    let corePixels = 0;
    let coveredPixels = 0;
    for (let idx = 3; idx < coreImg.length; idx += 4) {
      if (coreImg[idx] > 40) {
        corePixels += 1;
        if (userCovImg[idx] > 20) coveredPixels += 1;
      }
    }
    const coverage = corePixels > 0 ? coveredPixels / corePixels : 0;

    if (precision >= 0.72 && coverage >= 0.58) {
      playCheer();
      const first = !state.completedTracingIds.includes(cur.id);
      if (first) state.completedTracingIds.push(cur.id);
      bumpDailyMetric('art');
      grantXp(first ? 20 : 8);
      fb.classList.add('is-success');
      fb.textContent = first
        ? `✍️ Kemas sekali (${Math.round(precision * 100)}% tepat)! "${cur.name}" berjaya (+20 XP)!`
        : `🌟 Latihan ulang "${cur.name}" berjaya (+8 XP)!`;
      renderArtCharList();
    } else {
      playOops();
      fb.classList.add('is-error');
      fb.textContent = 'Hampir tepat! Cuba ikut garisan putus-putus perlahan-lahan ya!';
    }
  });

  document.getElementById('btnCloseArt').addEventListener('click', () => { playPop(); closeModal('artModal'); });

  // ===================================================================
  // 5. PADANG CERGAS (MISI CERGAS 60 SAAT)
  // ===================================================================
  let fieldIdx = 0;
  let fieldSec = 60;
  let fieldInterval = null;
  let fieldRunning = false;

  function updateFieldVisual() {
    const m = Data.ACTIVE_MISSIONS[fieldIdx];
    document.getElementById('fieldCategory').textContent = m.category;
    document.getElementById('fieldCounter').textContent = `${fieldIdx + 1} / ${Data.ACTIVE_MISSIONS.length}`;
    document.getElementById('fieldEmoji').textContent = m.emoji;
    document.getElementById('fieldTitle').textContent = m.title;
    document.getElementById('fieldTip').textContent = m.tip;
    document.getElementById('fieldTimerSec').textContent = String(fieldSec);

    const ring = document.getElementById('fieldRingProgress');
    ring.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - fieldSec / 60));
    ring.style.stroke = fieldSec <= 10 ? '#facc15' : '#14b8a6';
    document.getElementById('btnFieldStart').textContent = fieldRunning ? '⏸️ Rehat Kejap' : '▶️ Mula 60s';
  }

  function stopFieldTimer() {
    fieldRunning = false;
    if (fieldInterval) { clearInterval(fieldInterval); fieldInterval = null; }
    updateFieldVisual();
  }

  document.getElementById('btnFieldStart').addEventListener('click', () => {
    playPop();
    if (fieldRunning) { stopFieldTimer(); return; }
    if (fieldSec <= 0) fieldSec = 60;
    fieldRunning = true;
    updateFieldVisual();
    fieldInterval = setInterval(() => {
      fieldSec -= 1;
      if (fieldSec <= 0) {
        fieldSec = 0;
        stopFieldTimer();
        playGentleBell();
        const fb = document.getElementById('fieldFeedback');
        fb.classList.remove('hidden', 'is-success', 'is-error');
        fb.classList.add('is-info');
        fb.textContent = '🔔 60 saat tamat! Tekan "Saya Dah Buat!" untuk bonus +25 XP.';
      } else {
        updateFieldVisual();
      }
    }, 1000);
  });

  document.getElementById('btnFieldNext').addEventListener('click', () => {
    playPop();
    stopFieldTimer();
    fieldSec = 60;
    fieldIdx = (fieldIdx + 1) % Data.ACTIVE_MISSIONS.length;
    document.getElementById('fieldFeedback').classList.add('hidden');
    updateFieldVisual();
  });

  document.getElementById('btnFieldDone').addEventListener('click', () => {
    stopFieldTimer();
    playCheer();
    state.completedFieldCount += 1;
    bumpDailyMetric('field');
    grantXp(25);
    const fb = document.getElementById('fieldFeedback');
    fb.classList.remove('hidden', 'is-info', 'is-error');
    fb.classList.add('is-success');
    fb.textContent = '🎉 Hebat! Minda cergas, badan sihat! Kamu dapat +25 XP!';
    fieldSec = 60;
    updateFieldVisual();
  });

  document.getElementById('btnCloseField').addEventListener('click', () => {
    playPop();
    stopFieldTimer();
    closeModal('fieldModal');
  });

  // ===================================================================
  // 6. KEBUN MINI, PENGESAN ALAM, KITAR SEMULA & TIDUR DI RUMAH
  // ===================================================================
  function openGardenModal() {
    const stage = Math.min(4, state.gardenWaterCount || 0);
    const icons = ['🌱', '🌿', '🪴', '🌷', '🌺🍓'];
    const labels = [
      'Biji Benih Baharu — Perlukan air untuk bercambah!',
      'Tahap 1: Tunas Muda mula keluar!',
      'Tahap 2: Daun hijau makin rimbun!',
      'Tahap 3: Bunga mekar di Kebun Mini!',
      'Tahap 4: Pokok Subur & Berbuah!'
    ];
    document.getElementById('gardenStageVisual').textContent = icons[stage];
    document.getElementById('gardenStageText').textContent = labels[stage];

    const wateredThisDay = state.lastGardenWaterDay === state.gameDay;
    const btn = document.getElementById('btnGardenWater');
    btn.disabled = wateredThisDay;
    btn.textContent = wateredThisDay
      ? `✅ Sudah Disiram Pada Hari ${state.gameDay}`
      : '🚿 Siram Pokok Hari Ini (+15 XP)';
    document.getElementById('gardenFeedback').classList.add('hidden');
    openModal('gardenModal');
  }

  document.getElementById('btnGardenWater').addEventListener('click', () => {
    if (state.lastGardenWaterDay === state.gameDay) return;
    state.lastGardenWaterDay = state.gameDay;
    state.gardenWaterCount += 1;
    bumpDailyMetric('garden');
    playCheer();
    grantXp(15);
    openGardenModal();
    const fb = document.getElementById('gardenFeedback');
    fb.classList.remove('hidden');
    fb.classList.add('is-success');
    fb.textContent = '🚿 Pokok semakin membesar di peta Kampung Ilmu! (+15 XP)';
  });
  document.getElementById('btnCloseGarden').addEventListener('click', () => { playPop(); closeModal('gardenModal'); });

  // Pengesan Alam (Hilang daripada peta selepas dikaji hari ini)
  const NATURE_ICON_POS = {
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
  function getLitterIconCol(item) {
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

  let activeCritter = null;
  function openNatureModal(critter) {
    activeCritter = critter;
    const natEl = document.getElementById('natureEmoji');
    const [col, row] = NATURE_ICON_POS[critter.id] || [0, 0];
    natEl.textContent = '';
    natEl.className = 'sprite-icon-nature';
    natEl.setAttribute('role', 'img');
    natEl.setAttribute('aria-label', critter.name);
    natEl.style.backgroundPosition = `${col * 25}% ${row * 100}%`;
    document.getElementById('natureName').textContent = critter.name;
    document.getElementById('natureFact').textContent = critter.fact;
    document.getElementById('natureProgressText').textContent =
      `${state.collectedCritters.length} / ${Data.NATURE_CRITTERS.length} Kad Dikumpul`;

    const studiedToday = state.studiedNatureToday.includes(critter.id);
    const alreadyCollected = state.collectedCritters.includes(critter.id);
    const btn = document.getElementById('btnNatureCollect');
    btn.disabled = studiedToday;
    if (studiedToday) {
      btn.textContent = '✅ Sudah Dikaji Hari Ini';
    } else if (alreadyCollected) {
      btn.textContent = '🔍 Selesai Kaji Hari Ini (+5 XP)';
    } else {
      btn.textContent = '🃏 Simpan Kad Fakta (+15 XP)';
    }
    document.getElementById('natureFeedback').classList.add('hidden');
    openModal('natureModal');
  }

  document.getElementById('btnNatureCollect').addEventListener('click', () => {
    if (!activeCritter || state.studiedNatureToday.includes(activeCritter.id)) return;
    const isNew = !state.collectedCritters.includes(activeCritter.id);
    if (isNew) state.collectedCritters.push(activeCritter.id);
    state.studiedNatureToday.push(activeCritter.id);
    bumpDailyMetric('nature');
    const xpGain = isNew ? 15 : 5;
    playCheer();
    grantXp(xpGain);
    openNatureModal(activeCritter);
    const fb = document.getElementById('natureFeedback');
    fb.classList.remove('hidden');
    fb.classList.add('is-success');
    fb.textContent = isNew
      ? `🃏 Kad Fakta "${activeCritter.name}" disimpan! (+15 XP)`
      : `🔍 Kajian alam "${activeCritter.name}" selesai untuk hari ini! (+5 XP)`;
  });
  document.getElementById('btnCloseNature').addEventListener('click', () => { playPop(); closeModal('natureModal'); });

  // Kitar Semula (Hilang daripada peta selepas dimasukkan ke tong tepat)
  let activeLitter = null;
  function openRecycleModal(litter) {
    activeLitter = litter;
    const litEl = document.getElementById('recycleEmoji');
    const col = getLitterIconCol(litter);
    litEl.textContent = '';
    litEl.className = 'sprite-icon-litter';
    litEl.setAttribute('role', 'img');
    litEl.setAttribute('aria-label', litter.name);
    litEl.style.backgroundPosition = `${(col * 100) / 3}% 0%`;
    document.getElementById('recycleName').textContent = litter.name;
    document.getElementById('recycleHint').textContent = `Petunjuk: ${litter.hint} Pilih tong kitar semula yang tepat!`;
    document.getElementById('recycleFeedback').classList.add('hidden');
    openModal('recycleModal');
  }

  document.querySelectorAll('#recycleBins .bin-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!activeLitter) return;
      const fb = document.getElementById('recycleFeedback');
      fb.classList.remove('hidden', 'is-success', 'is-error');
      if (btn.dataset.bin === activeLitter.bin) {
        if (!state.recycledLitter.includes(activeLitter.id)) {
          state.recycledLitter.push(activeLitter.id);
          state.totalRecycledCount += 1;
          bumpDailyMetric('recycled');
        }
        playCheer();
        grantXp(15);
        fb.classList.add('is-success');
        fb.textContent = `♻️ Tepat sekali! "${activeLitter.name}" masuk ke Tong ${activeLitter.bin.toUpperCase()}! (+15 XP)`;
        activeLitter = null;
      } else {
        playOops();
        fb.classList.add('is-error');
        fb.textContent = 'Ops, bukan tong itu! Biru = Kertas, Coklat = Kaca, Jingga = Tin & Plastik.';
      }
    });
  });
  document.getElementById('btnCloseRecycle').addEventListener('click', () => { playPop(); closeModal('recycleModal'); });

  // Rumah & Katil Tidur (Hari Baharu menjana set sampah & haiwan baharu)
  function openHomeSleepModal() {
    const phase = getDayPhaseInfo();
    document.getElementById('homeSleepPhaseMsg').textContent =
      `Sekarang Hari ${state.gameDay} (${phase.label}). Tidur di katil akan menyimpan semua kemajuan dan memulakan Hari ${state.gameDay + 1} dengan misi, sampah & hidupan baharu!`;
    document.getElementById('homeSleepFeedback').classList.add('hidden');
    openModal('homeSleepModal');
  }

  document.getElementById('btnSleepNow').addEventListener('click', () => {
    playCheer();
    state.gameDay += 1;
    state.recycledLitter = [];
    state.studiedNatureToday = [];
    state.dailyMetrics = defaultDailyMetrics();
    gameDayElapsedSec = 0;
    grantXp(15);
    const fb = document.getElementById('homeSleepFeedback');
    fb.classList.remove('hidden');
    fb.classList.add('is-success');
    fb.textContent = `🌞 Selamat Pagi! Hari ${state.gameDay} bermula dengan +15 XP Bonus Tidur Awal! (Baki masa skrin: ${formatMmSs(sessionRemainingSec)})`;
    updateHud();
  });
  document.getElementById('btnCloseHomeSleep').addEventListener('click', () => { playPop(); closeModal('homeSleepModal'); });

  // Misi Khas Harian Tok Ketua
  function getTokKetuaProgress() {
    const quest = Data.getDailyTokKetuaQuest(state.dailyDate, state.gameDay);
    const metrics = state.dailyMetrics || defaultDailyMetrics();
    const rows = quest.goals.map((g) => {
      const current = Math.min(g.target, metrics[g.metric] || 0);
      return { label: g.label, current, target: g.target, met: (metrics[g.metric] || 0) >= g.target };
    });
    return {
      quest,
      rows,
      allMet: rows.every((r) => r.met),
      claimed: state.tokKetuaClaimedDay === state.gameDay
    };
  }

  function openTokKetuaModal() {
    const tk = getTokKetuaProgress();
    document.getElementById('tokKetuaQuestTitle').textContent = tk.quest.title;
    document.getElementById('tokKetuaQuestDesc').textContent = tk.quest.desc;

    const goalsWrap = document.getElementById('tokKetuaGoals');
    goalsWrap.innerHTML = '';
    tk.rows.forEach((r) => {
      const row = document.createElement('div');
      row.className = `tk-goal-row${r.met ? ' is-met' : ''}`;
      const lbl = document.createElement('span');
      lbl.style.fontWeight = '700';
      lbl.textContent = r.label;
      const pill = document.createElement('span');
      pill.className = 'zone-chip';
      pill.style.marginBottom = '0';
      pill.textContent = r.met ? `✓ ${r.target}/${r.target}` : `${r.current}/${r.target}`;
      row.appendChild(lbl);
      row.appendChild(pill);
      goalsWrap.appendChild(row);
    });

    const btn = document.getElementById('btnTokKetuaClaim');
    btn.disabled = tk.claimed || !tk.allMet;
    if (tk.claimed) {
      btn.textContent = '✅ Ganjaran Hari Ini Sudah Dituntut';
    } else if (tk.allMet) {
      btn.textContent = `🎁 Tuntut Ganjaran (+${tk.quest.rewardXp} XP)`;
    } else {
      btn.textContent = '⏳ Selesaikan Tugasan Di Atas Dahulu';
    }

    document.getElementById('tokKetuaFeedback').classList.add('hidden');
    openModal('tokKetuaModal');
  }

  document.getElementById('btnTokKetuaClaim').addEventListener('click', () => {
    const tk = getTokKetuaProgress();
    if (tk.claimed || !tk.allMet) return;
    state.tokKetuaClaimedDay = state.gameDay;
    playCheer();
    grantXp(tk.quest.rewardXp || 20);
    openTokKetuaModal();
    const fb = document.getElementById('tokKetuaFeedback');
    fb.classList.remove('hidden', 'is-error');
    fb.classList.add('is-success');
    fb.textContent = `🎉 Syabas! Tok Ketua hadiahkan +${tk.quest.rewardXp || 20} XP kepada kamu!`;
  });
  document.getElementById('btnCloseTokKetua').addEventListener('click', () => { playPop(); closeModal('tokKetuaModal'); });

  // ===================================================================
  // 7. DEWAN TROFI, KEDAI HIAS KAMPUNG & KUPON IBU BAPA
  // ===================================================================
  function renderHallModal() {
    const tiers = { bronze: [0, 0], silver: [0, 0], gold: [0, 0], platinum: [0, 0] };
    const tGrid = document.getElementById('hallTrophyGrid');
    tGrid.innerHTML = '';

    Data.TROPHIES.forEach((t) => {
      const unlocked = state.unlockedTrophies.includes(t.id);
      tiers[t.tier][1] += 1;
      if (unlocked) tiers[t.tier][0] += 1;

      const card = document.createElement('div');
      card.className = `trophy-item${unlocked ? ' is-unlocked' : ''}`;

      const ico = document.createElement('div');
      ico.style.fontSize = '1.6rem';
      ico.textContent = unlocked ? t.medal : '🔒';

      const info = document.createElement('div');
      const nm = document.createElement('div');
      nm.style.fontWeight = '800';
      nm.style.color = '#facc15';
      nm.textContent = t.title;
      const ds = document.createElement('div');
      ds.style.fontSize = '0.78rem';
      ds.style.color = '#cbd5e1';
      const tierName = TIER_LABELS[t.tier] || t.tier;
      ds.textContent = `${tierName.toUpperCase()} • ${t.desc}`;
      info.appendChild(nm);
      info.appendChild(ds);
      card.appendChild(ico);
      card.appendChild(info);
      tGrid.appendChild(card);
    });

    document.getElementById('hallBronze').textContent = `${tiers.bronze[0]}/${tiers.bronze[1]}`;
    document.getElementById('hallSilver').textContent = `${tiers.silver[0]}/${tiers.silver[1]}`;
    document.getElementById('hallGold').textContent = `${tiers.gold[0]}/${tiers.gold[1]}`;
    document.getElementById('hallPlatinum').textContent = `${tiers.platinum[0]}/${tiers.platinum[1]}`;

    const avail = Math.max(0, state.xp - state.spentXp);
    document.getElementById('hallShopXp').textContent = `${avail} XP`;
    const cosXpEl = document.getElementById('hallCosmeticXp');
    if (cosXpEl) cosXpEl.textContent = `${avail} XP`;
    document.getElementById('hallCouponXp').textContent = `${avail} XP`;

    // Kedai Hias Kampung
    const decoGrid = document.getElementById('hallDecoGrid');
    decoGrid.innerHTML = '';
    Data.SHOP_DECORATIONS.forEach((d) => {
      const owned = state.purchasedDecorations.includes(d.id);
      const card = document.createElement('div');
      card.className = 'shop-card';

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.style.fontWeight = '800';
      title.textContent = `${d.emoji} ${d.name}`;
      const desc = document.createElement('div');
      desc.style.fontSize = '0.78rem';
      desc.style.color = '#cbd5e1';
      desc.textContent = `${d.desc} (${d.cost} XP)`;
      left.appendChild(title);
      left.appendChild(desc);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn-sm ${owned ? 'btn-teal' : 'btn-gold'}`;
      btn.textContent = owned ? '✓ Dipasang' : `Beli ${d.cost}`;
      btn.disabled = owned || avail < d.cost;
      btn.addEventListener('click', () => {
        const curAvail = Math.max(0, state.xp - state.spentXp);
        if (owned || curAvail < d.cost) return;
        state.spentXp += d.cost;
        state.purchasedDecorations.push(d.id);
        saveState();
        playCheer();
        evaluateTrophies();
        updateHud();
        renderHallModal();
      });

      card.appendChild(left);
      card.appendChild(btn);
      decoGrid.appendChild(card);
    });

    // Gaya & Aksesori Watak (Cosmetics)
    const cosGrid = document.getElementById('hallCosmeticGrid');
    if (cosGrid) {
      cosGrid.innerHTML = '';
      if (!Array.isArray(state.purchasedCosmetics)) state.purchasedCosmetics = [];
      if (!Array.isArray(state.equippedCosmetics)) state.equippedCosmetics = [];
      (Data.SHOP_COSMETICS || []).forEach((item) => {
        const owned = state.purchasedCosmetics.includes(item.id);
        const equipped = state.equippedCosmetics.includes(item.id);
        const card = document.createElement('div');
        card.className = 'shop-card';

        const left = document.createElement('div');
        const title = document.createElement('div');
        title.style.fontWeight = '800';
        title.textContent = `${item.emoji} ${item.name}`;
        const desc = document.createElement('div');
        desc.style.fontSize = '0.78rem';
        desc.style.color = '#cbd5e1';
        desc.textContent = `${item.desc} (${item.cost} XP)`;
        left.appendChild(title);
        left.appendChild(desc);

        const btn = document.createElement('button');
        btn.type = 'button';
        if (!owned) {
          btn.className = 'btn btn-sm btn-gold';
          btn.textContent = `Beli ${item.cost}`;
          btn.disabled = avail < item.cost;
          btn.addEventListener('click', () => {
            const curAvail = Math.max(0, state.xp - state.spentXp);
            if (curAvail < item.cost) return;
            state.spentXp += item.cost;
            if (!state.purchasedCosmetics.includes(item.id)) state.purchasedCosmetics.push(item.id);
            if (!state.equippedCosmetics.includes(item.id)) state.equippedCosmetics.push(item.id);
            saveState();
            playCheer();
            updateHud();
            renderHallModal();
          });
        } else {
          btn.className = `btn btn-sm ${equipped ? 'btn-teal' : 'btn-blue'}`;
          btn.textContent = equipped ? '✓ Dipakai' : 'Pakai';
          btn.addEventListener('click', () => {
            playPop();
            if (equipped) {
              state.equippedCosmetics = state.equippedCosmetics.filter((id) => id !== item.id);
            } else {
              state.equippedCosmetics.push(item.id);
            }
            saveState();
            renderHallModal();
          });
        }

        card.appendChild(left);
        card.appendChild(btn);
        cosGrid.appendChild(card);
      });
    }

    // Kupon Ibu Bapa
    const cGrid = document.getElementById('hallCouponGrid');
    cGrid.innerHTML = '';
    state.coupons.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'shop-card';

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.style.fontWeight = '800';
      title.textContent = `${c.emoji || '🎁'} ${c.title}`;
      const cost = document.createElement('div');
      cost.style.fontSize = '0.78rem';
      cost.style.color = '#5eead4';
      cost.textContent = `${c.cost} XP`;
      left.appendChild(title);
      left.appendChild(cost);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-gold btn-sm';
      btn.textContent = '🎟️ Tebus';
      btn.disabled = avail < c.cost;
      btn.addEventListener('click', () => {
        const curAvail = Math.max(0, state.xp - state.spentXp);
        if (curAvail < c.cost) return;
        state.spentXp += c.cost;
        const stamp = new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
        state.redeemedHistory.unshift(`${c.emoji || '🎁'} ${c.title} (${c.cost} XP) — ${getTodayKey()} ${stamp}`);
        state.redeemedHistory = state.redeemedHistory.slice(0, 12);
        saveState();
        playCheer();
        updateHud();
        renderHallModal();
      });

      card.appendChild(left);
      card.appendChild(btn);
      cGrid.appendChild(card);
    });

    const histList = document.getElementById('hallRedeemedList');
    histList.innerHTML = '';
    if (!state.redeemedHistory.length) {
      const li = document.createElement('li');
      li.textContent = 'Belum ada kupon ditebus.';
      histList.appendChild(li);
    } else {
      state.redeemedHistory.forEach((entry) => {
        const li = document.createElement('li');
        li.textContent = entry;
        histList.appendChild(li);
      });
    }
  }

  document.querySelectorAll('#hallTabs .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPop();
      const target = btn.dataset.ht;
      document.querySelectorAll('#hallTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.getElementById('hallPanelTrophies').classList.toggle('hidden', target !== 'trophies');
      document.getElementById('hallPanelShop').classList.toggle('hidden', target !== 'shop');
      document.getElementById('hallPanelCosmetics').classList.toggle('hidden', target !== 'cosmetics');
      document.getElementById('hallPanelCoupons').classList.toggle('hidden', target !== 'coupons');
    });
  });

  document.getElementById('btnOpenHall').addEventListener('click', () => {
    playPop();
    renderHallModal();
    openModal('hallModal');
  });
  document.getElementById('btnCloseHall').addEventListener('click', () => { playPop(); closeModal('hallModal'); });

  // ===================================================================
  // 8. ZON IBU BAPA (LAPORAN MINI, PIN, KUPON CRUD, EXPORT/IMPORT)
  // ===================================================================
  let parentDraftMins = state.screenTimeLimitMins || 20;

  function renderParentDashboard() {
    document.getElementById('repXp').textContent = `${state.xp} XP`;
    document.getElementById('repTrophies').textContent = `${state.unlockedTrophies.length}/${Data.TROPHIES.length}`;
    document.getElementById('repMath').textContent = String(state.schoolCompletedRounds);
    document.getElementById('repSurau').textContent = String(state.surauCompletedCount);
    document.getElementById('repRecycle').textContent = String(state.totalRecycledCount);
    document.getElementById('repGarden').textContent = `Tahap ${Math.min(4, state.gardenWaterCount)}`;
    document.getElementById('repDays').textContent = String(state.gameDay);

    document.getElementById('pInputName').value = state.avatar.name || 'Juara Cilik';
    const ageSel = document.getElementById('pSelectAge');
    if (ageSel) ageSel.value = String(Data.normalizeAge(state.avatar && state.avatar.age));
    document.getElementById('pInputPin').value = '';
    parentDraftMins = state.screenTimeLimitMins || 20;
    document.querySelectorAll('#pDurationPills .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.mins) === parentDraftMins);
    });
    document.getElementById('pToggleHardLock').checked = Boolean(state.hardLockOnTimeout);

    // Populasi pilihan Zon Solat JAKIM & pratonton jadual
    const zSel = document.getElementById('pPrayerZoneSelect');
    if (zSel && zSel.options.length === 0 && Array.isArray(Data.JAKIM_ZONES)) {
      Data.JAKIM_ZONES.forEach((z) => {
        const opt = document.createElement('option');
        opt.value = z.code;
        opt.textContent = z.label;
        zSel.appendChild(opt);
      });
    }
    if (zSel) zSel.value = state.prayerZone || 'SGR01';
    document.getElementById('pTogglePrayerReminder').checked = state.prayerReminderEnabled !== false;
    document.getElementById('pTogglePrayerPinOnly').checked = Boolean(state.prayerPinOnly);
    fetchPrayerSchedule(state.prayerZone || 'SGR01', false);

    document.getElementById('parentSaveFeedback').classList.add('hidden');
    document.getElementById('pSaveCodeMsg').classList.add('hidden');

    const cList = document.getElementById('pCouponList');
    cList.innerHTML = '';
    state.coupons.forEach((c, idx) => {
      const row = document.createElement('div');
      row.className = 'parent-coupon-row';
      const txt = document.createElement('span');
      txt.textContent = `${c.emoji || '🎁'} ${c.title} (${c.cost} XP)`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-danger btn-sm';
      del.textContent = 'Padam';
      del.addEventListener('click', () => {
        playPop();
        state.coupons.splice(idx, 1);
        saveState();
        renderParentDashboard();
      });
      row.appendChild(txt);
      row.appendChild(del);
      cList.appendChild(row);
    });

    const slotList = document.getElementById('pSlotManageList');
    if (slotList) {
      slotList.innerHTML = '';
      [0, 1, 2].forEach((idx) => {
        const sl = store.slots[idx];
        const row = document.createElement('div');
        row.className = 'parent-coupon-row';
        const txt = document.createElement('span');
        if (!sl || !sl.avatarCreated) {
          txt.textContent = `Slot ${idx + 1}: Kosong`;
        } else {
          const av = sl.avatar || {};
          txt.textContent = `Slot ${idx + 1}: ${av.name || 'Juara'} (${Data.normalizeAge(av.age)} Thn • ${sl.xp || 0} XP)`;
        }
        row.appendChild(txt);
        if (sl && sl.avatarCreated) {
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'btn btn-danger btn-sm';
          del.textContent = 'Padam Slot';
          del.addEventListener('click', () => {
            if (!window.confirm(`Padam profil Slot ${idx + 1} (${(sl.avatar && sl.avatar.name) || 'Adik'})?`)) return;
            playPop();
            store.slots[idx] = null;
            if (idx === activeSlotIdx) {
              const nextActive = [0, 1, 2].find((k) => store.slots[k] && store.slots[k].avatarCreated);
              activeSlotIdx = typeof nextActive === 'number' ? nextActive : 0;
              store.activeSlot = activeSlotIdx;
              state = buildRuntimeState(store.slots[activeSlotIdx]);
            }
            persistStore();
            updateHud();
            renderStartPage();
            renderParentDashboard();
          });
          row.appendChild(del);
        }
        slotList.appendChild(row);
      });
    }
  }

  document.getElementById('btnOpenParent').addEventListener('click', () => {
    playPop();
    document.getElementById('parentPinInput').value = '';
    document.getElementById('parentPinError').classList.add('hidden');
    document.getElementById('parentPinGate').classList.remove('hidden');
    document.getElementById('parentDashboard').classList.add('hidden');
    openModal('parentModal');
  });

  document.getElementById('btnCloseParent').addEventListener('click', () => {
    playPop();
    closeModal('parentModal');
  });

  document.getElementById('btnVerifyParentPin').addEventListener('click', () => {
    const val = document.getElementById('parentPinInput').value.trim();
    const err = document.getElementById('parentPinError');
    if (val === (state.parentPin || '1234')) {
      playBling();
      err.classList.add('hidden');
      document.getElementById('parentPinGate').classList.add('hidden');
      document.getElementById('parentDashboard').classList.remove('hidden');
      renderParentDashboard();
    } else {
      playOops();
      err.classList.remove('hidden');
    }
  });

  document.querySelectorAll('#pDurationPills .pill-btn').forEach((b) => {
    b.addEventListener('click', () => {
      playPop();
      parentDraftMins = Number(b.dataset.mins) || 20;
      document.querySelectorAll('#pDurationPills .pill-btn').forEach((x) => x.classList.toggle('is-active', x === b));
    });
  });

  document.getElementById('btnParentSave').addEventListener('click', () => {
    const nm = document.getElementById('pInputName').value.trim();
    const newPin = document.getElementById('pInputPin').value.trim();
    const fb = document.getElementById('parentSaveFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');

    if (newPin && !/^\d{4}$/.test(newPin)) {
      playOops();
      fb.classList.add('is-error');
      fb.textContent = 'PIN baharu mestilah tepat 4 digit angka.';
      return;
    }

    if (nm) state.avatar.name = nm;
    const prevAge = Data.normalizeAge(state.avatar.age);
    const ageSel = document.getElementById('pSelectAge');
    const newAge = ageSel ? Data.normalizeAge(ageSel.value) : prevAge;
    const ageChanged = newAge !== prevAge;
    if (ageSel) state.avatar.age = newAge;
    if (newPin) state.parentPin = newPin;
    state.screenTimeLimitMins = parentDraftMins;
    state.hardLockOnTimeout = document.getElementById('pToggleHardLock').checked;
    const pickedZone = document.getElementById('pPrayerZoneSelect').value || 'SGR01';
    const zoneChanged = pickedZone !== state.prayerZone;
    state.prayerZone = pickedZone;
    state.prayerReminderEnabled = document.getElementById('pTogglePrayerReminder').checked;
    state.prayerPinOnly = document.getElementById('pTogglePrayerPinOnly').checked;
    saveState();
    updateHud();
    renderStartPage();
    if (ageChanged) prefetchAiDailySyllabus(state.avatar.age);
    if (zoneChanged) fetchPrayerSchedule(state.prayerZone, false);
    playCheer();
    fb.classList.add('is-success');
    fb.textContent = newPin ? '✅ Tetapan, Zon Solat & PIN baharu disimpan!' : '✅ Tetapan ibu bapa & Zon Solat disimpan!';
    document.getElementById('pInputPin').value = '';
  });

  document.getElementById('btnParentResetTimer').addEventListener('click', () => {
    playPop();
    sessionRemainingSec = (state.screenTimeLimitMins || 20) * 60;
    gameDayElapsedSec = 0;
    timeoutShown = false;
    timerPaused = false;
    saveState();
    updateHud();
    renderStartPage();
    const fb = document.getElementById('parentSaveFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error');
    fb.classList.add('is-info');
    fb.textContent = `⏱️ Masa sesi diset semula kepada ${state.screenTimeLimitMins} minit.`;
  });

  document.getElementById('btnParentAddCoupon').addEventListener('click', () => {
    const emoji = document.getElementById('pCouponEmoji').value.trim() || '🎁';
    const title = document.getElementById('pCouponTitle').value.trim();
    const cost = Math.max(10, Math.min(500, Number(document.getElementById('pCouponCost').value) || 50));
    if (!title) { playOops(); return; }
    state.coupons.push({ id: `c_${Date.now()}`, emoji, title, cost });
    saveState();
    document.getElementById('pCouponTitle').value = '';
    playBling();
    renderParentDashboard();
  });

  // Export & Import Save Code (UTF-8 Base64)
  function encodeSaveCode(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return `CQ2:${btoa(bin)}`;
  }

  function decodeSaveCode(codeStr) {
    const clean = codeStr.trim();
    const payload = clean.replace(/^CQ[23]:/, '');
    const bin = atob(payload);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  }

  document.getElementById('btnExportSave').addEventListener('click', () => {
    saveState();
    const code = encodeSaveCode(state);
    const area = document.getElementById('pSaveCodeArea');
    area.value = code;
    area.select();
    const msg = document.getElementById('pSaveCodeMsg');
    msg.classList.remove('hidden', 'is-error');
    msg.classList.add('is-success');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    playBling();
    msg.textContent = '📤 Kod simpanan dijana! Salin dan simpan kod ini di tempat selamat.';
  });

  document.getElementById('btnImportSave').addEventListener('click', () => {
    const raw = document.getElementById('pSaveCodeArea').value;
    const msg = document.getElementById('pSaveCodeMsg');
    msg.classList.remove('hidden', 'is-success', 'is-error');
    try {
      const imported = decodeSaveCode(raw);
      if (!imported || typeof imported !== 'object' || !imported.avatar) {
        throw new Error('Format kod tidak sah');
      }
      const cleaned = sanitizeSlotState(imported, store.shared);
      cleaned.avatarCreated = true;
      store.slots[activeSlotIdx] = cleaned;
      state = buildRuntimeState(cleaned);
      sessionRemainingSec = state.sessionRemainingSec;
      gameDayElapsedSec = state.gameDayElapsedSec || 0;
      timeoutShown = sessionRemainingSec <= 0;
      saveState();
      updateHud();
      renderStartPage();
      renderParentDashboard();
      playCheer();
      msg.classList.add('is-success');
      msg.textContent = `📥 Kemajuan berjaya dipulihkan ke Slot ${activeSlotIdx + 1}!`;
    } catch {
      playOops();
      msg.classList.add('is-error');
      msg.textContent = 'Kod simpanan tidak sah. Pastikan anda menampal kod CQ2/CQ3 yang lengkap.';
    }
  });

  document.getElementById('btnParentResetAll').addEventListener('click', () => {
    if (!window.confirm('Padam kesemua 3 profil CilikQuest dan cipta watak baharu?')) return;
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(LEGACY_KEY);
    store.shared = createDefaultShared();
    store.slots = [null, null, null];
    activeSlotIdx = 0;
    store.activeSlot = 0;
    state = buildRuntimeState(null);
    sessionRemainingSec = 20 * 60;
    gameDayElapsedSec = 0;
    timeoutShown = false;
    closeModal('parentModal');
    if (worldEngine) worldEngine.resetPlayerToHome();
    updateHud();
    openStartPage();
  });

  // ===================================================================
  // 8B. WAKTU SOLAT REAL-TIME JAKIM (API + CACHE LUAR TALIAN)
  // ===================================================================
  const PRAYER_CACHE_KEY = 'cilikquest_prayer_cache_v1';
  const DEFAULT_PRAYER_TIMES = { fajr: '05:55', dhuhr: '13:14', asr: '16:33', maghrib: '19:18', isha: '20:30' };
  let cachedPrayerSchedule = Object.assign({}, DEFAULT_PRAYER_TIMES);

  function toHhMm(val) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      const d = new Date(val > 1e11 ? val : val * 1000);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    if (typeof val === 'string') {
      const m = val.match(/(\d{1,2}):(\d{2})/);
      if (m) return `${String(Number(m[1])).padStart(2, '0')}:${m[2]}`;
    }
    return null;
  }

  function parsePrayerApiResponse(json, dateObj) {
    if (!json || typeof json !== 'object') return null;
    const arr = Array.isArray(json.prayers)
      ? json.prayers
      : (Array.isArray(json.prayerTime) ? json.prayerTime : null);
    if (!arr || !arr.length) return null;

    const dayNum = dateObj.getDate();
    const ddStr = String(dayNum).padStart(2, '0');
    const todayIso = getTodayKey();
    const matched = arr.find((item) => {
      if (item && Number(item.day) === dayNum) return true;
      if (item && typeof item.date === 'string') {
        return item.date === todayIso || item.date.startsWith(`${ddStr}-`);
      }
      return false;
    }) || arr[Math.min(arr.length - 1, Math.max(0, dayNum - 1))];

    if (!matched) return null;
    return {
      fajr: toHhMm(matched.fajr) || DEFAULT_PRAYER_TIMES.fajr,
      dhuhr: toHhMm(matched.dhuhr) || DEFAULT_PRAYER_TIMES.dhuhr,
      asr: toHhMm(matched.asr) || DEFAULT_PRAYER_TIMES.asr,
      maghrib: toHhMm(matched.maghrib) || DEFAULT_PRAYER_TIMES.maghrib,
      isha: toHhMm(matched.isha) || DEFAULT_PRAYER_TIMES.isha
    };
  }

  function renderPrayerSchedulePreview(times, zone, statusText) {
    const wrap = document.getElementById('pPrayerSchedulePreview');
    if (!wrap) return;
    wrap.innerHTML = '';
    (Data.PRAYER_META || []).forEach((p) => {
      const chip = document.createElement('span');
      chip.className = 'prayer-chip';
      chip.textContent = `${p.name}: ${(times && times[p.key]) || '--:--'}`;
      wrap.appendChild(chip);
    });
    const note = document.createElement('div');
    note.style.width = '100%';
    note.style.marginTop = '4px';
    note.style.fontSize = '0.76rem';
    note.style.color = '#94a3b8';
    note.textContent = `Zon ${zone} • ${statusText}`;
    wrap.appendChild(note);
  }

  async function fetchPrayerSchedule(zone, forceRefresh) {
    const rawZone = zone || 'SGR01';
    const activeZone = rawZone === 'NSN01' ? 'NGS01' : rawZone;
    const todayKey = getTodayKey();
    let localCache = null;
    try {
      const raw = localStorage.getItem(PRAYER_CACHE_KEY);
      if (raw) localCache = JSON.parse(raw);
    } catch {}

    if (!forceRefresh && localCache && localCache.zone === activeZone && localCache.date === todayKey && localCache.times) {
      cachedPrayerSchedule = localCache.times;
      renderPrayerSchedulePreview(cachedPrayerSchedule, activeZone, 'Jadual JAKIM Tersimpan (Luar Talian Sedia)');
      return cachedPrayerSchedule;
    }

    try {
      const res = await fetch(`https://api.waktusolat.app/v2/solat/${encodeURIComponent(activeZone)}`);
      if (!res.ok) throw new Error('HTTP error');
      const data = await res.json();
      const parsed = parsePrayerApiResponse(data, new Date());
      if (!parsed) throw new Error('Jadual kosong');
      cachedPrayerSchedule = parsed;
      try {
        localStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify({ date: todayKey, zone: activeZone, times: parsed }));
      } catch {}
      renderPrayerSchedulePreview(cachedPrayerSchedule, activeZone, `Jadual Rasmi JAKIM (${todayKey})`);
      return cachedPrayerSchedule;
    } catch {
      if (localCache && localCache.zone === activeZone && localCache.times) {
        cachedPrayerSchedule = localCache.times;
        renderPrayerSchedulePreview(cachedPrayerSchedule, activeZone, 'Menggunakan Cache Luar Talian');
      } else {
        cachedPrayerSchedule = Object.assign({}, DEFAULT_PRAYER_TIMES);
        renderPrayerSchedulePreview(cachedPrayerSchedule, activeZone, 'Mod Luar Talian (Jadual Sandaran)');
      }
      return cachedPrayerSchedule;
    }
  }

  let prayerCountdownSec = 0;
  let prayerCountdownInterval = null;
  let prayerPrevTimerPaused = false;

  function clearPrayerCountdown() {
    if (prayerCountdownInterval) {
      clearInterval(prayerCountdownInterval);
      prayerCountdownInterval = null;
    }
  }

  function closePrayerModalAndResume() {
    clearPrayerCountdown();
    prayerCountdownSec = 0;
    closeModal('prayerModal');
    timerPaused = sessionRemainingSec > 0 ? prayerPrevTimerPaused : true;
    syncBgmState();
  }

  function showPrayerNotification(prayerName, timeStr, isDemo) {
    clearPrayerCountdown();
    const prayerModalEl = document.getElementById('prayerModal');
    if (prayerModalEl && prayerModalEl.classList.contains('hidden')) {
      prayerPrevTimerPaused = timerPaused;
    }
    timerPaused = true;
    playGentleBell();

    document.getElementById('prayerModalZoneBadge').textContent = isDemo
      ? `Zon ${state.prayerZone || 'SGR01'} • Mod Ujian Demo`
      : `Zon ${state.prayerZone || 'SGR01'} • Waktu Solat JAKIM`;
    document.getElementById('prayerModalMsg').textContent =
      `🕌 Dah masuk waktu ${prayerName} (${timeStr})! Masa permainan direhatkan seketika — jom ambil wuduk & solat dulu ya!`;

    const pinBox = document.getElementById('prayerParentPinBox');
    pinBox.classList.add('hidden');
    document.getElementById('prayerParentPinError').classList.add('hidden');
    document.getElementById('prayerParentPinInput').value = '';

    const doneBtn = document.getElementById('btnPrayerDone');
    doneBtn.disabled = true;

    if (state.prayerPinOnly) {
      prayerCountdownSec = 999999;
      doneBtn.textContent = '🔒 Kunci Solat Penuh (Minta PIN Ibu Bapa)';
      pinBox.classList.remove('hidden');
    } else {
      prayerCountdownSec = isDemo ? 15 : 300;
      const updatePrayerLabel = () => {
        doneBtn.textContent = isDemo
          ? `⏳ Mod Ujian Demo... (${prayerCountdownSec}s)`
          : `⏳ Pergi Solat Dulu... (${formatMmSs(prayerCountdownSec)})`;
      };
      updatePrayerLabel();

      prayerCountdownInterval = setInterval(() => {
        prayerCountdownSec -= 1;
        if (prayerCountdownSec <= 0) {
          clearPrayerCountdown();
          prayerCountdownSec = 0;
          doneBtn.disabled = false;
          doneBtn.textContent = '🤲 Saya Dah Solat! (+15 XP)';
        } else {
          updatePrayerLabel();
        }
      }, 1000);
    }

    openModal('prayerModal');
    syncBgmState();
  }

  function parseMinutes(hhmm) {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return -1;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function checkPrayerTimeNow() {
    if (!state.avatarCreated || state.prayerReminderEnabled === false) return;
    if (!document.getElementById('prayerModal').classList.contains('hidden')) return;
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    for (let i = 0; i < (Data.PRAYER_META || []).length; i++) {
      const p = Data.PRAYER_META[i];
      const timeStr = cachedPrayerSchedule && cachedPrayerSchedule[p.key];
      const pMins = parseMinutes(timeStr);
      if (pMins >= 0 && nowMins >= pMins && nowMins <= pMins + 2) {
        if (!state.notifiedPrayersToday.includes(p.key)) {
          state.notifiedPrayersToday.push(p.key);
          saveState();
          showPrayerNotification(p.name, timeStr, false);
        }
        break;
      }
    }
  }

  document.getElementById('btnPrayerDone').addEventListener('click', () => {
    if (state.prayerPinOnly || prayerCountdownSec > 0) return;
    playCheer();
    state.surauCompletedCount += 1;
    bumpDailyMetric('surau');
    grantXp(15);
    closePrayerModalAndResume();
  });
  document.getElementById('btnPrayerParentToggle').addEventListener('click', () => {
    playPop();
    const box = document.getElementById('prayerParentPinBox');
    box.classList.toggle('hidden');
    document.getElementById('prayerParentPinError').classList.add('hidden');
    document.getElementById('prayerParentPinInput').value = '';
  });
  document.getElementById('btnPrayerParentUnlock').addEventListener('click', () => {
    const val = document.getElementById('prayerParentPinInput').value.trim();
    const err = document.getElementById('prayerParentPinError');
    if (val === (state.parentPin || '1234')) {
      playBling();
      err.classList.add('hidden');
      closePrayerModalAndResume();
    } else {
      playOops();
      err.classList.remove('hidden');
    }
  });
  document.getElementById('btnRefreshPrayer').addEventListener('click', () => {
    playPop();
    const zone = document.getElementById('pPrayerZoneSelect').value || state.prayerZone || 'SGR01';
    fetchPrayerSchedule(zone, true);
  });
  document.getElementById('btnTestPrayerNotify').addEventListener('click', () => {
    const zone = document.getElementById('pPrayerZoneSelect').value || state.prayerZone || 'SGR01';
    state.prayerZone = zone;
    const sampleTime = (cachedPrayerSchedule && cachedPrayerSchedule.dhuhr) || '13:15';
    showPrayerNotification('Zohor', sampleTime, true);
  });

  // ===================================================================
  // 8C. GELANGGANG WARISAN (MOD 1ST-PERSON POV: CONGKAK, MAIN GULI & KAD WARISAN)
  // ===================================================================
  const povSprites = {
    congkak: new Image(),
    marbles: new Image(),
    guliBg: new Image()
  };
  povSprites.congkak.onload = () => { if (congkakPits.length === 16) renderCongkakBoard(); };
  povSprites.marbles.onload = () => {
    if (congkakPits.length === 16) renderCongkakBoard();
    if (guliTargets.length > 0) renderGuliCanvas();
  };
  povSprites.guliBg.onload = () => { if (guliTargets.length > 0) renderGuliCanvas(); };
  povSprites.congkak.src = 'assets/sprites/congkak_pov.png';
  povSprites.marbles.src = 'assets/sprites/guli_marbles.png';
  povSprites.guliBg.src = 'assets/sprites/gelanggang_guli_pov.png';

  function isImgReady(img) {
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  function drawMarbleSprite(targetCtx, colorIdx, cx, cy, size) {
    const idx = ((colorIdx % 5) + 5) % 5;
    if (isImgReady(povSprites.marbles)) {
      targetCtx.save();
      targetCtx.imageSmoothingEnabled = false;
      targetCtx.drawImage(povSprites.marbles, idx * 64, 0, 64, 64, Math.round(cx - size / 2), Math.round(cy - size / 2), size, size);
      targetCtx.restore();
      return;
    }
    const fallbackCols = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#e2e8f0'];
    targetCtx.fillStyle = fallbackCols[idx];
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, size * 0.45, 0, Math.PI * 2);
    targetCtx.fill();
  }

  // Susunan 16 petak: 0..6 = Pemain (bawah kiri->kanan), 7 = Rumah Pemain (kanan),
  // 8..14 = Pak Long (atas kanan->kiri), 15 = Rumah Pak Long (kiri)
  const congkakCanvas = document.getElementById('congkakCanvas');
  const congkakCtx = congkakCanvas.getContext('2d');
  const CONGKAK_RECT = { x: 12, y: 15, w: 616, h: 159 };
  const CONGKAK_PIT_REL_X = [0.237, 0.325, 0.413, 0.500, 0.588, 0.677, 0.764];
  const CONGKAK_SLOTS = (() => {
    const slots = new Array(16);
    for (let i = 0; i <= 6; i++) {
      slots[i] = {
        idx: i,
        cx: CONGKAK_RECT.x + CONGKAK_PIT_REL_X[i] * CONGKAK_RECT.w,
        cy: CONGKAK_RECT.y + 0.675 * CONGKAK_RECT.h,
        isRumah: false,
        side: 'player'
      };
    }
    slots[7] = {
      idx: 7,
      cx: CONGKAK_RECT.x + 0.860 * CONGKAK_RECT.w,
      cy: CONGKAK_RECT.y + 0.505 * CONGKAK_RECT.h,
      isRumah: true,
      side: 'player'
    };
    for (let i = 8; i <= 14; i++) {
      slots[i] = {
        idx: i,
        cx: CONGKAK_RECT.x + CONGKAK_PIT_REL_X[14 - i] * CONGKAK_RECT.w,
        cy: CONGKAK_RECT.y + 0.340 * CONGKAK_RECT.h,
        isRumah: false,
        side: 'ai'
      };
    }
    slots[15] = {
      idx: 15,
      cx: CONGKAK_RECT.x + 0.138 * CONGKAK_RECT.w,
      cy: CONGKAK_RECT.y + 0.505 * CONGKAK_RECT.h,
      isRumah: true,
      side: 'ai'
    };
    return slots;
  })();

  let congkakPits = [];
  let congkakTurn = 'player';
  let congkakAnimating = false;
  let congkakHighlightPit = -1;
  let congkakTimer = null;

  function initCongkakGame() {
    if (congkakTimer) { clearTimeout(congkakTimer); congkakTimer = null; }
    congkakPits = [5, 5, 5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5, 5, 5, 0];
    congkakTurn = 'player';
    congkakAnimating = false;
    congkakHighlightPit = -1;
    document.getElementById('congkakQuizBox').classList.add('hidden');
    document.getElementById('congkakFeedback').classList.add('hidden');
    renderCongkakBoard();
  }

  function drawRoundedBadge(tCtx, cx, cy, text, bg, border, txtCol) {
    tCtx.font = '700 10.5px Fredoka, sans-serif';
    const padX = 7;
    const bw = Math.max(22, Math.ceil(tCtx.measureText(text).width) + padX * 2);
    const bh = 16;
    const x = Math.round(cx - bw / 2);
    const y = Math.round(cy - bh / 2);
    tCtx.save();
    tCtx.fillStyle = bg;
    tCtx.strokeStyle = border;
    tCtx.lineWidth = 1.5;
    tCtx.beginPath();
    tCtx.roundRect(x, y, bw, bh, 8);
    tCtx.fill();
    tCtx.stroke();
    tCtx.fillStyle = txtCol;
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.fillText(text, cx, cy + 0.5);
    tCtx.restore();
  }

  function renderCongkakBoard() {
    document.getElementById('congkakScoreText').textContent = `Rumah Kamu: ${congkakPits[7] || 0} • Pak Long: ${congkakPits[15] || 0}`;

    const turnEl = document.getElementById('congkakTurnText');
    if (congkakAnimating) {
      turnEl.textContent = congkakTurn === 'player' ? '⏳ Mengagih guli kamu...' : '⏳ Giliran Pak Long mengagih...';
    } else if (congkakTurn === 'done') {
      turnEl.textContent = '🏁 Pusingan Congkak Tamat!';
    } else {
      turnEl.textContent = congkakTurn === 'player'
        ? 'Giliran Kamu! Sentuh lubang kayu baris bawah (1–7).'
        : 'Giliran Pak Long...';
    }

    const w = congkakCanvas.width;
    const h = congkakCanvas.height;
    congkakCtx.clearRect(0, 0, w, h);

    if (isImgReady(povSprites.congkak)) {
      congkakCtx.imageSmoothingEnabled = false;
      congkakCtx.drawImage(povSprites.congkak, CONGKAK_RECT.x, CONGKAK_RECT.y, CONGKAK_RECT.w, CONGKAK_RECT.h);
    } else {
      congkakCtx.fillStyle = '#92400e';
      congkakCtx.beginPath();
      congkakCtx.roundRect(CONGKAK_RECT.x, CONGKAK_RECT.y, CONGKAK_RECT.w, CONGKAK_RECT.h, 75);
      congkakCtx.fill();
    }

    congkakCtx.font = '700 10px Nunito, sans-serif';
    congkakCtx.fillStyle = '#fef3c7';
    congkakCtx.textAlign = 'left';
    congkakCtx.textBaseline = 'middle';
    congkakCtx.fillText('▲ Pak Long', 10, 9);
    congkakCtx.textAlign = 'right';
    congkakCtx.fillText('Kamu ▼', w - 10, h - 9);

    for (let idx = 0; idx < 16; idx++) {
      const slot = CONGKAK_SLOTS[idx];
      const count = congkakPits[idx] || 0;
      const playable = congkakTurn === 'player' && !congkakAnimating && idx <= 6 && count > 0;
      const isHighlight = congkakHighlightPit === idx;

      if (playable || isHighlight) {
        congkakCtx.save();
        congkakCtx.strokeStyle = isHighlight ? '#5eead4' : 'rgba(250, 204, 21, 0.85)';
        congkakCtx.lineWidth = isHighlight ? 3 : 2;
        congkakCtx.beginPath();
        congkakCtx.arc(slot.cx, slot.cy, slot.isRumah ? 27 : 20, 0, Math.PI * 2);
        congkakCtx.stroke();
        congkakCtx.restore();
      }

      const shown = Math.min(count, slot.isRumah ? 18 : 10);
      const maxRadius = slot.isRumah ? 17 : 11;
      const mSize = slot.isRumah ? 12 : 11;
      for (let k = 0; k < shown; k++) {
        const ang = k * 2.39996 + idx * 0.7;
        const frac = shown === 1 ? 0 : Math.sqrt((k + 0.5) / shown);
        const mx = slot.cx + Math.cos(ang) * maxRadius * frac;
        const my = slot.cy + Math.sin(ang) * maxRadius * 0.84 * frac;
        congkakCtx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        congkakCtx.beginPath();
        congkakCtx.ellipse(mx, my + 3, mSize * 0.38, mSize * 0.2, 0, 0, Math.PI * 2);
        congkakCtx.fill();
        drawMarbleSprite(congkakCtx, idx + k, mx, my, mSize);
      }

      if (slot.idx === 15) {
        drawRoundedBadge(congkakCtx, slot.cx, 13, `Pak Long: ${count}`, 'rgba(15, 23, 42, 0.92)', '#94a3b8', '#f8fafc');
      } else if (slot.idx === 7) {
        drawRoundedBadge(congkakCtx, slot.cx, h - 13, `Kamu: ${count}`, 'rgba(15, 23, 42, 0.92)', '#facc15', '#facc15');
      } else if (slot.side === 'ai') {
        drawRoundedBadge(congkakCtx, slot.cx, 10, String(count), 'rgba(15, 23, 42, 0.88)', isHighlight ? '#5eead4' : '#64748b', '#e2e8f0');
      } else {
        drawRoundedBadge(
          congkakCtx,
          slot.cx,
          h - 10,
          String(count),
          playable ? 'rgba(30, 58, 138, 0.94)' : 'rgba(15, 23, 42, 0.88)',
          isHighlight ? '#5eead4' : (playable ? '#facc15' : '#64748b'),
          playable ? '#facc15' : '#cbd5e1'
        );
      }
    }
  }

  congkakCanvas.addEventListener('pointerdown', (ev) => {
    if (congkakTurn !== 'player' || congkakAnimating) return;
    const rect = congkakCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const mx = ((ev.clientX - rect.left) / rect.width) * congkakCanvas.width;
    const my = ((ev.clientY - rect.top) / rect.height) * congkakCanvas.height;

    let bestIdx = -1;
    let bestDist = Infinity;
    for (let idx = 0; idx <= 6; idx++) {
      if (congkakPits[idx] <= 0) continue;
      const slot = CONGKAK_SLOTS[idx];
      const d = Math.hypot(mx - slot.cx, my - slot.cy);
      if (d <= 28 && d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    }
    if (bestIdx >= 0) {
      startCongkakMove(bestIdx, 'player');
    }
  });

  function checkCongkakFinished() {
    let pSum = 0;
    let aSum = 0;
    for (let i = 0; i <= 6; i++) pSum += congkakPits[i];
    for (let i = 8; i <= 14; i++) aSum += congkakPits[i];
    if (pSum > 0 && aSum > 0) return false;

    for (let i = 0; i <= 6; i++) { congkakPits[7] += congkakPits[i]; congkakPits[i] = 0; }
    for (let i = 8; i <= 14; i++) { congkakPits[15] += congkakPits[i]; congkakPits[i] = 0; }
    congkakTurn = 'done';
    congkakAnimating = false;
    congkakHighlightPit = -1;
    renderCongkakBoard();
    showCongkakCountQuiz();
    return true;
  }

  function showCongkakCountQuiz() {
    const myCount = congkakPits[7];
    const aiCount = congkakPits[15];
    const total = myCount + aiCount;
    const quizBox = document.getElementById('congkakQuizBox');
    const prompt = document.getElementById('congkakQuizPrompt');
    const optsWrap = document.getElementById('congkakQuizOptions');
    prompt.textContent = `🧮 Kira-Kira Congkak! Rumah Kamu (${myCount}) + Rumah Pak Long (${aiCount}) = Berapa jumlah guli semuanya?`;
    optsWrap.innerHTML = '';

    const choices = new Set([total, total + 3, Math.max(10, total - 4)]);
    while (choices.size < 3) choices.add(total + choices.size + 1);
    Array.from(choices).sort((a, b) => a - b).forEach((val) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn';
      b.textContent = `${val} Biji Guli`;
      b.addEventListener('click', () => {
        const fb = document.getElementById('congkakFeedback');
        fb.classList.remove('hidden', 'is-success', 'is-error');
        optsWrap.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        const winNote = myCount >= aiCount ? 'Kamu menang pusingan ini!' : 'Bagus cubaan melawan Pak Long!';
        if (val === total) {
          playCheer();
          state.tradisiWins = (state.tradisiWins || 0) + 1;
          grantXp(25);
          fb.classList.add('is-success');
          fb.textContent = `🎉 Tepat! Jumlahnya ${total} biji guli. ${winNote} (+25 XP)`;
        } else {
          playPop();
          state.tradisiWins = (state.tradisiWins || 0) + 1;
          grantXp(15);
          fb.classList.add('is-success');
          fb.textContent = `👏 ${myCount} + ${aiCount} = ${total} biji guli. ${winNote} (+15 XP penyertaan)`;
        }
      });
      optsWrap.appendChild(b);
    });
    quizBox.classList.remove('hidden');
  }

  function runAiCongkakTurn() {
    if (checkCongkakFinished()) return;
    const choices = [];
    for (let i = 8; i <= 14; i++) {
      if (congkakPits[i] > 0) choices.push(i);
    }
    if (!choices.length) { checkCongkakFinished(); return; }
    // Utamakan lubang yang tepat masuk ke rumah sendiri (15)
    const ideal = choices.find((idx) => idx + congkakPits[idx] === 15);
    const pick = ideal !== undefined ? ideal : choices[Math.floor(Math.random() * choices.length)];
    startCongkakMove(pick, 'ai');
  }

  function startCongkakMove(startIdx, side) {
    if (congkakAnimating || congkakPits[startIdx] <= 0) return;
    congkakAnimating = true;
    let hand = congkakPits[startIdx];
    congkakPits[startIdx] = 0;
    let pos = startIdx;
    playPop();
    renderCongkakBoard();

    function step() {
      pos = (pos + 1) % 16;
      if (side === 'player' && pos === 15) pos = 0;
      if (side === 'ai' && pos === 7) pos = 8;

      congkakPits[pos] += 1;
      hand -= 1;
      congkakHighlightPit = pos;
      renderCongkakBoard();

      if (hand > 0) {
        congkakTimer = setTimeout(step, 95);
        return;
      }

      // Syarat tembak jika jatuh di lubang sendiri yang tadinya kosong
      const isOwnPit = side === 'player' ? (pos >= 0 && pos <= 6) : (pos >= 8 && pos <= 14);
      if (isOwnPit && congkakPits[pos] === 1) {
        const opp = 14 - pos;
        if (congkakPits[opp] > 0) {
          const ownRumah = side === 'player' ? 7 : 15;
          congkakPits[ownRumah] += congkakPits[opp] + 1;
          congkakPits[pos] = 0;
          congkakPits[opp] = 0;
          playBling();
        }
      }

      congkakAnimating = false;
      congkakHighlightPit = -1;
      if (checkCongkakFinished()) return;

      const landedRumah = (side === 'player' && pos === 7) || (side === 'ai' && pos === 15);
      if (landedRumah) {
        renderCongkakBoard();
        if (side === 'ai') {
          congkakTimer = setTimeout(runAiCongkakTurn, 450);
        }
      } else {
        congkakTurn = side === 'player' ? 'ai' : 'player';
        renderCongkakBoard();
        if (congkakTurn === 'ai') {
          congkakTimer = setTimeout(runAiCongkakTurn, 450);
        }
      }
    }

    congkakTimer = setTimeout(step, 95);
  }

  document.getElementById('btnCongkakReset').addEventListener('click', () => {
    playPop();
    initCongkakGame();
  });

  // --- MINI-GAME 2: MAIN GULI KAMPUNG (1ST-PERSON POV CANVAS) ---
  const guliCanvas = document.getElementById('guliCanvas');
  const guliCtx = guliCanvas.getContext('2d');
  const GULI_RING = { x: 240, y: 162, rx: 62, ry: 34 };
  let guliTargets = [];
  let guliShooter = { x: 240, y: 240, vx: 0, vy: 0, r: 6.5, moving: false };
  let guliShotsLeft = 6;
  let guliOutCount = 0;
  let guliAngleDeg = 0;
  let guliPower = 55;
  let guliPowerDir = 1;
  let guliCharging = false;
  let guliRafId = null;

  function resetGuliGame() {
    guliShotsLeft = 6;
    guliOutCount = 0;
    guliAngleDeg = 0;
    guliPower = 55;
    guliPowerDir = 1;
    guliCharging = false;
    document.getElementById('guliAngleRange').value = '0';
    document.getElementById('guliPowerFill').style.width = '55%';
    document.getElementById('guliFeedback').classList.add('hidden');
    guliShooter = { x: 240, y: 240, vx: 0, vy: 0, r: 6.5, moving: false };
    const offsets = [[0, 0], [-19, -9], [19, -9], [-17, 10], [17, 10]];
    const spriteOrder = [0, 1, 2, 3, 2];
    guliTargets = offsets.map(([ox, oy], i) => ({
      x: GULI_RING.x + ox,
      y: GULI_RING.y + oy,
      vx: 0,
      vy: 0,
      r: 6,
      spriteIdx: spriteOrder[i],
      out: false
    }));
    updateGuliHud();
  }

  function updateGuliHud() {
    document.getElementById('guliShotsText').textContent = `Baki Lontaran: ${guliShotsLeft}`;
    document.getElementById('guliScoreText').textContent = `Guli Keluar: ${guliOutCount} / ${guliTargets.length}`;
  }

  function finishGuliRoundCheck() {
    const fb = document.getElementById('guliFeedback');
    if (guliOutCount >= guliTargets.length) {
      playCheer();
      state.tradisiWins = (state.tradisiWins || 0) + 1;
      grantXp(20);
      fb.classList.remove('hidden', 'is-info', 'is-error');
      fb.classList.add('is-success');
      fb.textContent = '🏆 Semua 5 guli berjaya dikeluarkan dari bulatan! Bonus Juara +20 XP!';
      return;
    }
    if (guliShotsLeft <= 0) {
      playPop();
      if (guliOutCount > 0) state.tradisiWins = (state.tradisiWins || 0) + 1;
      fb.classList.remove('hidden', 'is-success', 'is-error');
      fb.classList.add('is-info');
      fb.textContent = `🎯 Lontaran tamat! Kamu mengeluarkan ${guliOutCount} daripada ${guliTargets.length} guli. Tekan Main Semula untuk cuba lagi!`;
      return;
    }
    guliShooter.x = 240;
    guliShooter.y = 240;
    guliShooter.vx = 0;
    guliShooter.vy = 0;
  }

  function stepGuliPhysics() {
    if (guliCharging) {
      guliPower += guliPowerDir * 2.4;
      if (guliPower >= 100) { guliPower = 100; guliPowerDir = -1; }
      else if (guliPower <= 18) { guliPower = 18; guliPowerDir = 1; }
      document.getElementById('guliPowerFill').style.width = `${Math.round(guliPower)}%`;
    }

    const allBalls = [guliShooter].concat(guliTargets.filter((t) => !t.out));
    let anyMoving = false;
    allBalls.forEach((b) => {
      if (Math.hypot(b.vx, b.vy) > 0.08) {
        anyMoving = true;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.982;
        b.vy *= 0.982;
        if (b.x - b.r < 12) { b.x = 12 + b.r; b.vx = Math.abs(b.vx) * 0.78; }
        if (b.x + b.r > guliCanvas.width - 12) { b.x = guliCanvas.width - 12 - b.r; b.vx = -Math.abs(b.vx) * 0.78; }
        if (b.y - b.r < 75) { b.y = 75 + b.r; b.vy = Math.abs(b.vy) * 0.78; }
        if (b.y + b.r > guliCanvas.height - 10) { b.y = guliCanvas.height - 10 - b.r; b.vy = -Math.abs(b.vy) * 0.78; }
      } else {
        b.vx = 0;
        b.vy = 0;
      }
    });

    for (let i = 0; i < allBalls.length; i++) {
      for (let j = i + 1; j < allBalls.length; j++) {
        const a = allBalls[i];
        const b = allBalls[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap; a.y -= ny * overlap;
          b.x += nx * overlap; b.y += ny * overlap;
          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const relVel = dvx * nx + dvy * ny;
          if (relVel > 0) {
            a.vx -= relVel * nx * 0.92;
            a.vy -= relVel * ny * 0.92;
            b.vx += relVel * nx * 0.92;
            b.vy += relVel * ny * 0.92;
            playPop();
          }
        }
      }
    }

    let knockedNow = false;
    guliTargets.forEach((t) => {
      const nx = (t.x - GULI_RING.x) / (GULI_RING.rx + 4);
      const ny = (t.y - GULI_RING.y) / (GULI_RING.ry + 4);
      if (!t.out && (nx * nx + ny * ny) > 1) {
        t.out = true;
        guliOutCount += 1;
        knockedNow = true;
        playBling();
        grantXp(8);
      }
    });
    if (knockedNow) updateGuliHud();

    if (guliShooter.moving && !anyMoving) {
      guliShooter.moving = false;
      finishGuliRoundCheck();
    }
  }

  function renderGuliCanvas() {
    if (!guliTargets.length) return;
    const w = guliCanvas.width;
    const h = guliCanvas.height;
    guliCtx.clearRect(0, 0, w, h);

    if (isImgReady(povSprites.guliBg)) {
      guliCtx.imageSmoothingEnabled = false;
      guliCtx.drawImage(povSprites.guliBg, 0, 0, w, h);
    } else {
      guliCtx.fillStyle = '#854d0e';
      guliCtx.fillRect(0, 0, w, h);
      guliCtx.fillStyle = '#a16207';
      guliCtx.fillRect(10, 10, w - 20, h - 20);
      guliCtx.strokeStyle = '#fef3c7';
      guliCtx.lineWidth = 3;
      guliCtx.beginPath();
      guliCtx.ellipse(GULI_RING.x, GULI_RING.y, GULI_RING.rx, GULI_RING.ry, 0, 0, Math.PI * 2);
      guliCtx.stroke();
    }

    // Penunjuk zon sasaran halus sejajar bulatan kapur putih
    guliCtx.save();
    guliCtx.strokeStyle = 'rgba(254, 243, 199, 0.32)';
    guliCtx.lineWidth = 1.5;
    guliCtx.setLineDash([5, 5]);
    guliCtx.beginPath();
    guliCtx.ellipse(GULI_RING.x, GULI_RING.y, GULI_RING.rx, GULI_RING.ry, 0, 0, Math.PI * 2);
    guliCtx.stroke();
    guliCtx.restore();

    // Garisan panduan bidikan kontras tinggi + kepala anak panah sebelum melontar
    if (!guliShooter.moving && guliShotsLeft > 0 && guliOutCount < guliTargets.length) {
      const rad = (guliAngleDeg - 90) * (Math.PI / 180);
      const aimLen = 98;
      const ex = guliShooter.x + Math.cos(rad) * aimLen;
      const ey = guliShooter.y + Math.sin(rad) * aimLen;
      guliCtx.save();
      guliCtx.lineCap = 'round';
      // Garis asas gelap untuk kontras jelas atas pasir kuning
      guliCtx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      guliCtx.lineWidth = 4.5;
      guliCtx.beginPath();
      guliCtx.moveTo(guliShooter.x, guliShooter.y);
      guliCtx.lineTo(ex, ey);
      guliCtx.stroke();
      // Garis terang putus-putus putih
      guliCtx.strokeStyle = '#ffffff';
      guliCtx.lineWidth = 2.2;
      guliCtx.setLineDash([7, 5]);
      guliCtx.beginPath();
      guliCtx.moveTo(guliShooter.x, guliShooter.y);
      guliCtx.lineTo(ex, ey);
      guliCtx.stroke();
      // Aksen merah putus-putus berselang
      guliCtx.strokeStyle = '#ef4444';
      guliCtx.lineDashOffset = -6;
      guliCtx.beginPath();
      guliCtx.moveTo(guliShooter.x, guliShooter.y);
      guliCtx.lineTo(ex, ey);
      guliCtx.stroke();
      guliCtx.setLineDash([]);
      // Kepala anak panah (arrowhead) di hujung arah bidikan
      guliCtx.translate(ex, ey);
      guliCtx.rotate(rad);
      guliCtx.fillStyle = '#ef4444';
      guliCtx.strokeStyle = '#0f172a';
      guliCtx.lineWidth = 2;
      guliCtx.beginPath();
      guliCtx.moveTo(9, 0);
      guliCtx.lineTo(-5, -6);
      guliCtx.lineTo(-5, 6);
      guliCtx.closePath();
      guliCtx.fill();
      guliCtx.stroke();
      guliCtx.restore();
    }

    // Lukis guli sasaran bersaiz proporsional + bayang lembut
    guliTargets.forEach((t) => {
      if (t.out) return;
      guliCtx.fillStyle = 'rgba(15, 23, 42, 0.36)';
      guliCtx.beginPath();
      guliCtx.ellipse(t.x, t.y + t.r * 0.72, t.r * 0.9, t.r * 0.42, 0, 0, Math.PI * 2);
      guliCtx.fill();
      drawMarbleSprite(guliCtx, t.spriteIdx, t.x, t.y, t.r * 2.15);
    });

    // Lukis guli induk pemain + lingkaran penanda dwilapisan berkejelasan tinggi
    guliCtx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    guliCtx.beginPath();
    guliCtx.ellipse(guliShooter.x, guliShooter.y + guliShooter.r * 0.75, guliShooter.r, guliShooter.r * 0.46, 0, 0, Math.PI * 2);
    guliCtx.fill();

    guliCtx.save();
    guliCtx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    guliCtx.lineWidth = 3.5;
    guliCtx.beginPath();
    guliCtx.arc(guliShooter.x, guliShooter.y, guliShooter.r + 4, 0, Math.PI * 2);
    guliCtx.stroke();
    guliCtx.strokeStyle = '#ffffff';
    guliCtx.lineWidth = 1.8;
    guliCtx.beginPath();
    guliCtx.arc(guliShooter.x, guliShooter.y, guliShooter.r + 4, 0, Math.PI * 2);
    guliCtx.stroke();
    guliCtx.restore();
    drawMarbleSprite(guliCtx, 4, guliShooter.x, guliShooter.y, guliShooter.r * 2.15);
  }

  function guliLoop() {
    if (document.getElementById('tradisiModal').classList.contains('hidden') ||
        document.getElementById('tradisiPanelGuli').classList.contains('hidden')) {
      guliRafId = null;
      return;
    }
    stepGuliPhysics();
    renderGuliCanvas();
    guliRafId = requestAnimationFrame(guliLoop);
  }

  function startGuliLoop() {
    if (!guliRafId) guliRafId = requestAnimationFrame(guliLoop);
  }

  function stopGuliLoop() {
    if (guliRafId) {
      cancelAnimationFrame(guliRafId);
      guliRafId = null;
    }
  }

  document.getElementById('guliAngleRange').addEventListener('input', (e) => {
    guliAngleDeg = Number(e.target.value) || 0;
  });

  guliCanvas.addEventListener('pointerdown', (ev) => {
    if (guliShooter.moving) return;
    const rect = guliCanvas.getBoundingClientRect();
    const cx = ((ev.clientX - rect.left) / rect.width) * guliCanvas.width;
    const cy = ((ev.clientY - rect.top) / rect.height) * guliCanvas.height;
    const deg = Math.round((Math.atan2(cy - guliShooter.y, cx - guliShooter.x) * 180 / Math.PI) + 90);
    guliAngleDeg = Math.max(-50, Math.min(50, deg));
    document.getElementById('guliAngleRange').value = String(guliAngleDeg);
  });

  const shootBtn = document.getElementById('btnGuliShoot');
  shootBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (guliShooter.moving || guliShotsLeft <= 0 || guliOutCount >= guliTargets.length) return;
    guliCharging = true;
  });

  function releaseGuliShot() {
    if (!guliCharging) return;
    guliCharging = false;
    if (guliShooter.moving || guliShotsLeft <= 0) return;
    const rad = (guliAngleDeg - 90) * (Math.PI / 180);
    const speed = 5.5 + (guliPower / 100) * 11.5;
    guliShooter.vx = Math.cos(rad) * speed;
    guliShooter.vy = Math.sin(rad) * speed;
    guliShooter.moving = true;
    guliShotsLeft -= 1;
    playPop();
    updateGuliHud();
  }
  shootBtn.addEventListener('pointerup', releaseGuliShot);
  shootBtn.addEventListener('pointercancel', releaseGuliShot);
  document.getElementById('btnGuliReset').addEventListener('click', () => {
    playPop();
    resetGuliGame();
  });

  function renderWarisanCards() {
    const grid = document.getElementById('warisanCardGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (Data.HERITAGE_GAMES || []).forEach((g) => {
      const card = document.createElement('div');
      card.className = 'warisan-card';
      const top = document.createElement('div');
      top.style.display = 'flex';
      top.style.justifyContent = 'space-between';
      top.style.alignItems = 'center';
      const title = document.createElement('strong');
      title.textContent = `${g.emoji} ${g.name}`;
      const badge = document.createElement('span');
      badge.className = 'zone-chip';
      badge.style.marginBottom = '0';
      badge.textContent = g.status;
      top.appendChild(title);
      top.appendChild(badge);

      const fact = document.createElement('div');
      fact.style.fontSize = '0.82rem';
      fact.style.color = '#e2e8f0';
      fact.textContent = g.fact;

      const rules = document.createElement('div');
      rules.style.fontSize = '0.78rem';
      rules.style.color = '#94a3b8';
      rules.textContent = `Cara main: ${g.rules}`;

      card.appendChild(top);
      card.appendChild(fact);
      card.appendChild(rules);
      grid.appendChild(card);
    });
  }

  function switchTradisiTab(tabKey) {
    document.querySelectorAll('#tradisiTabs .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.tt === tabKey);
    });
    document.getElementById('tradisiPanelCongkak').classList.toggle('hidden', tabKey !== 'congkak');
    document.getElementById('tradisiPanelGuli').classList.toggle('hidden', tabKey !== 'guli');
    document.getElementById('tradisiPanelWarisan').classList.toggle('hidden', tabKey !== 'warisan');
    if (tabKey === 'guli') {
      renderGuliCanvas();
      startGuliLoop();
    } else {
      stopGuliLoop();
    }
  }

  document.querySelectorAll('#tradisiTabs .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPop();
      switchTradisiTab(btn.dataset.tt);
    });
  });

  function openTradisiModal() {
    initCongkakGame();
    resetGuliGame();
    renderWarisanCards();
    switchTradisiTab('congkak');
    openModal('tradisiModal');
  }

  document.getElementById('btnCloseTradisi').addEventListener('click', () => {
    playPop();
    stopGuliLoop();
    if (congkakTimer) { clearTimeout(congkakTimer); congkakTimer = null; }
    closeModal('tradisiModal');
  });

  // ===================================================================
  // 9. INISIALISASI KAMPUNG ILMU 2D & KAWALAN D-PAD SENTUH
  // ===================================================================
  function handleWorldInteraction(target) {
    playPop();
    if (!target) return;
    if (target.type === 'critter') {
      openNatureModal(target.data);
      return;
    }
    if (target.type === 'litter') {
      openRecycleModal(target.data);
      return;
    }

    switch (target.id) {
      case 'home':
        openHomeSleepModal();
        break;
      case 'surau':
        openSurauModal();
        break;
      case 'school':
        startSchoolRound('math');
        openModal('schoolModal');
        break;
      case 'art':
        syncArtAgeLocks();
        renderArtCharList();
        renderArtCanvas();
        openModal('artModal');
        break;
      case 'field':
        fieldSec = 60;
        document.getElementById('fieldFeedback').classList.add('hidden');
        updateFieldVisual();
        openModal('fieldModal');
        break;
      case 'garden':
        openGardenModal();
        break;
      case 'hall':
        renderHallModal();
        openModal('hallModal');
        break;
      case 'gelanggang':
        openTradisiModal();
        break;
      case 'tok_ketua':
        openTokKetuaModal();
        break;
      default:
        break;
    }
  }

  worldEngine = window.CQWorld.createEngine(document.getElementById('worldCanvas'), {
    onInteract: handleWorldInteraction,
    onNearestChange: (nearest) => {
      const btn = document.getElementById('btnWorldInteract');
      const lbl = document.getElementById('btnInteractLabel');
      const prompt = document.getElementById('worldPromptText');
      if (nearest) {
        btn.disabled = false;
        btn.classList.add('is-ready');
        lbl.textContent = nearest.btnText || 'Interaksi';
        prompt.textContent = `Berhampiran: ${nearest.label} — Tekan Interaksi / Space!`;
      } else {
        btn.disabled = true;
        btn.classList.remove('is-ready');
        lbl.textContent = 'Interaksi';
        prompt.textContent = 'Teroka Kampung Ilmu! Jalan ke Surau, Sekolah, Kebun atau kutip sampah kitar semula.';
      }
    }
  });

  let cachedDailySpawnKey = '';
  let cachedDailySpawns = null;
  worldEngine.setStateProvider(() => {
    const spawnKey = `${state.dailyDate}_${state.gameDay}`;
    if (!cachedDailySpawns || cachedDailySpawnKey !== spawnKey) {
      cachedDailySpawnKey = spawnKey;
      cachedDailySpawns = Data.getDailyWorldSpawns(state.dailyDate, state.gameDay);
    }
    const spawns = cachedDailySpawns;
    return {
      avatar: state.avatar,
      purchasedDecorations: state.purchasedDecorations,
      equippedCosmetics: state.equippedCosmetics || [],
      studiedNatureToday: state.studiedNatureToday,
      recycledLitter: state.recycledLitter,
      dailyCritters: spawns.dailyCritters,
      dailyLitter: spawns.dailyLitter,
      gardenWaterCount: state.gardenWaterCount,
      dayPhase: getDayPhaseInfo().key,
      tokKetuaClaimed: state.tokKetuaClaimedDay === state.gameDay
    };
  });

  document.getElementById('btnWorldInteract').addEventListener('click', () => {
    worldEngine.triggerInteraction();
  });

  function bindDpadButton(id, dir) {
    const el = document.getElementById(id);
    if (!el) return;
    const press = (e) => {
      e.preventDefault();
      el.classList.add('is-pressed');
      worldEngine.setDpad(dir, true);
    };
    const release = (e) => {
      e.preventDefault();
      el.classList.remove('is-pressed');
      worldEngine.setDpad(dir, false);
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  bindDpadButton('dpadUp', 'up');
  bindDpadButton('dpadDown', 'down');
  bindDpadButton('dpadLeft', 'left');
  bindDpadButton('dpadRight', 'right');

  // ===================================================================
  // 10. MODAL SOKONGAN KO-FI & KESELAMATAN POLISI GOOGLE PLAY
  // ===================================================================
  function isPlayStoreEnvironment() {
    let savedPlayStore = false;
    let sourceParam = null;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      sourceParam = urlParams.get('source');
      if (sourceParam === 'playstore') {
        localStorage.setItem('is_playstore_app', 'true');
      }
      savedPlayStore = localStorage.getItem('is_playstore_app') === 'true';
    } catch {
      // Abaikan jika localStorage/URLSearchParams disekat
    }
    const isAndroidReferrer = Boolean(document.referrer && document.referrer.includes('android-app://'));
    return sourceParam === 'playstore' || savedPlayStore || isAndroidReferrer;
  }

  function laksanaModPlayStore() {
    const kofiBtn = document.getElementById('btn-kofi-link');
    const kofiSub = document.getElementById('kofi-subtext');
    const playNote = document.getElementById('tip-playstore-note');
    const disclaimerBox = document.getElementById('tip-disclaimer-box');

    if (isPlayStoreEnvironment()) {
      if (kofiBtn) kofiBtn.style.display = 'none';
      if (kofiSub) kofiSub.style.display = 'none';
      if (disclaimerBox) disclaimerBox.style.display = 'none';
      if (playNote) playNote.classList.remove('hidden');
    } else {
      if (kofiBtn) kofiBtn.style.display = '';
      if (kofiSub) kofiSub.style.display = '';
      if (disclaimerBox) disclaimerBox.style.display = '';
      if (playNote) playNote.classList.add('hidden');
    }
  }

  function openTipModal() {
    playPop();
    laksanaModPlayStore();
    openModal('tip-modal');
  }

  function closeTipModal() {
    playPop();
    closeModal('tip-modal');
  }

  const openTipBtnEl = document.getElementById('open-tip-btn');
  const startOpenTipBtnEl = document.getElementById('btnStartOpenTip');
  const closeTipBtnEl = document.getElementById('close-tip-btn');
  const tipModalEl = document.getElementById('tip-modal');

  if (openTipBtnEl) {
    openTipBtnEl.addEventListener('click', openTipModal);
  }
  if (startOpenTipBtnEl) {
    startOpenTipBtnEl.addEventListener('click', openTipModal);
  }
  if (closeTipBtnEl) {
    closeTipBtnEl.addEventListener('click', closeTipModal);
  }
  if (tipModalEl) {
    tipModalEl.addEventListener('click', (e) => {
      if (e.target === tipModalEl) closeTipModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && tipModalEl && !tipModalEl.classList.contains('hidden')) {
      closeTipModal();
    }
  });

  laksanaModPlayStore();
  initAvatarCreatorUi();
  updateHud();
  worldEngine.start();
  fetchPrayerSchedule(state.prayerZone || 'SGR01', false);
  setInterval(checkPrayerTimeNow, 30000);

  // Sentiasa paparkan Start Page dengan logo rasmi & 3 slot profil adik-beradik
  openStartPage();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
