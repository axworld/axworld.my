(function () {
  'use strict';

  const STORAGE_KEY = 'cilikquest_v1_state';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 58; // 364.42

  const LEVEL_TITLES = [
    'Penjelajah Muda',
    'Bintang Cilik',
    'Pencari Ilmu',
    'Wira KSSR',
    'Sahabat Al-Quran',
    'Juara Berakhlak',
    'Minda Gemilang'
  ];

  const TAHFIZ_MODULES = [
    {
      id: 'doa_belajar',
      category: 'Doa Harian',
      title: 'Doa Sebelum Belajar',
      arabic: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا',
      speechText: 'Rabbi zidni ilman warzuqni fahman',
      rumi: 'Rabbi zidni ‘ilman, warzuqni fahman',
      meaning: '“Ya Tuhanku, tambahkanlah kepadaku ilmu dan kurniakanlah kefahaman yang baik.”',
      adabTip: 'Duduk tegak, mulakan dengan Bismillah dan niat belajar untuk jadi anak yang berguna.',
      youtubeUrl: 'https://www.youtube.com/results?search_query=doa+sebelum+belajar+kartun+kanak+kanak',
      tokens: ['Rabbi', 'zidni', '‘ilman,', 'warzuqni', 'fahman']
    },
    {
      id: 'surah_ikhlas',
      category: 'Surah Lazim',
      title: 'Surah Al-Ikhlas (Ayat 1–4)',
      arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
      speechText: 'Qul huwallahu ahad. Allahus samad. Lam yalid walam yulad. Walam yakul lahu kufuwan ahad.',
      rumi: 'Qul huwallāhu aḥad • Allāhuṣ-ṣamad • Lam yalid wa lam yūlad • Wa lam yakul lahū kufuwan aḥad',
      meaning: 'Allah Maha Esa, tempat bergantung segala makhluk, tiada yang setara dengan-Nya.',
      adabTip: 'Baca dengan tartil dan perlahan-lahan; Surah Al-Ikhlas mengajar kita mengenal keesaan Allah.',
      youtubeUrl: 'https://www.youtube.com/results?search_query=surah+al+ikhlas+bacaan+kanak+kanak',
      tokens: ['Qul huwallāhu aḥad', 'Allāhuṣ-ṣamad', 'Lam yalid wa lam yūlad', 'Wa lam yakul lahū kufuwan aḥad']
    },
    {
      id: 'doa_ibu_bapa',
      category: 'Adab & Kasih Sayang',
      title: 'Doa Untuk Ibu Bapa',
      arabic: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      speechText: 'Rabbighfir li waliwalidayya warhamhuma kama rabbayani saghira',
      rumi: 'Rabbighfir lī waliwālidayya warḥamhumā kamā rabbayānī ṣaghīrā',
      meaning: '“Ya Allah, ampunilah dosaku dan dosa kedua ibu bapaku serta kasihanilah mereka sebagaimana mereka mendidikku sejak kecil.”',
      adabTip: 'Selepas solat atau sebelum tidur, doakan ibu dan ayah serta cium tangan mereka dengan hormat.',
      youtubeUrl: 'https://www.youtube.com/results?search_query=doa+untuk+ibu+bapa+kanak+kanak',
      tokens: ['Rabbighfir lī', 'waliwālidayya', 'warḥamhumā', 'kamā rabbayānī', 'ṣaghīrā']
    },
    {
      id: 'doa_makan',
      category: 'Adab Makan',
      title: 'Doa Sebelum Makan',
      arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ',
      speechText: 'Allahumma barik lana fima razaqtana waqina azabannar',
      rumi: 'Allāhumma bārik lanā fīmā razaqtanā wa qinā ‘adhāban-nār',
      meaning: '“Ya Allah, berkatilah rezeki yang Engkau kurniakan kepada kami dan peliharalah kami dari azab neraka.”',
      adabTip: 'Basuh tangan dahulu, duduk dengan sopan, makan guna tangan kanan dan habiskan makanan tanpa membazir.',
      youtubeUrl: 'https://www.youtube.com/results?search_query=doa+sebelum+makan+kanak+kanak',
      tokens: ['Allāhumma', 'bārik lanā', 'fīmā razaqtanā', 'wa qinā', '‘adhāban-nār']
    }
  ];

  const KSSR_BANK = {
    math: [
      { topic: 'Tambah Pantas', q: '14 + 9 = ?', opts: ['21', '23', '24', '25'], ans: 1, exp: '14 + 6 = 20, tambah baki 3 = 23!' },
      { topic: 'Tolak Asas', q: '32 - 8 = ?', opts: ['22', '24', '26', '28'], ans: 1, exp: '32 - 2 = 30, tolak 6 lagi = 24.' },
      { topic: 'Sifir 2', q: '7 × 2 = ?', opts: ['12', '14', '16', '18'], ans: 1, exp: '7 kumpulan berdua bersamaan 7 + 7 = 14.' },
      { topic: 'Sifir 5', q: '4 × 5 = ?', opts: ['15', '20', '25', '30'], ans: 1, exp: 'Gandaan 5: 5, 10, 15, 20!' },
      { topic: 'Sifir 3', q: '6 × 3 = ?', opts: ['15', '18', '21', '24'], ans: 1, exp: '6 × 3 = 3 + 3 + 3 + 3 + 3 + 3 = 18.' },
      { topic: 'Nilai Tempat', q: 'Apakah nilai digit 4 dalam nombor 47?', opts: ['4', '40', '7', '70'], ans: 1, exp: 'Digit 4 berada di rumah puluh, jadi nilainya 40.' },
      { topic: 'Masalah Harian', q: 'Ali ada 18 biji guli. Dia beri 5 kepada adik. Berapa baki guli Ali?', opts: ['11', '12', '13', '14'], ans: 2, exp: '18 - 5 = 13 biji guli.' },
      { topic: 'Sifir 4', q: '3 × 4 = ?', opts: ['8', '10', '12', '16'], ans: 2, exp: '3 kumpulan empat = 4 + 4 + 4 = 12.' }
    ],
    english: [
      { topic: 'Vocabulary', q: 'Which animal says "Moo" and gives us fresh milk?', opts: ['Cat', 'Cow', 'Duck', 'Frog'], ans: 1, exp: 'A cow (lembu) says "Moo" and gives us milk.' },
      { topic: 'Grammar (Articles)', q: 'She eats ___ apple every morning.', opts: ['a', 'an', 'the', 'two'], ans: 1, exp: 'Use "an" before vowel sounds like "apple".' },
      { topic: 'Polite Words', q: 'What do you say when someone helps you?', opts: ['Goodbye', 'Thank you', 'Sorry', 'Sleep well'], ans: 1, exp: 'Saying "Thank you" shows good manners!' },
      { topic: 'Opposites', q: 'What is the opposite of "HOT"?', opts: ['Warm', 'Cold', 'Big', 'Fast'], ans: 1, exp: 'The opposite of hot (panas) is cold (sejuk).' },
      { topic: 'Days of the Week', q: 'Which day comes right after Monday?', opts: ['Sunday', 'Tuesday', 'Friday', 'Wednesday'], ans: 1, exp: 'Monday is followed by Tuesday!' },
      { topic: 'Action Verbs', q: 'We use our eyes to ___ storybooks.', opts: ['eat', 'read', 'jump', 'sing'], ans: 1, exp: 'We read books with our eyes.' },
      { topic: 'Colors', q: 'What color is the sky on a bright sunny day?', opts: ['Blue', 'Purple', 'Brown', 'Black'], ans: 0, exp: 'The daytime sky is bright blue!' }
    ],
    science: [
      { topic: 'Deria Manusia', q: 'Organ deria manakah digunakan untuk menghidu bau bunga?', opts: ['Mata', 'Hidung', 'Telinga', 'Lidah'], ans: 1, exp: 'Hidung ialah organ deria bau.' },
      { topic: 'Keperluan Asas', q: 'Manakah keperluan asas tumbuhan hijau untuk hidup subur?', opts: ['Baterinya', 'Cahaya matahari & air', 'Plastik', 'Batu besar'], ans: 1, exp: 'Tumbuhan memerlukan air, udara dan cahaya matahari.' },
      { topic: 'Haiwan & Habitat', q: 'Haiwan manakah yang bernafas menggunakan insang di dalam air?', opts: ['Ikan', 'Kucing', 'Burung', 'Gajah'], ans: 0, exp: 'Ikan menggunakan insang untuk bernafas dalam air.' },
      { topic: 'Magnet', q: 'Objek manakah yang akan ditarik oleh magnet?', opts: ['Pemadam getah', 'Klip kertas besi', 'Kertas tisu', 'Pensel kayu'], ans: 1, exp: 'Magnet menarik bahan daripada besi atau keluli.' },
      { topic: 'Bentuk Bumi', q: 'Apakah sumber cahaya semula jadi utama pada waktu siang?', opts: ['Lampu tidur', 'Matahari', 'Lilin', 'Cermin'], ans: 1, exp: 'Matahari menerangi Bumi pada waktu siang.' },
      { topic: 'Timbul & Tenggelam', q: 'Objek manakah yang biasanya timbul di atas permukaan air?', opts: ['Batu berat', 'Botol plastik kosong', 'Syiling besi', 'Kunci logam'], ans: 1, exp: 'Botol plastik kosong lebih ringan dan mengandungi udara.' }
    ]
  };

  const TRACING_SETS = {
    hijaiyah: [
      { id: 'alif', char: 'ا', name: 'Alif', speak: 'Alif', hint: 'Tarik garisan lurus dari titik emas ke bawah.', start: [0.5, 0.2], boxScale: 0.72 },
      { id: 'ba', char: 'ب', name: 'Ba', speak: 'Ba', hint: 'Lengkung dari kanan ke kiri, tambah satu titik di bawah.', start: [0.72, 0.42], boxScale: 0.65 },
      { id: 'ta', char: 'ت', name: 'Ta', speak: 'Ta', hint: 'Lengkung seperti Ba dengan dua titik di atas.', start: [0.72, 0.44], boxScale: 0.65 },
      { id: 'jim', char: 'ج', name: 'Jim', speak: 'Jim', hint: 'Lukis bahu atas lalu lengkung bulat ke bawah.', start: [0.38, 0.28], boxScale: 0.64 },
      { id: 'dal', char: 'د', name: 'Dal', speak: 'Dal', hint: 'Condong dari atas kanan dan belok rata ke kiri.', start: [0.56, 0.34], boxScale: 0.66 },
      { id: 'ra', char: 'ر', name: 'Ra', speak: 'Ra', hint: 'Luncur lengkung lembut ke bawah kiri.', start: [0.58, 0.34], boxScale: 0.66 },
      { id: 'sin', char: 'س', name: 'Sin', speak: 'Sin', hint: 'Buat 3 gigi kecil dari kanan diikuti mangkuk besar.', start: [0.74, 0.42], boxScale: 0.6 },
      { id: 'mim', char: 'م', name: 'Mim', speak: 'Mim', hint: 'Bulatan kecil di atas dan ekor lurus ke bawah.', start: [0.56, 0.36], boxScale: 0.64 },
      { id: 'nun', char: 'ن', name: 'Nun', speak: 'Nun', hint: 'Lengkung mangkuk dalam dengan satu titik di tengah.', start: [0.68, 0.38], boxScale: 0.64 },
      { id: 'wau', char: 'و', name: 'Wau', speak: 'Wau', hint: 'Kepala bulat kecil kemudian turun ekor melengkung.', start: [0.54, 0.36], boxScale: 0.66 }
    ],
    numbers: [
      { id: '1', char: '1', name: 'Nombor 1 (Satu)', speak: 'Satu', hint: 'Garisan tegak dari atas ke bawah.', start: [0.46, 0.24], boxScale: 0.68 },
      { id: '2', char: '2', name: 'Nombor 2 (Dua)', speak: 'Dua', hint: 'Lengkung atas ke bawah kiri, lalu garis rata ke kanan.', start: [0.35, 0.32], boxScale: 0.68 },
      { id: '3', char: '3', name: 'Nombor 3 (Tiga)', speak: 'Tiga', hint: 'Dua lengkung kembar menghadap ke kiri.', start: [0.36, 0.28], boxScale: 0.68 },
      { id: '4', char: '4', name: 'Nombor 4 (Empat)', speak: 'Empat', hint: 'Turun serong ke kiri, garis rata kanan, potong tegak.', start: [0.56, 0.22], boxScale: 0.68 },
      { id: '5', char: '5', name: 'Nombor 5 (Lima)', speak: 'Lima', hint: 'Garis atas ke kiri, turun sedikit, dan perut bulat.', start: [0.62, 0.24], boxScale: 0.68 },
      { id: '6', char: '6', name: 'Nombor 6 (Enam)', speak: 'Enam', hint: 'Turun melengkung dari atas dan pusing bulatan bawah.', start: [0.58, 0.24], boxScale: 0.68 },
      { id: '7', char: '7', name: 'Nombor 7 (Tujuh)', speak: 'Tujuh', hint: 'Garis rata ke kanan kemudian serong ke bawah kiri.', start: [0.34, 0.24], boxScale: 0.68 },
      { id: '8', char: '8', name: 'Nombor 8 (Lapan)', speak: 'Lapan', hint: 'Pusing huruf S dan sambung semula ke atas.', start: [0.5, 0.22], boxScale: 0.68 },
      { id: '9', char: '9', name: 'Nombor 9 (Sembilan)', speak: 'Sembilan', hint: 'Bulatan atas dahulu kemudian turun ekornya.', start: [0.62, 0.32], boxScale: 0.68 }
    ]
  };

  const ACTIVE_MISSIONS = [
    {
      emoji: '🤸',
      category: 'Kardio & Hafalan',
      title: 'Lompat bintang 5 kali sambil baca doa belajar',
      tip: 'Berdiri di kawasan lapang jauh daripada meja, lompat ceria dan sebut doa jelas-jelas!'
    },
    {
      emoji: '🔵',
      category: 'Pencari Warna',
      title: 'Cari 2 objek warna biru dalam rumah dalam 30 saat',
      tip: 'Contohnya cawan, bantal, pensel atau buku warna biru — tunjukkan kepada ibu atau ayah!'
    },
    {
      emoji: '💧',
      category: 'Segar Badan',
      title: 'Minum 1 gelas air kosong sambil duduk & ucap Alhamdulillah',
      tip: 'Otak kita perlukan air supaya kekal fokus dan cergas sepanjang hari.'
    },
    {
      emoji: '🧘',
      category: 'Regangan Mata & Bahu',
      title: 'Pusing bahu ke belakang 8 kali dan pandang objek jauh selama 20 saat',
      tip: 'Teknik 20-20-20 membantu mata berehat daripada skrin.'
    },
    {
      emoji: '🐸',
      category: 'Gerak Haiwan',
      title: 'Lompat katak 6 kali dari satu hujung ruang tamu ke hujung satu lagi',
      tip: 'Gunakan kedua-dua kaki dengan lembut dan senyum lebar!'
    },
    {
      emoji: '🧹',
      category: 'Misi Kemas',
      title: 'Susun 3 barang di atas meja belajar atau rak mainan kamu',
      tip: 'Anak yang kemas biliknya akan rasa lebih tenang dan gembira.'
    },
    {
      emoji: '🌳',
      category: 'Nafas Alam',
      title: 'Tarik nafas dalam 4 kiraan dan hembus perlahan sebanyak 5 kali',
      tip: 'Bayangkan kamu menghidu bau bunga yang wangi di taman.'
    },
    {
      emoji: '🤗',
      category: 'Adab Keluarga',
      title: 'Berikan senyuman dan ucapan terima kasih kepada ibu, ayah atau ahli keluarga',
      tip: 'Ucapan yang baik membawa pahala dan menggembirakan hati keluarga.'
    }
  ];

  const TROPHIES = [
    { id: 't_checkin', tier: 'bronze', medal: '🥉', title: 'Langkah Pertama', desc: 'Selesaikan Daily Check-In pertama kamu.' },
    { id: 't_tahfiz1', tier: 'bronze', medal: '🥉', title: 'Pencinta Doa', desc: 'Susun 1 modul Tahfiz & Adab dengan tepat.' },
    { id: 't_active1', tier: 'bronze', medal: '🥉', title: 'Si Cergas', desc: 'Lengkapkan 1 Misi Cergas 60 Saat.' },
    { id: 't_kssr1', tier: 'silver', medal: '🥈', title: 'Bintang KSSR', desc: 'Tamatkan 1 pusingan Kuiz KSSR.' },
    { id: 't_trace3', tier: 'silver', medal: '🥈', title: 'Jari Emas', desc: 'Sahkan 3 lakaran di Zon Motor Halus.' },
    { id: 't_tahfiz_all', tier: 'silver', medal: '🥈', title: 'Hafiz Cilik', desc: 'Selesaikan kesemua 4 modul Tahfiz & Adab.' },
    { id: 't_daily4', tier: 'gold', medal: '🥇', title: 'Penakluk 4 Zon', desc: 'Lengkapkan kesemua 4 zon misi dalam satu hari.' },
    { id: 't_xp250', tier: 'gold', medal: '🥇', title: 'Pengumpul 250 XP', desc: 'Kumpul jumlah 250 XP keseluruhan.' },
    { id: 't_platinum', tier: 'platinum', medal: '💎', title: 'Juara Tahap!', desc: 'Buka semua 8 trofi Bronze, Silver & Gold!' }
  ];

  const DEFAULT_COUPONS = [
    { id: 'c_dinner', emoji: '🍽️', title: 'Pilih Menu Makan Malam', cost: 50 },
    { id: 'c_park', emoji: '🛝', title: 'Main Taman 30 Minit', cost: 80 },
    { id: 'c_story', emoji: '📖', title: 'Pilih Cerita Sebelum Tidur', cost: 40 },
    { id: 'c_craft', emoji: '🎨', title: 'Masa Kraf Bersama Keluarga', cost: 100 }
  ];

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createDefaultState() {
    return {
      childName: 'Juara Cilik',
      xp: 0,
      spentXp: 0,
      soundEnabled: true,
      parentPin: '1234',
      screenTimeLimitMins: 20,
      hardLockOnTimeout: false,
      checkInDays: [],
      lastMood: 'happy',
      dailyDate: getTodayKey(),
      dailyZones: { tahfiz: false, kssr: false, tracing: false, active: false },
      completedTahfizIds: [],
      completedTracingIds: [],
      completedActiveCount: 0,
      completedKssrRounds: 0,
      unlockedTrophies: [],
      coupons: DEFAULT_COUPONS.map((c) => Object.assign({}, c)),
      redeemedHistory: []
    };
  }

  function loadState() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, def, parsed);
      merged.dailyZones = Object.assign({}, def.dailyZones, parsed.dailyZones || {});
      if (!Array.isArray(merged.checkInDays)) merged.checkInDays = [];
      if (!Array.isArray(merged.completedTahfizIds)) merged.completedTahfizIds = [];
      if (!Array.isArray(merged.completedTracingIds)) merged.completedTracingIds = [];
      if (!Array.isArray(merged.unlockedTrophies)) merged.unlockedTrophies = [];
      if (!Array.isArray(merged.coupons) || merged.coupons.length === 0) merged.coupons = def.coupons;
      if (!Array.isArray(merged.redeemedHistory)) merged.redeemedHistory = [];
      if (merged.dailyDate !== getTodayKey()) {
        merged.dailyDate = getTodayKey();
        merged.dailyZones = { tahfiz: false, kssr: false, tracing: false, active: false };
      }
      return merged;
    } catch {
      return def;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika storage penuh atau mod privasi
    }
  }

  // ===================================================================
  // AUDIO (WEB AUDIO LOCENG LEMBUT & WEB SPEECH BACAAN)
  // ===================================================================
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNotes(notes) {
    if (!state.soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach(([freq, startOffset, dur, vol, type]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(vol || 0.14, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.03);
    });
  }

  function playGentleBell() {
    playNotes([
      [587.33, 0, 0.55, 0.14, 'sine'],
      [880.0, 0.22, 0.75, 0.12, 'triangle'],
      [1174.66, 0.45, 0.9, 0.09, 'sine']
    ]);
  }

  function playCelebrationChime() {
    playNotes([
      [523.25, 0, 0.18, 0.13, 'triangle'],
      [659.25, 0.11, 0.18, 0.13, 'triangle'],
      [783.99, 0.22, 0.22, 0.14, 'triangle'],
      [1046.5, 0.34, 0.45, 0.16, 'sine']
    ]);
  }

  function playTapTone() {
    playNotes([[660, 0, 0.08, 0.06, 'sine']]);
  }

  function playOopsTone() {
    playNotes([
      [330, 0, 0.14, 0.08, 'sine'],
      [277.18, 0.12, 0.22, 0.08, 'sine']
    ]);
  }

  function speakText(text, lang) {
    if (!state.soundEnabled) return;
    if (!('speechSynthesis' in window)) {
      playTapTone();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang || 'ms-MY';
      utter.rate = 0.88;
      utter.pitch = 1.05;
      window.speechSynthesis.speak(utter);
    } catch {
      playTapTone();
    }
  }

  // ===================================================================
  // HELPER UMUM: XP, TAHAP, TROFI ALA PLAYSTATION
  // ===================================================================
  const toastQueue = [];
  let toastActive = false;

  function showNextToast() {
    const toastEl = document.getElementById('trophyToast');
    if (!toastEl) return;
    if (toastQueue.length === 0) {
      toastActive = false;
      toastEl.classList.add('hidden');
      return;
    }
    toastActive = true;
    const item = toastQueue.shift();
    document.getElementById('trophyToastBadge').textContent = item.medal;
    document.getElementById('trophyToastTitle').textContent = item.title;
    const tierCap = item.tier.charAt(0).toUpperCase() + item.tier.slice(1);
    document.getElementById('trophyToastSub').textContent = `${tierCap} • ${item.desc}`;
    toastEl.classList.remove('hidden');
    playCelebrationChime();

    setTimeout(() => {
      toastEl.classList.add('hidden');
      setTimeout(showNextToast, 220);
    }, 3600);
  }

  function queueTrophyToast(trophy) {
    toastQueue.push(trophy);
    if (!toastActive) showNextToast();
  }

  function evaluateTrophies() {
    const conds = {
      t_checkin: state.checkInDays.length >= 1,
      t_tahfiz1: state.completedTahfizIds.length >= 1,
      t_active1: state.completedActiveCount >= 1,
      t_kssr1: state.completedKssrRounds >= 1,
      t_trace3: state.completedTracingIds.length >= 3,
      t_tahfiz_all: state.completedTahfizIds.length >= TAHFIZ_MODULES.length,
      t_daily4: Object.values(state.dailyZones).every(Boolean),
      t_xp250: state.xp >= 250
    };

    let unlockedAny = false;
    Object.keys(conds).forEach((id) => {
      if (conds[id] && !state.unlockedTrophies.includes(id)) {
        state.unlockedTrophies.push(id);
        unlockedAny = true;
        const t = TROPHIES.find((x) => x.id === id);
        if (t) queueTrophyToast(t);
      }
    });

    const nonPlatinumIds = TROPHIES.filter((t) => t.tier !== 'platinum').map((t) => t.id);
    const hasAll = nonPlatinumIds.every((id) => state.unlockedTrophies.includes(id));
    if (hasAll && !state.unlockedTrophies.includes('t_platinum')) {
      state.unlockedTrophies.push('t_platinum');
      unlockedAny = true;
      const plat = TROPHIES.find((x) => x.id === 't_platinum');
      if (plat) queueTrophyToast(plat);
    }

    if (unlockedAny) saveState();
  }

  function addXp(amount) {
    state.xp += amount;
    saveState();
    evaluateTrophies();
    updateGlobalHud();
    renderRewardsView();
  }

  function markZoneDone(zoneKey) {
    if (state.dailyDate !== getTodayKey()) {
      state.dailyDate = getTodayKey();
      state.dailyZones = { tahfiz: false, kssr: false, tracing: false, active: false };
    }
    state.dailyZones[zoneKey] = true;
    saveState();
    evaluateTrophies();
    updateGlobalHud();
  }

  function getLevelInfo(xp) {
    const level = Math.floor(xp / 100) + 1;
    const progress = xp % 100;
    const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
    return { level, progress, title };
  }

  function updateGlobalHud() {
    const { level, progress, title } = getLevelInfo(state.xp);
    document.getElementById('hudXpText').textContent = `${state.xp} XP • Tahap ${level}`;
    document.getElementById('childNameDisplay').textContent = state.childName || 'Juara Cilik';
    document.getElementById('levelTitleDisplay').textContent = `Tahap ${level}: ${title}`;
    document.getElementById('xpNextDisplay').textContent = `${progress} / 100 XP`;
    document.getElementById('xpBarFill').style.width = `${progress}%`;

    const doneCount = Object.values(state.dailyZones).filter(Boolean).length;
    document.getElementById('dailyZonesCount').textContent = `${doneCount} / 4`;

    const dotKeys = ['tahfiz', 'kssr', 'tracing', 'active'];
    const dots = document.querySelectorAll('#dailyZoneDots .z-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-done', Boolean(state.dailyZones[dotKeys[idx]]));
    });

    const badgeMap = {
      tahfiz: 'badgeZoneTahfiz',
      kssr: 'badgeZoneKssr',
      tracing: 'badgeZoneTracing',
      active: 'badgeZoneActive'
    };
    Object.keys(badgeMap).forEach((k) => {
      const el = document.getElementById(badgeMap[k]);
      if (!el) return;
      const done = Boolean(state.dailyZones[k]);
      el.textContent = done ? '✓ Selesai' : 'Belum Mula';
      el.classList.toggle('is-done', done);
    });

    document.getElementById('totalDaysText').textContent = `${state.checkInDays.length} Hari Aktif`;
    document.getElementById('btnSoundToggle').textContent = state.soundEnabled ? '🔊' : '🔇';
  }

  // ===================================================================
  // NAVIGASI TAB (TIADA INFINITE SCROLL)
  // ===================================================================
  function switchView(viewId) {
    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === viewId);
    });
    document.querySelectorAll('#mainNav .nav-tab').forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.view === viewId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (viewId === 'viewTracing') {
      setTimeout(renderTracingGuide, 40);
    }
    if (viewId === 'viewRewards') {
      renderRewardsView();
    }
  }

  document.querySelectorAll('#mainNav .nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      playTapTone();
      switchView(tab.dataset.view);
    });
  });

  document.querySelectorAll('[data-jump]').forEach((card) => {
    card.addEventListener('click', () => {
      playTapTone();
      switchView(card.dataset.jump);
    });
  });

  document.getElementById('btnSoundToggle').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    updateGlobalHud();
    if (state.soundEnabled) playTapTone();
  });

  // ===================================================================
  // 1. DAILY CHECK-IN & MOOD EMOJI
  // ===================================================================
  let selectedMood = state.lastMood || 'happy';

  function renderMoodCheckIn() {
    document.querySelectorAll('#moodGrid .mood-btn').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.mood === selectedMood);
    });

    const today = getTodayKey();
    const alreadyChecked = state.checkInDays.includes(today);
    const btnCheck = document.getElementById('btnDailyCheckIn');
    const msgEl = document.getElementById('checkInStatusMsg');

    const moodMap = {
      happy: '😊 Gembira',
      energetic: '⚡ Bertenaga',
      tired: '😴 Penat (rehat bila perlu ya!)'
    };

    if (alreadyChecked) {
      btnCheck.textContent = '✅ Check-In Hari Ini Selesai!';
      btnCheck.disabled = true;
      msgEl.textContent = `Mood hari ini: ${moodMap[selectedMood] || '😊 Gembira'}. Hebat! Teruskan kembara zon misi.`;
    } else {
      btnCheck.textContent = '✨ Check-In Hari Ini (+10 XP)';
      btnCheck.disabled = false;
      msgEl.textContent = `Mood dipilih: ${moodMap[selectedMood]}. Tekan Check-In untuk bonus +10 XP!`;
    }
  }

  document.querySelectorAll('#moodGrid .mood-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTapTone();
      selectedMood = btn.dataset.mood;
      state.lastMood = selectedMood;
      saveState();
      renderMoodCheckIn();
    });
  });

  document.getElementById('btnDailyCheckIn').addEventListener('click', () => {
    const today = getTodayKey();
    if (state.checkInDays.includes(today)) return;
    state.checkInDays.push(today);
    state.lastMood = selectedMood;
    saveState();
    playCelebrationChime();
    addXp(10);
    renderMoodCheckIn();
  });

  // ===================================================================
  // 2. ZON TAHFIZ & ADAB (NOTA + AUDIO + SUSUN AYAT)
  // ===================================================================
  let currentTahfizIdx = 0;
  let tahfizBankItems = [];
  let tahfizPlacedItems = [];

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function initTahfizScramble() {
    const mod = TAHFIZ_MODULES[currentTahfizIdx];
    const items = mod.tokens.map((text, idx) => ({ id: `${mod.id}_${idx}`, text }));
    let shuffled = shuffleArray(items);
    if (shuffled.length > 1 && shuffled.every((item, i) => item.text === mod.tokens[i])) {
      shuffled.reverse();
    }
    tahfizBankItems = shuffled;
    tahfizPlacedItems = [];
    const fb = document.getElementById('tahfizFeedback');
    fb.classList.add('hidden');
    renderTahfizScramble();
  }

  function renderTahfizScramble() {
    const builtEl = document.getElementById('tahfizBuiltSlots');
    const bankEl = document.getElementById('tahfizWordBank');
    builtEl.innerHTML = '';
    bankEl.innerHTML = '';

    if (tahfizPlacedItems.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'scramble-zone-label';
      hint.textContent = 'Ketik potongan ayat di bawah untuk menyusun di sini...';
      builtEl.appendChild(hint);
    } else {
      tahfizPlacedItems.forEach((item, pos) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'word-chip is-placed';
        chip.textContent = item.text;
        chip.title = 'Ketik untuk keluarkan';
        chip.addEventListener('click', () => {
          playTapTone();
          const removed = tahfizPlacedItems.splice(pos, 1)[0];
          tahfizBankItems.push(removed);
          renderTahfizScramble();
        });
        builtEl.appendChild(chip);
      });
    }

    tahfizBankItems.forEach((item, pos) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip';
      chip.textContent = item.text;
      chip.addEventListener('click', () => {
        playTapTone();
        const picked = tahfizBankItems.splice(pos, 1)[0];
        tahfizPlacedItems.push(picked);
        renderTahfizScramble();
      });
      bankEl.appendChild(chip);
    });
  }

  function renderTahfizView() {
    const selector = document.getElementById('tahfizSelector');
    selector.innerHTML = '';
    TAHFIZ_MODULES.forEach((mod, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-tab${idx === currentTahfizIdx ? ' is-active' : ''}`;
      const doneMark = state.completedTahfizIds.includes(mod.id) ? '✓ ' : '';
      btn.textContent = `${doneMark}${mod.title}`;
      btn.addEventListener('click', () => {
        playTapTone();
        currentTahfizIdx = idx;
        renderTahfizView();
      });
      selector.appendChild(btn);
    });

    const mod = TAHFIZ_MODULES[currentTahfizIdx];
    const isDone = state.completedTahfizIds.includes(mod.id);
    document.getElementById('tahfizCategoryTag').textContent = mod.category;
    document.getElementById('tahfizTitle').textContent = mod.title;
    const pill = document.getElementById('tahfizDonePill');
    pill.textContent = isDone ? '✓ Selesai' : 'Belum Selesai';
    pill.classList.toggle('is-done', isDone);

    document.getElementById('tahfizArabic').textContent = mod.arabic;
    document.getElementById('tahfizRumi').textContent = mod.rumi;
    document.getElementById('tahfizMeaning').textContent = mod.meaning;
    document.getElementById('tahfizAdabTip').textContent = mod.adabTip;
    document.getElementById('btnTahfizYoutube').href = mod.youtubeUrl;

    initTahfizScramble();
  }

  document.getElementById('btnTahfizSpeak').addEventListener('click', () => {
    const mod = TAHFIZ_MODULES[currentTahfizIdx];
    speakText(mod.speechText, 'ms-MY');
  });

  document.getElementById('btnTahfizUndo').addEventListener('click', () => {
    if (tahfizPlacedItems.length === 0) return;
    playTapTone();
    tahfizBankItems.push(tahfizPlacedItems.pop());
    renderTahfizScramble();
  });

  document.getElementById('btnTahfizReset').addEventListener('click', () => {
    playTapTone();
    initTahfizScramble();
  });

  document.getElementById('btnTahfizCheck').addEventListener('click', () => {
    const mod = TAHFIZ_MODULES[currentTahfizIdx];
    const fb = document.getElementById('tahfizFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');

    if (tahfizPlacedItems.length < mod.tokens.length) {
      playOopsTone();
      fb.classList.add('is-info');
      fb.textContent = 'Susun semua potongan ayat dahulu sebelum menyemak ya!';
      return;
    }

    const isExact = tahfizPlacedItems.every((item, idx) => item.text === mod.tokens[idx]);
    if (isExact) {
      playCelebrationChime();
      const firstClear = !state.completedTahfizIds.includes(mod.id);
      if (firstClear) {
        state.completedTahfizIds.push(mod.id);
      }
      markZoneDone('tahfiz');
      addXp(firstClear ? 25 : 10);
      fb.classList.add('is-success');
      fb.textContent = firstClear
        ? `🎉 Masya-Allah! Susunan tepat sekali! Kamu dapat +25 XP!`
        : `🌟 Susunan tepat! Bonus ulang kaji +10 XP diberikan.`;
      renderTahfizView();
      document.getElementById('tahfizFeedback').classList.remove('hidden', 'is-error', 'is-info');
      document.getElementById('tahfizFeedback').classList.add('is-success');
      document.getElementById('tahfizFeedback').textContent = fb.textContent;
    } else {
      playOopsTone();
      fb.classList.add('is-error');
      fb.textContent = 'Hampir tepat! Cuba semak semula susunan mengikut bacaan Rumi di sebelah.';
    }
  });

  // ===================================================================
  // 3. ZON KEBANGSAAN (KUIZ KSSR)
  // ===================================================================
  let currentKssrSubject = 'math';
  let kssrRoundQuestions = [];
  let kssrIndex = 0;
  let kssrScore = 0;
  let kssrAnswered = false;
  let kssrOutcomes = [];

  const SUBJECT_META = {
    math: 'Matematik Asas',
    english: 'Bahasa Inggeris',
    science: 'Sains Tahap 1'
  };

  function startKssrRound(subject) {
    currentKssrSubject = subject || currentKssrSubject;
    document.querySelectorAll('#kssrSubjectTabs .pill-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.subject === currentKssrSubject);
    });

    kssrRoundQuestions = shuffleArray(KSSR_BANK[currentKssrSubject]).slice(0, 5);
    kssrIndex = 0;
    kssrScore = 0;
    kssrAnswered = false;
    kssrOutcomes = new Array(kssrRoundQuestions.length).fill('pending');

    document.getElementById('kssrSubjectBadge').textContent = SUBJECT_META[currentKssrSubject];
    document.getElementById('kssrQuizBody').classList.remove('hidden');
    document.getElementById('kssrRoundSummary').classList.add('hidden');
    renderKssrQuestion();
  }

  function renderKssrQuestion() {
    const total = kssrRoundQuestions.length;
    const item = kssrRoundQuestions[kssrIndex];
    kssrAnswered = false;

    document.getElementById('kssrScoreBadge').textContent = `Skor: ${kssrScore} / ${total}`;
    const dotsWrap = document.getElementById('kssrProgressDots');
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const d = document.createElement('span');
      d.className = 'q-dot';
      if (kssrOutcomes[i] === 'correct') d.classList.add('is-correct');
      else if (kssrOutcomes[i] === 'wrong') d.classList.add('is-wrong');
      else if (i === kssrIndex) d.classList.add('is-current');
      dotsWrap.appendChild(d);
    }

    document.getElementById('kssrTopicLabel').textContent = `Soalan ${kssrIndex + 1} daripada ${total} • ${item.topic}`;
    document.getElementById('kssrQuestionText').textContent = item.q;

    const fb = document.getElementById('kssrFeedback');
    fb.classList.add('hidden');
    document.getElementById('btnKssrNext').classList.add('hidden');

    const grid = document.getElementById('kssrOptionsGrid');
    grid.innerHTML = '';
    item.opts.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.textContent = optText;
      btn.addEventListener('click', () => handleKssrAnswer(optIdx));
      grid.appendChild(btn);
    });
  }

  function handleKssrAnswer(chosenIdx) {
    if (kssrAnswered) return;
    kssrAnswered = true;
    const item = kssrRoundQuestions[kssrIndex];
    const buttons = document.querySelectorAll('#kssrOptionsGrid .quiz-opt-btn');

    buttons.forEach((b, idx) => {
      b.disabled = true;
      if (idx === item.ans) b.classList.add('is-correct');
      else if (idx === chosenIdx) b.classList.add('is-wrong');
    });

    const fb = document.getElementById('kssrFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');

    if (chosenIdx === item.ans) {
      kssrScore += 1;
      kssrOutcomes[kssrIndex] = 'correct';
      playCelebrationChime();
      fb.classList.add('is-success');
      fb.textContent = `✅ Tepat sekali! ${item.exp}`;
    } else {
      kssrOutcomes[kssrIndex] = 'wrong';
      playOopsTone();
      fb.classList.add('is-error');
      fb.textContent = `💡 Jawapan tepat ialah "${item.opts[item.ans]}". ${item.exp}`;
    }

    document.getElementById('kssrScoreBadge').textContent = `Skor: ${kssrScore} / ${kssrRoundQuestions.length}`;
    const dots = document.querySelectorAll('#kssrProgressDots .q-dot');
    if (dots[kssrIndex]) {
      dots[kssrIndex].classList.remove('is-current');
      dots[kssrIndex].classList.add(kssrOutcomes[kssrIndex] === 'correct' ? 'is-correct' : 'is-wrong');
    }

    const nextBtn = document.getElementById('btnKssrNext');
    nextBtn.textContent = kssrIndex + 1 >= kssrRoundQuestions.length ? 'Lihat Keputusan 🏆' : 'Soalan Seterusnya ➔';
    nextBtn.classList.remove('hidden');
  }

  document.getElementById('btnKssrNext').addEventListener('click', () => {
    playTapTone();
    if (kssrIndex + 1 < kssrRoundQuestions.length) {
      kssrIndex += 1;
      renderKssrQuestion();
    } else {
      finishKssrRound();
    }
  });

  function finishKssrRound() {
    document.getElementById('kssrQuizBody').classList.add('hidden');
    document.getElementById('kssrRoundSummary').classList.remove('hidden');

    const total = kssrRoundQuestions.length;
    const earned = kssrScore >= 3 ? 30 : 15;
    state.completedKssrRounds += 1;
    markZoneDone('kssr');
    addXp(earned);
    playCelebrationChime();

    document.getElementById('kssrSummaryTitle').textContent =
      kssrScore >= 4 ? 'Cemerlang, Juara KSSR!' : 'Bagus! Terus Berlatih!';
    document.getElementById('kssrSummaryDesc').textContent =
      `Kamu mendapat ${kssrScore} / ${total} dalam ${SUBJECT_META[currentKssrSubject]} dan memperoleh +${earned} XP!`;
  }

  document.querySelectorAll('#kssrSubjectTabs .pill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTapTone();
      startKssrRound(btn.dataset.subject);
    });
  });

  document.getElementById('btnKssrReplay').addEventListener('click', () => {
    playTapTone();
    startKssrRound(currentKssrSubject);
  });

  document.getElementById('btnKssrSwitchSubject').addEventListener('click', () => {
    playTapTone();
    const order = ['math', 'english', 'science'];
    const nextSubject = order[(order.indexOf(currentKssrSubject) + 1) % order.length];
    startKssrRound(nextSubject);
  });

  // ===================================================================
  // 4. ZON MOTOR HALUS (TRACING CANVAS HIJAIYAH & NOMBOR 1-9)
  // ===================================================================
  let currentTracingMode = 'hijaiyah';
  let currentTracingIdx = 0;
  let tracePenColor = '#facc15';
  let isDrawingTrace = false;
  let userStrokes = [];
  let activeStroke = null;

  const tracingCanvas = document.getElementById('tracingCanvas');
  const tCtx = tracingCanvas.getContext('2d');

  function getCurrentTraceItem() {
    return TRACING_SETS[currentTracingMode][currentTracingIdx];
  }

  function renderTracingCharList() {
    const items = TRACING_SETS[currentTracingMode];
    const grid = document.getElementById('tracingCharList');
    grid.innerHTML = '';

    let doneInMode = 0;
    items.forEach((item, idx) => {
      const done = state.completedTracingIds.includes(item.id);
      if (done) doneInMode += 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `char-btn${idx === currentTracingIdx ? ' is-active' : ''}${done ? ' is-done' : ''}`;
      btn.textContent = item.char;
      btn.addEventListener('click', () => {
        playTapTone();
        currentTracingIdx = idx;
        userStrokes = [];
        document.getElementById('tracingFeedback').classList.add('hidden');
        renderTracingCharList();
        renderTracingGuide();
      });
      grid.appendChild(btn);
    });

    document.getElementById('tracingCountLabel').textContent = `${doneInMode} / ${items.length}`;
    const cur = getCurrentTraceItem();
    document.getElementById('tracingBigLabel').textContent = cur.char;
    document.getElementById('tracingCharName').textContent = cur.name;
    document.getElementById('tracingCharHint').textContent = cur.hint;
  }

  function renderTracingGuide() {
    const cur = getCurrentTraceItem();
    const w = tracingCanvas.width;
    const h = tracingCanvas.height;

    tCtx.clearRect(0, 0, w, h);

    // Garis panduan kotak latihan
    tCtx.save();
    tCtx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    tCtx.lineWidth = 1.5;
    tCtx.setLineDash([6, 6]);
    tCtx.beginPath();
    tCtx.moveTo(0, h / 2);
    tCtx.lineTo(w, h / 2);
    tCtx.moveTo(w / 2, 0);
    tCtx.lineTo(w / 2, h);
    tCtx.stroke();
    tCtx.restore();

    // Huruf / nombor panduan putus-putus
    const fontPx = Math.round(h * (cur.boxScale || 0.66));
    const fontFamily = currentTracingMode === 'hijaiyah' ? '"Amiri", serif' : '"Fredoka", sans-serif';
    tCtx.save();
    tCtx.font = `700 ${fontPx}px ${fontFamily}`;
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.fillStyle = 'rgba(20, 184, 166, 0.12)';
    tCtx.fillText(cur.char, w / 2, h / 2 + 8);
    tCtx.setLineDash([8, 7]);
    tCtx.lineWidth = 3;
    tCtx.strokeStyle = 'rgba(94, 234, 212, 0.58)';
    tCtx.strokeText(cur.char, w / 2, h / 2 + 8);
    tCtx.restore();

    // Titik permulaan emas
    const sx = w * cur.start[0];
    const sy = h * cur.start[1];
    tCtx.save();
    tCtx.fillStyle = '#facc15';
    tCtx.beginPath();
    tCtx.arc(sx, sy, 9, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.strokeStyle = '#0f172a';
    tCtx.lineWidth = 2;
    tCtx.stroke();
    tCtx.restore();

    // Lukis semula strok kanak-kanak
    userStrokes.forEach((stroke) => {
      if (stroke.points.length < 2) return;
      tCtx.save();
      tCtx.strokeStyle = stroke.color;
      tCtx.lineWidth = 15;
      tCtx.lineCap = 'round';
      tCtx.lineJoin = 'round';
      tCtx.beginPath();
      tCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        tCtx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      tCtx.stroke();
      tCtx.restore();
    });
  }

  function getCanvasPos(ev) {
    const rect = tracingCanvas.getBoundingClientRect();
    const scaleX = tracingCanvas.width / rect.width;
    const scaleY = tracingCanvas.height / rect.height;
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY
    };
  }

  tracingCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (tracingCanvas.setPointerCapture) {
      try { tracingCanvas.setPointerCapture(ev.pointerId); } catch {}
    }
    isDrawingTrace = true;
    const pt = getCanvasPos(ev);
    activeStroke = { color: tracePenColor, points: [pt, { x: pt.x + 0.5, y: pt.y + 0.5 }] };
    userStrokes.push(activeStroke);
    renderTracingGuide();
  });

  tracingCanvas.addEventListener('pointermove', (ev) => {
    if (!isDrawingTrace || !activeStroke) return;
    ev.preventDefault();
    activeStroke.points.push(getCanvasPos(ev));
    renderTracingGuide();
  });

  function stopTraceDrawing() {
    isDrawingTrace = false;
    activeStroke = null;
  }

  tracingCanvas.addEventListener('pointerup', stopTraceDrawing);
  tracingCanvas.addEventListener('pointercancel', stopTraceDrawing);

  document.querySelectorAll('#tracingModeTabs .pill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTapTone();
      currentTracingMode = btn.dataset.tmode;
      currentTracingIdx = 0;
      userStrokes = [];
      document.querySelectorAll('#tracingModeTabs .pill-tab').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      document.getElementById('tracingFeedback').classList.add('hidden');
      renderTracingCharList();
      renderTracingGuide();
    });
  });

  document.querySelectorAll('#swatchRow .swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTapTone();
      tracePenColor = btn.dataset.color;
      document.querySelectorAll('#swatchRow .swatch-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
    });
  });

  document.getElementById('btnTraceClear').addEventListener('click', () => {
    playTapTone();
    userStrokes = [];
    document.getElementById('tracingFeedback').classList.add('hidden');
    renderTracingGuide();
  });

  document.getElementById('btnTraceSpeak').addEventListener('click', () => {
    const cur = getCurrentTraceItem();
    speakText(cur.speak, 'ms-MY');
  });

  document.getElementById('btnTraceVerify').addEventListener('click', () => {
    const cur = getCurrentTraceItem();
    const fb = document.getElementById('tracingFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');

    const totalPts = userStrokes.reduce((acc, s) => acc + s.points.length, 0);
    if (totalPts < 10) {
      playOopsTone();
      fb.classList.add('is-info');
      fb.textContent = 'Cuba ikut garisan putus-putus di kanvas dahulu dengan jari atau tetikus ya!';
      return;
    }

    // Semakan bertindih ringan menggunakan kanvas luar skrin
    const w = tracingCanvas.width;
    const h = tracingCanvas.height;
    const guideOff = document.createElement('canvas');
    guideOff.width = w;
    guideOff.height = h;
    const gCtx = guideOff.getContext('2d');
    const fontPx = Math.round(h * (cur.boxScale || 0.66));
    const fontFamily = currentTracingMode === 'hijaiyah' ? '"Amiri", serif' : '"Fredoka", sans-serif';
    gCtx.font = `700 ${fontPx}px ${fontFamily}`;
    gCtx.textAlign = 'center';
    gCtx.textBaseline = 'middle';
    gCtx.lineWidth = 26;
    gCtx.strokeStyle = '#ffffff';
    gCtx.fillStyle = '#ffffff';
    gCtx.fillText(cur.char, w / 2, h / 2 + 8);
    gCtx.strokeText(cur.char, w / 2, h / 2 + 8);

    const data = gCtx.getImageData(0, 0, w, h).data;
    let hitCount = 0;
    userStrokes.forEach((stroke) => {
      stroke.points.forEach((pt) => {
        const px = Math.max(0, Math.min(w - 1, Math.round(pt.x)));
        const py = Math.max(0, Math.min(h - 1, Math.round(pt.y)));
        const alpha = data[(py * w + px) * 4 + 3];
        if (alpha > 15) hitCount += 1;
      });
    });

    const hitRatio = hitCount / totalPts;
    if (hitRatio >= 0.25) {
      playCelebrationChime();
      const firstClear = !state.completedTracingIds.includes(cur.id);
      if (firstClear) state.completedTracingIds.push(cur.id);
      markZoneDone('tracing');
      addXp(firstClear ? 20 : 8);
      fb.classList.add('is-success');
      fb.textContent = firstClear
        ? `✍️ Lakaran "${cur.name}" kemas! Kamu dapat +20 XP!`
        : `🌟 Latihan semula "${cur.name}" berjaya! +8 XP.`;
      renderTracingCharList();
    } else {
      playOopsTone();
      fb.classList.add('is-error');
      fb.textContent = 'Cuba ikut lebih rapat pada garisan putus-putus ya! Tekan Padam jika mahu cuba lagi.';
    }
  });

  // ===================================================================
  // 5. ZON MISI CERGAS 60 SAAT (GERAK BADAN LUAR SKRIN)
  // ===================================================================
  let activeMissionIdx = 0;
  let activeSecondsLeft = 60;
  let activeInterval = null;
  let activeRunning = false;

  function renderActiveMission() {
    const m = ACTIVE_MISSIONS[activeMissionIdx];
    document.getElementById('activeMissionCategory').textContent = m.category;
    document.getElementById('activeMissionCounter').textContent = `Cabaran ${activeMissionIdx + 1} / ${ACTIVE_MISSIONS.length}`;
    document.getElementById('activeMissionEmoji').textContent = m.emoji;
    document.getElementById('activeMissionTitle').textContent = m.title;
    document.getElementById('activeMissionTip').textContent = m.tip;
    updateActiveTimerVisual();
  }

  function updateActiveTimerVisual() {
    document.getElementById('activeTimerSeconds').textContent = String(activeSecondsLeft);
    const ratio = Math.max(0, Math.min(1, activeSecondsLeft / 60));
    const offset = RING_CIRCUMFERENCE * (1 - ratio);
    const ring = document.getElementById('activeRingProgress');
    ring.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    ring.style.strokeDashoffset = String(offset);
    ring.style.stroke = activeSecondsLeft <= 10 ? '#facc15' : '#14b8a6';
    document.getElementById('btnActiveStart').textContent = activeRunning ? '⏸️ Jeda Pemasa' : '▶️ Mula Pemasa 60s';
  }

  function stopActiveCountdown() {
    activeRunning = false;
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
    updateActiveTimerVisual();
  }

  document.getElementById('btnActiveStart').addEventListener('click', () => {
    playTapTone();
    if (activeRunning) {
      stopActiveCountdown();
      return;
    }
    if (activeSecondsLeft <= 0) activeSecondsLeft = 60;
    activeRunning = true;
    updateActiveTimerVisual();
    activeInterval = setInterval(() => {
      activeSecondsLeft -= 1;
      if (activeSecondsLeft <= 0) {
        activeSecondsLeft = 0;
        stopActiveCountdown();
        playGentleBell();
        const fb = document.getElementById('activeFeedback');
        fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');
        fb.classList.add('is-info');
        fb.textContent = '🔔 Masa 60 saat tamat! Tekan "Saya Dah Buat!" untuk tuntut bonus XP.';
      } else {
        updateActiveTimerVisual();
      }
    }, 1000);
  });

  document.getElementById('btnActiveNext').addEventListener('click', () => {
    playTapTone();
    stopActiveCountdown();
    activeSecondsLeft = 60;
    activeMissionIdx = (activeMissionIdx + 1) % ACTIVE_MISSIONS.length;
    document.getElementById('activeFeedback').classList.add('hidden');
    renderActiveMission();
  });

  document.getElementById('btnActiveDone').addEventListener('click', () => {
    stopActiveCountdown();
    playCelebrationChime();
    state.completedActiveCount += 1;
    markZoneDone('active');
    addXp(25);
    const fb = document.getElementById('activeFeedback');
    fb.classList.remove('hidden', 'is-success', 'is-error', 'is-info');
    fb.classList.add('is-success');
    fb.textContent = '🎉 Hebat! Badan sihat, minda cergas! Kamu dapat +25 XP!';
    activeSecondsLeft = 60;
    updateActiveTimerVisual();
  });

  // ===================================================================
  // 6. TROFI ALA PLAYSTATION & KUPON HADIAH IBU BAPA
  // ===================================================================
  function renderRewardsView() {
    document.getElementById('rewardsTotalPointsPill').textContent = `🌟 ${state.xp} XP Terkumpul`;

    const tiers = { bronze: [0, 0], silver: [0, 0], gold: [0, 0], platinum: [0, 0] };
    const grid = document.getElementById('trophyGrid');
    grid.innerHTML = '';

    TROPHIES.forEach((t) => {
      const unlocked = state.unlockedTrophies.includes(t.id);
      tiers[t.tier][1] += 1;
      if (unlocked) tiers[t.tier][0] += 1;

      const card = document.createElement('div');
      card.className = `trophy-card is-${t.tier}${unlocked ? ' is-unlocked' : ''}`;

      const badge = document.createElement('div');
      badge.className = 'trophy-badge';
      badge.textContent = unlocked ? t.medal : '🔒';

      const body = document.createElement('div');
      const tierTag = document.createElement('div');
      tierTag.className = 'trophy-tier-tag';
      tierTag.textContent = unlocked ? `${t.tier.toUpperCase()} • TERBUKA` : `${t.tier.toUpperCase()} • TERKUNCI`;

      const name = document.createElement('div');
      name.className = 'trophy-name';
      name.textContent = t.title;

      const desc = document.createElement('div');
      desc.className = 'trophy-desc';
      desc.textContent = t.desc;

      body.appendChild(tierTag);
      body.appendChild(name);
      body.appendChild(desc);
      card.appendChild(badge);
      card.appendChild(body);
      grid.appendChild(card);
    });

    document.getElementById('countBronze').textContent = `${tiers.bronze[0]} / ${tiers.bronze[1]}`;
    document.getElementById('countSilver').textContent = `${tiers.silver[0]} / ${tiers.silver[1]}`;
    document.getElementById('countGold').textContent = `${tiers.gold[0]} / ${tiers.gold[1]}`;
    document.getElementById('countPlatinum').textContent = `${tiers.platinum[0]} / ${tiers.platinum[1]}`;

    const availableXp = Math.max(0, state.xp - state.spentXp);
    document.getElementById('redeemablePointsText').textContent = `${availableXp} XP`;

    const couponGrid = document.getElementById('couponGrid');
    couponGrid.innerHTML = '';
    state.coupons.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'coupon-card';

      const info = document.createElement('div');
      info.className = 'coupon-info';
      const emo = document.createElement('span');
      emo.className = 'coupon-emoji';
      emo.textContent = c.emoji || '🎁';

      const txt = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'coupon-title';
      title.textContent = c.title;
      const cost = document.createElement('div');
      cost.className = 'coupon-cost';
      cost.textContent = `${c.cost} XP`;

      txt.appendChild(title);
      txt.appendChild(cost);
      info.appendChild(emo);
      info.appendChild(txt);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-gold btn-sm';
      btn.textContent = '🎁 Tebus';
      btn.disabled = availableXp < c.cost;
      btn.addEventListener('click', () => {
        const curAvail = Math.max(0, state.xp - state.spentXp);
        if (curAvail < c.cost) return;
        state.spentXp += c.cost;
        const stamp = new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
        state.redeemedHistory.unshift(`${c.emoji} ${c.title} (${c.cost} XP) — ${getTodayKey()} ${stamp}`);
        state.redeemedHistory = state.redeemedHistory.slice(0, 12);
        saveState();
        playCelebrationChime();
        renderRewardsView();
      });

      card.appendChild(info);
      card.appendChild(btn);
      couponGrid.appendChild(card);
    });

    const logList = document.getElementById('redeemedLogList');
    logList.innerHTML = '';
    if (state.redeemedHistory.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Belum ada kupon ditebus. Kumpul XP dan pilih ganjaran bersama ibu bapa!';
      logList.appendChild(li);
    } else {
      state.redeemedHistory.forEach((entry) => {
        const li = document.createElement('li');
        li.textContent = entry;
        logList.appendChild(li);
      });
    }
  }

  // ===================================================================
  // 7. KAWALAN SCREEN TIME LEMBUT & MOD KUNCI PIN PILIHAN
  // ===================================================================
  let sessionRemainingSec = (state.screenTimeLimitMins || 20) * 60;
  let sessionTimerPaused = false;
  let timeoutModalShown = false;

  function formatMmSs(totalSec) {
    const safe = Math.max(0, totalSec);
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateSessionTimerHud() {
    const pill = document.getElementById('hudTimerPill');
    const txt = document.getElementById('hudTimerText');
    txt.textContent = formatMmSs(sessionRemainingSec);
    pill.classList.toggle('is-warning', sessionRemainingSec <= 120);
  }

  function handleSessionTimeout() {
    if (timeoutModalShown) return;
    timeoutModalShown = true;
    sessionTimerPaused = true;
    playGentleBell();

    if (state.hardLockOnTimeout) {
      document.getElementById('hardLockPinInput').value = '';
      document.getElementById('hardLockError').classList.add('hidden');
      document.getElementById('hardLockModal').classList.remove('hidden');
    } else {
      document.getElementById('softTimeoutModal').classList.remove('hidden');
    }
  }

  setInterval(() => {
    if (sessionTimerPaused) return;
    if (sessionRemainingSec > 0) {
      sessionRemainingSec -= 1;
      updateSessionTimerHud();
      if (sessionRemainingSec <= 0) {
        handleSessionTimeout();
      }
    }
  }, 1000);

  document.getElementById('btnSoftRest').addEventListener('click', () => {
    playTapTone();
    document.getElementById('softTimeoutModal').classList.add('hidden');
    document.getElementById('restOverlay').classList.remove('hidden');
    sessionTimerPaused = true;
  });

  document.getElementById('btnSoftExtend').addEventListener('click', () => {
    playTapTone();
    document.getElementById('softTimeoutModal').classList.add('hidden');
    sessionRemainingSec = 5 * 60;
    timeoutModalShown = false;
    sessionTimerPaused = false;
    updateSessionTimerHud();
  });

  document.getElementById('btnRestResumeNew').addEventListener('click', () => {
    playTapTone();
    document.getElementById('restOverlay').classList.add('hidden');
    sessionRemainingSec = (state.screenTimeLimitMins || 20) * 60;
    timeoutModalShown = false;
    sessionTimerPaused = false;
    updateSessionTimerHud();
  });

  document.getElementById('btnHardLockUnlock').addEventListener('click', () => {
    const val = document.getElementById('hardLockPinInput').value.trim();
    const err = document.getElementById('hardLockError');
    if (val === (state.parentPin || '1234')) {
      playCelebrationChime();
      err.classList.add('hidden');
      document.getElementById('hardLockModal').classList.add('hidden');
      sessionRemainingSec = (state.screenTimeLimitMins || 20) * 60;
      timeoutModalShown = false;
      sessionTimerPaused = false;
      updateSessionTimerHud();
    } else {
      playOopsTone();
      err.classList.remove('hidden');
    }
  });

  // ===================================================================
  // 8. ZON IBU BAPA (BER-PIN + EDITOR KUPON + TETAPAN)
  // ===================================================================
  let draftLimitMins = state.screenTimeLimitMins || 20;

  function renderParentCouponEditor() {
    const list = document.getElementById('parentCouponList');
    list.innerHTML = '';

    state.coupons.forEach((c, idx) => {
      const row = document.createElement('div');
      row.className = 'parent-coupon-row';

      const left = document.createElement('span');
      left.textContent = `${c.emoji || '🎁'} ${c.title} (${c.cost} XP)`;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'Padam';
      delBtn.addEventListener('click', () => {
        playTapTone();
        state.coupons.splice(idx, 1);
        saveState();
        renderParentCouponEditor();
        renderRewardsView();
      });

      row.appendChild(left);
      row.appendChild(delBtn);
      list.appendChild(row);
    });
  }

  function populateParentDashboard() {
    document.getElementById('inputChildName').value = state.childName || 'Juara Cilik';
    document.getElementById('inputNewPin').value = '';
    draftLimitMins = state.screenTimeLimitMins || 20;

    document.querySelectorAll('#durationPills .pill-tab').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.mins) === draftLimitMins);
    });
    document.getElementById('toggleHardLock').checked = Boolean(state.hardLockOnTimeout);
    document.getElementById('parentSaveStatus').classList.add('hidden');
    renderParentCouponEditor();
  }

  document.getElementById('btnOpenParent').addEventListener('click', () => {
    playTapTone();
    sessionTimerPaused = true;
    document.getElementById('parentPinInput').value = '';
    document.getElementById('parentPinError').classList.add('hidden');
    document.getElementById('parentPinGate').classList.remove('hidden');
    document.getElementById('parentDashboard').classList.add('hidden');
    document.getElementById('parentModal').classList.remove('hidden');
  });

  document.getElementById('btnCloseParent').addEventListener('click', () => {
    playTapTone();
    document.getElementById('parentModal').classList.add('hidden');
    if (!timeoutModalShown) sessionTimerPaused = false;
  });

  document.getElementById('btnVerifyParentPin').addEventListener('click', () => {
    const entered = document.getElementById('parentPinInput').value.trim();
    const err = document.getElementById('parentPinError');
    if (entered === (state.parentPin || '1234')) {
      playCelebrationChime();
      err.classList.add('hidden');
      document.getElementById('parentPinGate').classList.add('hidden');
      document.getElementById('parentDashboard').classList.remove('hidden');
      populateParentDashboard();
    } else {
      playOopsTone();
      err.classList.remove('hidden');
    }
  });

  document.querySelectorAll('#durationPills .pill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTapTone();
      draftLimitMins = Number(btn.dataset.mins) || 20;
      document.querySelectorAll('#durationPills .pill-tab').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
    });
  });

  document.getElementById('btnSaveParentSettings').addEventListener('click', () => {
    const nameVal = document.getElementById('inputChildName').value.trim();
    const newPinVal = document.getElementById('inputNewPin').value.trim();
    const statusEl = document.getElementById('parentSaveStatus');
    statusEl.classList.remove('hidden', 'is-success', 'is-error', 'is-info');

    if (newPinVal && !/^\d{4}$/.test(newPinVal)) {
      playOopsTone();
      statusEl.classList.add('is-error');
      statusEl.textContent = 'PIN baharu mestilah tepat 4 angka (contoh: 4580).';
      return;
    }

    if (nameVal) state.childName = nameVal;
    if (newPinVal) state.parentPin = newPinVal;
    state.screenTimeLimitMins = draftLimitMins;
    state.hardLockOnTimeout = document.getElementById('toggleHardLock').checked;
    saveState();

    updateGlobalHud();
    playCelebrationChime();
    statusEl.classList.add('is-success');
    statusEl.textContent = newPinVal
      ? '✅ Tetapan & PIN baharu berjaya disimpan!'
      : '✅ Tetapan ibu bapa berjaya disimpan!';
    document.getElementById('inputNewPin').value = '';
  });

  document.getElementById('btnResetSessionTimer').addEventListener('click', () => {
    playTapTone();
    sessionRemainingSec = (state.screenTimeLimitMins || 20) * 60;
    timeoutModalShown = false;
    updateSessionTimerHud();
    const statusEl = document.getElementById('parentSaveStatus');
    statusEl.classList.remove('hidden', 'is-success', 'is-error', 'is-info');
    statusEl.classList.add('is-info');
    statusEl.textContent = `⏱️ Pemasa sesi diset semula kepada ${state.screenTimeLimitMins} minit.`;
  });

  document.getElementById('btnAddCoupon').addEventListener('click', () => {
    const emoji = document.getElementById('newCouponEmoji').value.trim() || '🎁';
    const title = document.getElementById('newCouponTitle').value.trim();
    const cost = Math.max(10, Math.min(500, Number(document.getElementById('newCouponCost').value) || 50));

    if (!title) {
      playOopsTone();
      return;
    }

    state.coupons.push({
      id: `c_${Date.now()}`,
      emoji,
      title,
      cost
    });
    saveState();
    document.getElementById('newCouponTitle').value = '';
    playCelebrationChime();
    renderParentCouponEditor();
    renderRewardsView();
  });

  document.getElementById('btnResetAllData').addEventListener('click', () => {
    if (!window.confirm('Padam semua kemajuan XP, trofi, dan tetapan CilikQuest?')) return;
    localStorage.removeItem(STORAGE_KEY);
    state = createDefaultState();
    sessionRemainingSec = state.screenTimeLimitMins * 60;
    timeoutModalShown = false;
    selectedMood = state.lastMood;
    populateParentDashboard();
    initAllViews();
    playTapTone();
  });

  // ===================================================================
  // INISIALISASI PWA & PAPARAN AWAL
  // ===================================================================
  function initAllViews() {
    updateGlobalHud();
    updateSessionTimerHud();
    renderMoodCheckIn();
    renderTahfizView();
    startKssrRound('math');
    renderTracingCharList();
    renderTracingGuide();
    renderActiveMission();
    renderRewardsView();
  }

  initAllViews();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
