(function (global) {
  'use strict';

  const QARI_CDN = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/';

  const BISMILLAH = {
    globalId: 1,
    ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    rumi: 'Bismillāhir-raḥmānir-raḥīm',
    ms: 'Dengan nama Allah, Yang Maha Pemurah, lagi Maha Mengasihani.'
  };

  const SURAHS = [
    {
      id: 'fatihah',
      title: 'Surah Al-Fatihah',
      subtitle: 'Pembukaan • 7 Ayat',
      ages: [7, 8, 9],
      ayat: [
        { num: 1, globalId: 1, ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', rumi: 'Bismillāhir-raḥmānir-raḥīm', ms: 'Dengan nama Allah, Yang Maha Pemurah, lagi Maha Mengasihani.' },
        { num: 2, globalId: 2, ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', rumi: 'Al-ḥamdu lillāhi rabbil-‘ālamīn', ms: 'Segala puji tertentu bagi Allah, Tuhan yang memelihara sekalian alam.' },
        { num: 3, globalId: 3, ar: 'الرَّحْمَٰنِ الرَّحِيمِ', rumi: 'Ar-raḥmānir-raḥīm', ms: 'Yang Maha Pemurah, lagi Maha Mengasihani.' },
        { num: 4, globalId: 4, ar: 'مَالِكِ يَوْمِ الدِّينِ', rumi: 'Māliki yaumid-dīn', ms: 'Yang Menguasai pemerintahan hari Pembalasan (hari Akhirat).' },
        { num: 5, globalId: 5, ar: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', rumi: 'Iyyāka na‘budu wa iyyāka nasta‘īn', ms: 'Engkaulah sahaja (Ya Allah) yang kami sembah dan kepada Engkaulah kami memohon pertolongan.' },
        { num: 6, globalId: 6, ar: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', rumi: 'Ihdinaṣ-ṣirāṭal-mustaqīm', ms: 'Tunjukilah kami jalan yang lurus.' },
        { num: 7, globalId: 7, ar: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', rumi: 'Ṣirāṭal-ladhīna an‘amta ‘alaihim ghairil-maghḍūbi ‘alaihim wa laḍ-ḍāllīn', ms: 'Jalan orang-orang yang Engkau kurniakan nikmat, bukan jalan yang dimurkai dan bukan jalan yang sesat.' }
      ]
    },
    {
      id: 'nas',
      title: 'Surah An-Nas',
      subtitle: 'Manusia • 6 Ayat',
      ages: [7, 8, 9],
      ayat: [
        { num: 1, globalId: 6231, ar: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', rumi: 'Qul a‘ūdhu birabbin-nās', ms: 'Katakanlah: Aku berlindung kepada Tuhan manusia.' },
        { num: 2, globalId: 6232, ar: 'مَلِكِ النَّاسِ', rumi: 'Malikin-nās', ms: 'Raja yang menguasai sekalian manusia.' },
        { num: 3, globalId: 6233, ar: 'إِلَٰهِ النَّاسِ', rumi: 'Ilāhin-nās', ms: 'Tuhan yang berhak disembah oleh sekalian manusia.' },
        { num: 4, globalId: 6234, ar: 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', rumi: 'Min sharril-waswāsil-khannās', ms: 'Dari kejahatan pembisik penghasut yang bersembunyi.' },
        { num: 5, globalId: 6235, ar: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', rumi: 'Alladhī yuwaswisu fī ṣudūrin-nās', ms: 'Yang melemparkan bisikan was-was ke dalam dada manusia.' },
        { num: 6, globalId: 6236, ar: 'مِنَ الْجِنَّةِ وَالنَّاسِ', rumi: 'Minal-jinnati wan-nās', ms: 'Dari kalangan jin dan manusia.' }
      ]
    },
    {
      id: 'ikhlas',
      title: 'Surah Al-Ikhlas',
      subtitle: 'Keesaan Allah • 4 Ayat',
      ages: [7, 8, 9],
      ayat: [
        { num: 1, globalId: 6222, ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ', rumi: 'Qul huwallāhu aḥad', ms: 'Katakanlah: Dialah Allah Yang Maha Esa.' },
        { num: 2, globalId: 6223, ar: 'اللَّهُ الصَّمَدُ', rumi: 'Allāhuṣ-ṣamad', ms: 'Allah Yang menjadi tumpuan segala makhluk untuk memohon hajat.' },
        { num: 3, globalId: 6224, ar: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', rumi: 'Lam yalid wa lam yūlad', ms: 'Dia tiada beranak dan Dia pula tidak diperanakkan.' },
        { num: 4, globalId: 6225, ar: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', rumi: 'Wa lam yakul lahū kufuwan aḥad', ms: 'Dan tidak ada sesiapa pun yang setara dengan-Nya.' }
      ]
    },
    {
      id: 'falaq',
      title: 'Surah Al-Falaq',
      subtitle: 'Waktu Subuh • 5 Ayat',
      ages: [8, 9],
      ayat: [
        { num: 1, globalId: 6226, ar: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', rumi: 'Qul a‘ūdhu birabbil-falaq', ms: 'Katakanlah: Aku berlindung kepada Tuhan yang menciptakan cahaya subuh.' },
        { num: 2, globalId: 6227, ar: 'مِن شَرِّ مَا خَلَقَ', rumi: 'Min sharri mā khalaq', ms: 'Dari kejahatan makhluk-makhluk yang Dia ciptakan.' },
        { num: 3, globalId: 6228, ar: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', rumi: 'Wa min sharri ghāsiqin idhā waqab', ms: 'Dan dari kejahatan malam apabila telah gelap gelita.' },
        { num: 4, globalId: 6229, ar: 'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', rumi: 'Wa min sharrin-naffāthāti fil-‘uqad', ms: 'Dan dari kejahatan tukang sihir yang menghembus pada simpulan.' },
        { num: 5, globalId: 6230, ar: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', rumi: 'Wa min sharri ḥāsidin idhā ḥasad', ms: 'Dan dari kejahatan orang yang dengki apabila ia melakukan kedengkiannya.' }
      ]
    },
    {
      id: 'an_nasr',
      title: 'Surah An-Nasr',
      subtitle: 'Pertolongan • 3 Ayat',
      ages: [8, 9],
      ayat: [
        { num: 1, globalId: 6214, ar: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ', rumi: 'Idhā jā’a naṣrullāhi wal-fatḥ', ms: 'Apabila datang pertolongan Allah dan kemenangan.' },
        { num: 2, globalId: 6215, ar: 'وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا', rumi: 'Wa ra’aitan-nāsa yadkhulūna fī dīnillāhi afwājā', ms: 'Dan engkau melihat manusia masuk dalam agama Allah beramai-ramai.' },
        { num: 3, globalId: 6216, ar: 'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا', rumi: 'Fasabbiḥ biḥamdi rabbika wastaghfirh, innahū kāna tawwābā', ms: 'Maka ucapkanlah tasbih dengan memuji Tuhanmu dan mintalah ampun kepada-Nya, sesungguhnya Dia amat menerima taubat.' }
      ]
    }
  ];

  function normalizeAge(age) {
    const n = Number(age);
    if (n === 7) return 7;
    if (n === 9) return 9;
    return 8;
  }

  function getRecommendedSurahIndex(age) {
    const a = normalizeAge(age);
    if (a === 7) return 0; // Al-Fatihah
    if (a === 8) return 3; // Al-Falaq
    return 4; // An-Nasr
  }

  const DOAS = [
    {
      id: 'doa_belajar',
      title: 'Doa Sebelum Belajar',
      ar: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا',
      rumi: 'Rabbi zidnī ‘ilman warzuqnī fahman',
      ms: '“Ya Tuhanku, tambahkanlah ilmu kepadaku dan kurniakanlah aku kefahaman.”',
      tip: 'Duduk dengan sopan sebelum mula membaca buku atau membuka pelajaran.'
    },
    {
      id: 'doa_ibu_bapa',
      title: 'Doa Untuk Ibu Bapa',
      ar: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      rumi: 'Rabbighfir lī waliwālidayya warḥamhumā kamā rabbayānī ṣaghīrā',
      ms: '“Ya Allah, ampunilah dosaku dan dosa kedua ibu bapaku serta kasihanilah mereka.”',
      tip: 'Sentiasa bercakap lembut, patuh dan membantu ibu bapa di rumah.'
    },
    {
      id: 'doa_makan',
      title: 'Doa Sebelum Makan',
      ar: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ',
      rumi: 'Allāhumma bārik lanā fīmā razaqtanā wa qinā ‘adhāban-nār',
      ms: '“Ya Allah, berkatilah rezeki yang Engkau kurniakan kepada kami dan jauhkan kami dari api neraka.”',
      tip: 'Basuh tangan, baca Bismillah dan makan menggunakan tangan kanan.'
    },
    {
      id: 'doa_tidur',
      title: 'Doa Sebelum Tidur',
      ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
      rumi: 'Bismikallāhumma amūtu wa aḥyā',
      ms: '“Dengan nama-Mu ya Allah aku mati dan aku hidup.”',
      tip: 'Tidur awal membantu badan membesar sihat dan bangun segar untuk Solat Subuh!'
    }
  ];

  const WUDUK_STEPS = [
    '1. Niat Wuduk & Membaca Bismillah',
    '2. Membasuh Kedua Tapak Tangan & Berkumur',
    '3. Membasuh Muka (3 Kali)',
    '4. Membasuh Tangan Hingga ke Siku (3 Kali)',
    '5. Menyapu Sebahagian Kepala & Telinga',
    '6. Membasuh Kaki Hingga ke Buku Lali & Doa'
  ];

  // Daily Seed PRNG (deterministik mengikut tarikh hari ini)
  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createDailyRng(seedStr) {
    let s = hashString(seedStr || '2026-01-01');
    return function nextRand() {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithRng(arr, rng) {
    const copy = arr.slice();
    const rand = rng || Math.random;
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildNumericOptions(correct, minVal, maxVal, step) {
    const set = new Set([correct]);
    const deltaPool = step ? [-step * 2, -step, step, step * 2] : [-10, -3, -2, -1, 1, 2, 3, 10];
    let guard = 0;
    while (set.size < 4 && guard < 40) {
      guard += 1;
      const d = deltaPool[Math.floor(Math.random() * deltaPool.length)];
      const cand = correct + d;
      if (cand >= minVal && cand <= maxVal) set.add(cand);
    }
    while (set.size < 4) {
      set.add(correct + set.size + 1);
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function formatRinggit(totalSen) {
    const rm = Math.floor(totalSen / 100);
    const sen = totalSen % 100;
    if (rm === 0) return `${sen} sen`;
    if (sen === 0) return `RM${rm}`;
    return `RM${rm}.${String(sen).padStart(2, '0')}`;
  }

  function generateMathQuestion(age) {
    const aLevel = normalizeAge(age);
    const mode = Math.floor(Math.random() * 5);

    // UMUR 7 (DARJAH 1): Tambah/tolak 1-20, sifir 2-3, syiling/RM1-RM10, jam tepat/setengah
    if (aLevel === 7) {
      if (mode === 0) {
        const a = 2 + Math.floor(Math.random() * 10);
        const b = 1 + Math.floor(Math.random() * (20 - a));
        const ans = a + b;
        const opts = buildNumericOptions(ans, 2, 25, 1);
        return {
          topic: 'Tambah Asas (1–20)',
          q: `${a} + ${b} = ?`,
          opts: opts.map(String),
          ans: opts.indexOf(ans),
          exp: `Bilang menaik daripada ${a} sebanyak ${b} langkah → ${ans}.`
        };
      }
      if (mode === 1) {
        const a = 8 + Math.floor(Math.random() * 13); // 8..20
        const b = 1 + Math.floor(Math.random() * (a - 1));
        const ans = a - b;
        const opts = buildNumericOptions(ans, 1, 20, 1);
        return {
          topic: 'Tolak Asas (1–20)',
          q: `${a} - ${b} = ?`,
          opts: opts.map(String),
          ans: opts.indexOf(ans),
          exp: `${a} ditolak ${b} meninggalkan ${ans}.`
        };
      }
      if (mode === 2) {
        const table = Math.random() < 0.5 ? 2 : 3;
        const mult = 1 + Math.floor(Math.random() * 10);
        const ans = table * mult;
        const opts = buildNumericOptions(ans, 2, 36, table);
        return {
          topic: `Sifir ${table} (Tahun 1)`,
          q: `${mult} × ${table} = ?`,
          opts: opts.map(String),
          ans: opts.indexOf(ans),
          exp: `${mult} kumpulan ${table} bersamaan ${ans}.`
        };
      }
      if (mode === 3) {
        const coins = [10, 20, 50];
        const useNote = Math.random() < 0.5;
        if (useNote) {
          const rmPool = [100, 500];
          const r1 = rmPool[Math.floor(Math.random() * rmPool.length)];
          const r2 = rmPool[Math.floor(Math.random() * rmPool.length)];
          const totalSen = r1 + r2;
          const optsSen = buildNumericOptions(totalSen, 200, 1200, 100);
          return {
            topic: 'Kira Wang RM1–RM10',
            q: `Adik ada sekeping wang ${formatRinggit(r1)} dan sekeping ${formatRinggit(r2)}. Berapa jumlahnya?`,
            opts: optsSen.map(formatRinggit),
            ans: optsSen.indexOf(totalSen),
            exp: `${formatRinggit(r1)} + ${formatRinggit(r2)} = ${formatRinggit(totalSen)}.`
          };
        }
        const c1 = coins[Math.floor(Math.random() * coins.length)];
        const c2 = coins[Math.floor(Math.random() * coins.length)];
        const totalSen = c1 + c2;
        const optsSen = buildNumericOptions(totalSen, 10, 120, 10);
        return {
          topic: 'Kira Syiling Malaysia',
          q: `Berapakah jumlah duit syiling ${c1} sen + ${c2} sen?`,
          opts: optsSen.map(formatRinggit),
          ans: optsSen.indexOf(totalSen),
          exp: `${c1} sen + ${c2} sen = ${formatRinggit(totalSen)}.`
        };
      }
      const hour = 1 + Math.floor(Math.random() * 12);
      const minute = Math.random() < 0.5 ? 0 : 30;
      const fmtTime = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
      const ansStr = fmtTime(hour, minute);
      const altTimes = new Set([ansStr]);
      while (altTimes.size < 4) {
        const rh = ((hour + Math.floor(Math.random() * 4)) % 12) + 1;
        const rm = Math.random() < 0.5 ? 0 : 30;
        altTimes.add(fmtTime(rh, rm));
      }
      const opts = Array.from(altTimes).sort();
      return {
        topic: 'Baca Jam Tepat & Setengah',
        q: 'Pukul berapakah yang ditunjukkan oleh jam di bawah?',
        clock: { hour, minute },
        opts,
        ans: opts.indexOf(ansStr),
        exp: `Jarum pendek menunjuk ke ${hour} dan jarum panjang di minit ${String(minute).padStart(2, '0')} → ${ansStr}.`
      };
    }

    // UMUR 9 (DARJAH 3): Sifir 2-9 penuh, darab/bahagi asas, baki RM100, jam selang 5 minit
    if (aLevel === 9) {
      if (mode === 0) {
        const table = 4 + Math.floor(Math.random() * 6); // 4..9
        const mult = 3 + Math.floor(Math.random() * 7); // 3..9
        const ans = table * mult;
        const opts = buildNumericOptions(ans, 8, 99, table);
        return {
          topic: `Sifir ${table} (Tahun 3)`,
          q: `${mult} × ${table} = ?`,
          opts: opts.map(String),
          ans: opts.indexOf(ans),
          exp: `${mult} darab ${table} ialah ${ans}.`
        };
      }
      if (mode === 1) {
        const div = 2 + Math.floor(Math.random() * 8); // 2..9
        const ans = 2 + Math.floor(Math.random() * 8); // 2..9
        const total = div * ans;
        const opts = buildNumericOptions(ans, 2, 15, 1);
        return {
          topic: 'Bahagi Asas',
          q: `${total} ÷ ${div} = ?`,
          opts: opts.map(String),
          ans: opts.indexOf(ans),
          exp: `Kerana ${ans} × ${div} = ${total}, maka ${total} ÷ ${div} = ${ans}.`
        };
      }
      if (mode === 2) {
        const a = 12 + Math.floor(Math.random() * 14); // 12..25
        const b = 2 + Math.floor(Math.random() * 3); // 2..4
        const ans = a * b;
        const opts = buildNumericOptions(ans, 20, 110, 2);
        return {
          topic: 'Darab Dua Digit',
          q: `${a} × ${b} = ?`,
          opts: opts.map(String),
          ans: opts.indexOf(ans),
          exp: `${a} didarab dengan ${b} ialah ${ans}.`
        };
      }
      if (mode === 3) {
        const item1 = 15 + Math.floor(Math.random() * 30);
        const item2 = 10 + Math.floor(Math.random() * 25);
        const totalSpent = item1 + item2;
        const change = 100 - totalSpent;
        const optsRm = buildNumericOptions(change, 5, 80, 5);
        return {
          topic: 'Kira Baki Wang RM100',
          q: `Ayah membeli buku RM${item1} dan beg RM${item2}. Jika bayar dengan RM100, berapakah bakinya?`,
          opts: optsRm.map((v) => `RM${v}`),
          ans: optsRm.indexOf(change),
          exp: `Jumlah belanja = RM${item1} + RM${item2} = RM${totalSpent}. Baki = RM100 - RM${totalSpent} = RM${change}.`
        };
      }
      const hour = 1 + Math.floor(Math.random() * 12);
      const minPool = [5, 10, 20, 25, 35, 40, 50, 55];
      const minute = minPool[Math.floor(Math.random() * minPool.length)];
      const fmtTime = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
      const ansStr = fmtTime(hour, minute);
      const altTimes = new Set([ansStr]);
      while (altTimes.size < 4) {
        const rh = ((hour + Math.floor(Math.random() * 2)) % 12) + 1;
        const rm = minPool[Math.floor(Math.random() * minPool.length)];
        altTimes.add(fmtTime(rh, rm));
      }
      const opts = Array.from(altTimes).sort();
      return {
        topic: 'Baca Jam Selang 5 Minit',
        q: 'Baca muka jam di bawah dengan teliti. Pukul berapakah sekarang?',
        clock: { hour, minute },
        opts,
        ans: opts.indexOf(ansStr),
        exp: `Jarum panjang menunjukkan ${minute} minit selepas pukul ${hour} → ${ansStr}.`
      };
    }

    // UMUR 8 (DARJAH 2): Tambah/tolak hingga 1000, sifir 2-5, wang RM10-RM50, jam suku/setengah
    if (mode === 0) {
      const a = 120 + Math.floor(Math.random() * 450);
      const b = 110 + Math.floor(Math.random() * 320);
      const ans = a + b;
      const opts = buildNumericOptions(ans, 200, 999, 10);
      return {
        topic: 'Tambah Hingga 1000',
        q: `${a} + ${b} = ?`,
        opts: opts.map(String),
        ans: opts.indexOf(ans),
        exp: `Jumlahkan sa, puluh dan ratus: ${a} + ${b} = ${ans}.`
      };
    }
    if (mode === 1) {
      const a = 420 + Math.floor(Math.random() * 480);
      const b = 115 + Math.floor(Math.random() * 290);
      const ans = a - b;
      const opts = buildNumericOptions(ans, 50, 850, 10);
      return {
        topic: 'Tolak Hingga 1000',
        q: `${a} - ${b} = ?`,
        opts: opts.map(String),
        ans: opts.indexOf(ans),
        exp: `${a} ditolak ${b} bersamaan ${ans}.`
      };
    }
    if (mode === 2) {
      const table = 2 + Math.floor(Math.random() * 4); // Sifir 2..5
      const mult = 2 + Math.floor(Math.random() * 8);
      const ans = table * mult;
      const opts = buildNumericOptions(ans, 4, 60, table);
      return {
        topic: `Sifir ${table} (Tahun 2)`,
        q: `${mult} × ${table} = ?`,
        opts: opts.map(String),
        ans: opts.indexOf(ans),
        exp: `${mult} kumpulan ${table} bersamaan ${ans}.`
      };
    }
    if (mode === 3) {
      const notesPool = [100, 500, 1000, 2000];
      const coinsPool = [10, 20, 50];
      const note = notesPool[Math.floor(Math.random() * notesPool.length)];
      const coin1 = coinsPool[Math.floor(Math.random() * coinsPool.length)];
      const coin2 = coinsPool[Math.floor(Math.random() * coinsPool.length)];
      const totalSen = note + coin1 + coin2;
      const optsSen = buildNumericOptions(totalSen, 100, 2500, 10);
      return {
        topic: 'Kira Duit (RM & sen)',
        q: `Kamu ada ${formatRinggit(note)}, ${formatRinggit(coin1)} dan ${formatRinggit(coin2)}. Berapakah jumlah wang kamu?`,
        opts: optsSen.map(formatRinggit),
        ans: optsSen.indexOf(totalSen),
        exp: `${formatRinggit(note)} + ${formatRinggit(coin1 + coin2)} = ${formatRinggit(totalSen)}.`
      };
    }
    const hour = 1 + Math.floor(Math.random() * 12);
    const minuteOptions = [0, 15, 30, 45];
    const minute = minuteOptions[Math.floor(Math.random() * minuteOptions.length)];
    const fmtTime = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
    const ansStr = fmtTime(hour, minute);
    const altTimes = new Set([ansStr]);
    while (altTimes.size < 4) {
      const rh = ((hour + Math.floor(Math.random() * 3)) % 12) + 1;
      const rm = minuteOptions[Math.floor(Math.random() * minuteOptions.length)];
      altTimes.add(fmtTime(rh, rm));
    }
    const opts = Array.from(altTimes).sort();
    return {
      topic: 'Baca Jam Suku & Setengah',
      q: 'Lihat jarum jam pada muka jam di bawah. Pukul berapakah sekarang?',
      clock: { hour, minute },
      opts,
      ans: opts.indexOf(ansStr),
      exp: `Jarum pendek menunjuk ke ${hour} dan jarum panjang di minit ${String(minute).padStart(2, '0')} → ${ansStr}.`
    };
  }

  const SAINS_BANK_BY_AGE = {
    7: [
      { topic: 'Deria Manusia (Thn 1)', q: 'Apakah organ deria yang membolehkan kita merasa manis buah tembikai?', opts: ['Mata', 'Lidah', 'Hidung', 'Telinga'], ans: 1, exp: 'Lidah mempunyai tunas rasa untuk mengenal manis, masam, masin dan pahit.' },
      { topic: 'Haiwan & Pembiakan (Thn 1)', q: 'Haiwan manakah yang membiak dengan cara bertelur?', opts: ['Kucing', 'Ayam', 'Kambing', 'Arnab'], ans: 1, exp: 'Ayam membiak dengan cara bertelur, manakala kucing, kambing dan arnab melahirkan anak.' },
      { topic: 'Bahagian Tumbuhan (Thn 1)', q: 'Bahagian tumbuhan manakah yang menyerap air dari dalam tanah?', opts: ['Daun', 'Bunga', 'Akar', 'Buah'], ans: 2, exp: 'Akar menyerap air dan menyokong tumbuhan berdiri tegak.' },
      { topic: 'Bumi & Langit (Thn 1)', q: 'Sumber cahaya semula jadi utama pada waktu siang ialah...', opts: ['Bulan', 'Lampu jalan', 'Matahari', 'Kilat'], ans: 2, exp: 'Matahari mengeluarkan cahaya dan haba sendiri pada waktu siang.' },
      { topic: 'Magnet (Thn 1)', q: 'Objek manakah yang boleh ditarik oleh magnet?', opts: ['Paku besi', 'Pemadam getah', 'Kertas lukisan', 'Sudu plastik'], ans: 0, exp: 'Magnet menarik objek yang diperbuat daripada besi atau keluli.' },
      { topic: 'Penyerapan Air (Thn 1)', q: 'Bahan manakah yang dapat menyerap tumpahan air di meja?', opts: ['Kain tuala kapas', 'Sudu besi', 'Pembaris plastik', 'Guli kaca'], ans: 0, exp: 'Kain kapas mempunyai liang penyerap air yang baik.' }
    ],
    8: [
      { topic: 'Keperluan Tumbuhan (Thn 2)', q: 'Mengapakah anak benih di dalam almari gelap layu dan kekuningan?', opts: ['Tiada cahaya matahari', 'Terlalu banyak muzik', 'Tanah berwarna coklat', 'Angin terlalu perlahan'], ans: 0, exp: 'Tumbuhan memerlukan cahaya matahari untuk membuat makanannya.' },
      { topic: 'Pembiakan Haiwan (Thn 2)', q: 'Haiwan manakah yang membiak dengan cara bertelur?', opts: ['Kucing', 'Kambing', 'Penyu', 'Lembu'], ans: 2, exp: 'Penyu bertelur di tepi pantai manakala kucing, kambing dan lembu beranak.' },
      { topic: 'Terang & Gelap (Thn 2)', q: 'Mengapakah bayang-bayang terbentuk apabila lampu suluh disuluh pada buku?', opts: ['Cahaya tidak dapat menembusi buku', 'Buku menyerap angin', 'Lampu menjadi sejuk', 'Cahaya bertukar menjadi air'], ans: 0, exp: 'Bayang-bayang terbentuk apabila cahaya dihalang oleh objek legap.' },
      { topic: 'Bentuk Muka Bumi (Thn 2)', q: 'Kawasan tanah yang rendah dan berair mengalir menuju ke laut dipanggil...', opts: ['Sungai', 'Gunung berapi', 'Gurun', 'Awan'], ans: 0, exp: 'Sungai mengalirkan air tawar dari kawasan tanah tinggi menuju ke laut.' },
      { topic: 'Campuran Bahan (Thn 2)', q: 'Bagaimanakah cara terpantas memisahkan klip kertas besi daripada pasir?', opts: ['Guna magnet', 'Rendam dalam sirap', 'Tiup dengan kipas', 'Masak atas dapur'], ans: 0, exp: 'Magnet menarik klip kertas besi tanpa menarik pasir.' },
      { topic: 'Keselamatan Sains (Thn 2)', q: 'Apakah langkah yang betul selepas menjalankan aktiviti di kebun atau bilik sains?', opts: ['Basuh tangan dengan sabun', 'Makan terus tanpa cuci tangan', 'Biar alatan bersepah', 'Buang tanah ke dalam sinki'], ans: 0, exp: 'Membasuh tangan dengan sabun menjaga kebersihan dan kesihatan diri.' }
    ],
    9: [
      { topic: 'Gigi Manusia (Thn 3)', q: 'Jenis gigi manakah yang berfungsi untuk mengisar dan melumatkan makanan?', opts: ['Gigi kacip', 'Gigi taring', 'Gigi geraham', 'Gigi susu'], ans: 2, exp: 'Gigi geraham lebar dan kuat untuk melumatkan makanan sebelum ditelan.' },
      { topic: 'Tabiat Pemakanan (Thn 3)', q: 'Haiwan yang makan tumbuhan DAN haiwan lain seperti ayam dan monyet dipanggil...', opts: ['Herbivor', 'Karnivor', 'Omnivor', 'Amfibia'], ans: 2, exp: 'Omnivor bermaksud haiwan yang memakan kedua-dua tumbuhan dan daging.' },
      { topic: 'Ketumpatan (Thn 3)', q: 'Mengapakah buah oren yang dikupas kulitnya tenggelam manakala yang berkulit timbul?', opts: ['Kulit oren mempunyai rongga udara', 'Isi oren lebih panas', 'Air menjadi lebih masin', 'Kulit oren diperbuat daripada besi'], ans: 0, exp: 'Rongga udara pada kulit oren menjadikannya kurang tumpat daripada air.' },
      { topic: 'Asid & Alkali (Thn 3)', q: 'Kertas litmus biru bertukar menjadi MERAH apabila diuji dengan jus limau kerana jus limau bersifat...', opts: ['Asid', 'Alkali', 'Neutral', 'Manis'], ans: 0, exp: 'Bahan berasid seperti limau menukarkan kertas litmus biru kepada merah.' },
      { topic: 'Sistem Suria (Thn 3)', q: 'Planet manakah yang terletak paling hampir dengan Matahari dalam Sistem Suria?', opts: ['Bumi', 'Utarid', 'Marikh', 'Musytari'], ans: 1, exp: 'Utarid (Mercury) ialah planet pertama dan paling hampir dengan Matahari.' },
      { topic: 'Magnet & Kutub (Thn 3)', q: 'Apa berlaku apabila dua kutub magnet yang SAMA (Utara + Utara) didekatkan?', opts: ['Menarik kuat', 'Menolak antara satu sama lain', 'Bertukar warna', 'Cair serta-merta'], ans: 1, exp: 'Kutub magnet yang sama akan menolak (repel), manakala kutub berlainan akan menarik.' }
    ]
  };

  const SAINS_BANK = [].concat(SAINS_BANK_BY_AGE[7], SAINS_BANK_BY_AGE[8], SAINS_BANK_BY_AGE[9]);

  const BAHASA_BANK_BY_AGE = {
    7: [
      { topic: 'BM • Kata Nama Khas (Thn 1)', q: 'Pilih ayat yang menggunakan huruf besar dengan betul.', opts: ['adik saya bernama umar.', 'Adik saya bernama Umar.', 'adik Saya Bernama umar.', 'Adik saya bernama umar.'], ans: 1, exp: 'Permulaan ayat dan Kata Nama Khas ("Umar") mesti bermula dengan huruf besar.' },
      { topic: 'BM • Kata Kerja (Thn 1)', q: 'Aisyah sedang ___ pokok bunga di halaman rumah setiap petang.', opts: ['menyiram', 'memasak', 'menjahit', 'membaca'], ans: 0, exp: 'Aktiviti menjaga pokok bunga dengan air dipanggil "menyiram".' },
      { topic: 'BI • Articles (Thn 1)', q: 'Zaki brings ___ umbrella because it is raining outside.', opts: ['a', 'an', 'many', 'two'], ans: 1, exp: 'Use "an" before a vowel sound ("umbrella").' },
      { topic: 'BI • Polite Greetings (Thn 1)', q: 'Before entering the classroom, we greet our teacher by saying...', opts: ['Good morning, Teacher', 'See you last year', 'Never mind', 'Stop talking'], ans: 0, exp: '"Good morning, Teacher" is a polite greeting in the morning.' },
      { topic: 'BI • Vocabulary (Thn 1)', q: 'A baby cat is called a ___.', opts: ['puppy', 'kitten', 'calf', 'duckling'], ans: 1, exp: 'A baby cat is a kitten, while a baby dog is a puppy.' },
      { topic: 'BM • Nilai Murni (Thn 1)', q: 'Apabila ibu memberi hadiah, kita ucapkan...', opts: ['Terima kasih, ibu', 'Tolong diam', 'Saya lupa', 'Cepat lagi'], ans: 0, exp: 'Mengucapkan terima kasih ialah amalan budi bahasa yang mulia.' }
    ],
    8: [
      { topic: 'BM • Penjodoh Bilangan (Thn 2)', q: 'Ibu membeli tiga ___ pisang emas di pasar kampung.', opts: ['ekor', 'buah', 'sikat', 'batang'], ans: 2, exp: 'Pisang dalam gugusan menggunakan penjodoh bilangan "sikat" atau "tandan".' },
      { topic: 'BM • Kata Adjektif (Thn 2)', q: 'Air sungai di Kampung Ilmu kelihatan sangat ___ dan bersih.', opts: ['jernih', 'bising', 'masam', 'tajam'], ans: 0, exp: '"Jernih" bermaksud bersih dan mudah ditembusi cahaya.' },
      { topic: 'BM • Nilai Murni (Thn 2)', q: 'Apabila terjumpa dompet di sekolah, kita hendaklah...', opts: ['menyimpannya sendiri', 'menyerahkannya kepada guru', 'membuangnya ke tong sampah', 'menyorokkan di bawah meja'], ans: 1, exp: 'Sikap amanah dan jujur ialah akhlak terpuji.' },
      { topic: 'BI • Opposites (Thn 2)', q: 'The library is quiet, while the playground is ___.', opts: ['small', 'noisy', 'dark', 'cold'], ans: 1, exp: 'The opposite of "quiet" (senyap) is "noisy" (bising).' },
      { topic: 'BI • Verbs (Thn 2)', q: 'Birds use their wings to ___ high in the sky.', opts: ['swim', 'fly', 'dig', 'sleep'], ans: 1, exp: 'Birds fly using their wings.' },
      { topic: 'BI • Plural Nouns (Thn 2)', q: 'There are five ___ swimming in the clear river.', opts: ['fish', 'fishes box', 'bird', 'cat'], ans: 0, exp: '"Fish" stays "fish" when counting the same kind of fish.' }
    ],
    9: [
      { topic: 'BM • Pemahaman (Thn 3)', q: '“Setiap pagi Ahad, penduduk Kampung Ilmu bergotong-royong membersihkan surau.” Mengapakah mereka berbuat demikian?', opts: ['Agar surau bersih dan selesa', 'Kerana tiada air di rumah', 'Untuk menjual batu sungai', 'Supaya dapat tidur di padang'], ans: 0, exp: 'Gotong-royong memupuk semangat muafakat dan menjaga kebersihan tempat ibadah.' },
      { topic: 'BM • Simpulan Bahasa (Thn 3)', q: 'Hana suka menolong rakan yang kesusahan kerana dia seorang yang ___.', opts: ['ringan tulang', 'berat mulut', 'kaki bangku', 'lipas kudung'], ans: 0, exp: '"Ringan tulang" bermaksud rajin bekerja dan suka menolong orang.' },
      { topic: 'BM • Imbuhan (Thn 3)', q: 'Cikgu Amir ___ buku latihan matematik ke atas meja murid.', opts: ['meletakkan', 'terletakkan', 'diletak', 'berletak'], ans: 0, exp: 'Kata kerja aktif transitif yang tepat ialah "meletakkan".' },
      { topic: 'BI • Reading Comprehension (Thn 3)', q: '“Amir saved RM2 every week to buy a storybook.” Why did Amir save money?', opts: ['To buy a storybook', 'To buy ice cream every hour', 'To lose his coins', 'To sleep early'], ans: 0, exp: 'The sentence clearly states Amir saved money to buy a storybook.' },
      { topic: 'BI • Past Tense (Thn 3)', q: 'Yesterday, my family and I ___ to the village library together.', opts: ['walk', 'walked', 'walking', 'walks'], ans: 1, exp: 'The time marker "Yesterday" requires past tense ("walked").' },
      { topic: 'BI • Prepositions (Thn 3)', q: 'The wooden bridge is built ___ the flowing river.', opts: ['across', 'inside', 'underneath', 'between'], ans: 0, exp: 'A bridge goes "across" a river from one bank to the other.' }
    ]
  };

  const BAHASA_BANK = [].concat(BAHASA_BANK_BY_AGE[7], BAHASA_BANK_BY_AGE[8], BAHASA_BANK_BY_AGE[9]);

  function getDailyQuizSet(subject, dateStr, count, age) {
    const aLevel = normalizeAge(age);
    const rng = createDailyRng(`${dateStr}_${subject}_age${aLevel}`);
    if (subject === 'math') {
      const qs = [];
      for (let i = 0; i < (count || 5); i++) qs.push(generateMathQuestion(aLevel));
      return qs;
    }
    const map = subject === 'science' ? SAINS_BANK_BY_AGE : BAHASA_BANK_BY_AGE;
    const pool = map[aLevel] || map[8];
    return shuffleWithRng(pool, rng).slice(0, count || 5);
  }

  const TRACING_SETS = {
    hijaiyah: [
      { id: 'alif', char: 'ا', name: 'Alif', hint: 'Tarik garisan lurus dari titik emas ke bawah.', start: [0.5, 0.2], boxScale: 0.72 },
      { id: 'ba', char: 'ب', name: 'Ba', hint: 'Lengkung dari kanan ke kiri bersama satu titik di bawah.', start: [0.72, 0.42], boxScale: 0.65 },
      { id: 'ta', char: 'ت', name: 'Ta', hint: 'Lengkung seperti Ba dengan dua titik di atas.', start: [0.72, 0.44], boxScale: 0.65 },
      { id: 'jim', char: 'ج', name: 'Jim', hint: 'Lukis bahu atas lalu lengkung bulat ke bawah.', start: [0.38, 0.28], boxScale: 0.64 },
      { id: 'dal', char: 'د', name: 'Dal', hint: 'Condong dari atas kanan dan belok rata ke kiri.', start: [0.56, 0.34], boxScale: 0.66 },
      { id: 'ra', char: 'ر', name: 'Ra', hint: 'Luncur lengkung lembut ke bawah kiri.', start: [0.58, 0.34], boxScale: 0.66 },
      { id: 'sin', char: 'س', name: 'Sin', hint: 'Buat 3 gigi kecil dari kanan diikuti mangkuk besar.', start: [0.74, 0.42], boxScale: 0.6 },
      { id: 'mim', char: 'م', name: 'Mim', hint: 'Bulatan kecil di atas dan ekor lurus ke bawah.', start: [0.56, 0.36], boxScale: 0.64 },
      { id: 'nun', char: 'ن', name: 'Nun', hint: 'Lengkung mangkuk dalam dengan satu titik di tengah.', start: [0.68, 0.38], boxScale: 0.64 },
      { id: 'wau', char: 'و', name: 'Wau', hint: 'Kepala bulat kecil kemudian turun ekor melengkung.', start: [0.54, 0.36], boxScale: 0.66 }
    ],
    numbers: [
      { id: '1', char: '1', name: 'Nombor 1 (Satu)', hint: 'Tarik garisan tegak lurus dari titik emas ke bawah.', start: [0.5, 0.2], boxScale: 0.68 },
      { id: '2', char: '2', name: 'Nombor 2 (Dua)', hint: 'Lengkung atas ke bawah kiri, lalu garis rata ke kanan.', start: [0.35, 0.32], boxScale: 0.68 },
      { id: '3', char: '3', name: 'Nombor 3 (Tiga)', hint: 'Dua lengkung kembar menghadap ke kiri.', start: [0.36, 0.28], boxScale: 0.68 },
      { id: '4', char: '4', name: 'Nombor 4 (Empat)', hint: 'Turun serong ke kiri, garis rata kanan, potong tegak.', start: [0.56, 0.22], boxScale: 0.68 },
      { id: '5', char: '5', name: 'Nombor 5 (Lima)', hint: 'Garis atas ke kiri, turun sedikit dan perut bulat.', start: [0.62, 0.24], boxScale: 0.68 },
      { id: '6', char: '6', name: 'Nombor 6 (Enam)', hint: 'Turun melengkung dari atas dan pusing bulatan bawah.', start: [0.58, 0.24], boxScale: 0.68 },
      { id: '7', char: '7', name: 'Nombor 7 (Tujuh)', hint: 'Garis rata ke kanan kemudian serong ke bawah kiri.', start: [0.34, 0.24], boxScale: 0.68 },
      { id: '8', char: '8', name: 'Nombor 8 (Lapan)', hint: 'Pusing huruf S dan sambung semula ke atas.', start: [0.5, 0.22], boxScale: 0.68 },
      { id: '9', char: '9', name: 'Nombor 9 (Sembilan)', hint: 'Bulatan atas dahulu kemudian turun ekornya.', start: [0.62, 0.32], boxScale: 0.68 }
    ],
    jawi_sambung: [
      { id: 'js_ba', char: 'با', name: 'Suku Kata: Ba (با)', hint: 'Gabungan huruf Ba dan Alif dari kanan ke atas kiri.', start: [0.68, 0.56], boxScale: 0.54 },
      { id: 'js_ta', char: 'تا', name: 'Suku Kata: Ta (تا)', hint: 'Gabungan huruf Ta dua titik dan Alif tegak.', start: [0.68, 0.56], boxScale: 0.54 },
      { id: 'js_ja', char: 'جا', name: 'Suku Kata: Ja (جا)', hint: 'Bahu Jim dari kiri bersambung naik tegak Alif.', start: [0.66, 0.54], boxScale: 0.54 },
      { id: 'js_ma', char: 'ما', name: 'Suku Kata: Ma (ما)', hint: 'Gelung kecil Mim lalu naik garis Alif.', start: [0.66, 0.56], boxScale: 0.54 },
      { id: 'js_sa', char: 'سا', name: 'Suku Kata: Sa (سا)', hint: 'Tiga gigi Sin dari kanan disambung Alif tegak.', start: [0.72, 0.56], boxScale: 0.52 },
      { id: 'js_bu', char: 'بو', name: 'Suku Kata: Bu (بو)', hint: 'Huruf Ba menyambung kepala dan ekor Wau.', start: [0.7, 0.44], boxScale: 0.54 },
      { id: 'js_bi', char: 'بي', name: 'Suku Kata: Bi (بي)', hint: 'Ba bersambung lengkung mangkuk Ya.', start: [0.7, 0.44], boxScale: 0.54 }
    ]
  };

  const ACTIVE_MISSIONS = [
    { emoji: '🤸', category: 'Kardio Ceria', title: 'Lompat bintang 10 kali!', tip: 'Berdiri di ruang lapang dan kira kuat-kuat dari 1 hingga 10!' },
    { emoji: '🙌', category: 'Regangan Tinggi', title: 'Regangan tangan tinggi ke langit 10 saat!', tip: 'Jengketkan kaki sedikit dan capai awan tinggi-tinggi!' },
    { emoji: '🏃', category: 'Larian Laju', title: 'Lari setempat laju-laju selama 15 saat!', tip: 'Hayunkan tangan seiring dengan lutut seperti pelari pecut!' },
    { emoji: '🐸', category: 'Gerak Haiwan', title: 'Lompat katak 6 kali di ruang lapang!', tip: 'Mendarat dengan kedua-dua kaki secara lembut dan senyum lebar!' },
    { emoji: '💪', category: 'Regangan Bahu', title: 'Pusingkan bahu ke belakang 8 kali dan ke depan 8 kali!', tip: 'Membantu badan rasa ringan selepas duduk belajar.' },
    { emoji: '🦩', category: 'Keseimbangan', title: 'Imbang badan atas sebelah kaki 10 saat, kemudian tukar kaki!', tip: 'Rentangkan kedua-dua tangan seperti burung flamingo supaya tidak jatuh.' },
    { emoji: '🔵', category: 'Pencari Warna', title: 'Cari 2 objek warna biru dalam rumah dalam 30 saat!', tip: 'Contohnya cawan, bantal, pensel atau buku warna biru — tunjukkan kepada ibu atau ayah!' },
    { emoji: '🌳', category: 'Nafas Tenang', title: 'Tarik nafas dalam 4 kiraan dan hembus perlahan 5 kali!', tip: 'Bayangkan menghidu bau bunga yang wangi di taman kampung.' }
  ];

  const NATURE_CRITTERS = [
    {
      id: 'crit_butterfly',
      emoji: '🦋',
      name: 'Rama-rama Raja',
      x: 150,
      y: 395,
      fact: 'Rama-rama merasai kemanisan nektar bunga menggunakan deria di kakinya! Ia juga membantu pendebungaan bunga di kebun.'
    },
    {
      id: 'crit_bee',
      emoji: '🐝',
      name: 'Lebah Madu',
      x: 475,
      y: 215,
      fact: 'Lebah bekerja secara berpasukan dalam koloni. Surah An-Nahl di dalam Al-Quran menceritakan keajaiban lebah dan madu yang berkhasiat.'
    },
    {
      id: 'crit_frog',
      emoji: '🐸',
      name: 'Katak Sungai',
      x: 935,
      y: 195,
      fact: 'Katak ialah haiwan amfibia yang boleh hidup di darat dan dalam air. Ia bernafas menggunakan paru-paru dan kulit lembapnya.'
    },
    {
      id: 'crit_fish',
      emoji: '🐟',
      name: 'Ikan Lampam Sungai',
      x: 1455,
      y: 325,
      fact: 'Ikan bernafas di dalam air menggunakan insang dan mengimbangi badannya dengan sirip.'
    },
    {
      id: 'crit_squirrel',
      emoji: '🐿️',
      name: 'Tupai Kelapa',
      x: 500,
      y: 575,
      fact: 'Tupai mempunyai ekor gebu yang membantunya mengimbang badan semasa melompat pantas dari satu dahan pokok ke dahan lain!'
    },
    {
      id: 'crit_hornbill',
      emoji: '🦜',
      name: 'Burung Enggang',
      x: 765,
      y: 515,
      fact: 'Burung Enggang ialah khazanah hutan Malaysia yang terkenal dengan paruh besarnya. Ia membantu menyebarkan biji benih pokok hutan.'
    },
    {
      id: 'crit_turtle',
      emoji: '🐢',
      name: 'Penyu Belimbing',
      x: 185,
      y: 685,
      fact: 'Penyu membiak dengan bertelur di pantai berpasir pada waktu malam. Kita mesti elakkan membuang plastik ke sungai atau laut agar penyu selamat!'
    },
    {
      id: 'crit_hibiscus',
      emoji: '🌺',
      name: 'Bunga Raya',
      x: 686,
      y: 732,
      fact: 'Bunga Raya ialah Bunga Kebangsaan Malaysia! Lima kelopak merahnya melambangkan lima prinsip Rukun Negara.'
    },
    {
      id: 'crit_banana',
      emoji: '🍌',
      name: 'Pokok Pisang Kampung',
      x: 1200,
      y: 540,
      fact: 'Pokok pisang hanya berbuah sekali bagi setiap batang, manakala daunnya yang lebar sering dijadikan pembungkus kuih dan nasi lemak!'
    },
    {
      id: 'crit_firefly',
      emoji: '✨',
      name: 'Kunang-kunang Sungai',
      x: 1485,
      y: 680,
      fact: 'Kunang-kunang menghasilkan cahaya sejuk semula jadi dipanggil bioluminesens di hujung badannya untuk berkomunikasi pada waktu malam.'
    }
  ];

  const LITTER_TEMPLATES = [
    { key: 'paper', emoji: '🗞️', name: 'Surat Khabar Lama', bin: 'biru', hint: 'Diperbuat daripada kertas.' },
    { key: 'box', emoji: '📦', name: 'Kotak Kadbod Kecil', bin: 'biru', hint: 'Kotak kertas boleh diproses semula.' },
    { key: 'book', emoji: '📄', name: 'Kertas Terpakai', bin: 'biru', hint: 'Kertas bersih masuk tong kitar semula kertas.' },
    { key: 'jar', emoji: '🫙', name: 'Balang Kaca Jem', bin: 'coklat', hint: 'Diperbuat daripada kaca.' },
    { key: 'glass', emoji: '🍾', name: 'Botol Kaca Sirap', bin: 'coklat', hint: 'Botol kaca perlu diasingkan ke tong khas.' },
    { key: 'can', emoji: '🥫', name: 'Tin Minuman Kosong', bin: 'jingga', hint: 'Tin aluminium berkilau.' },
    { key: 'plastic', emoji: '🧴', name: 'Botol Air Plastik', bin: 'jingga', hint: 'Botol plastik dan tin berkongsi tong warna ini.' }
  ];

  const LITTER_SPOTS = [
    [330, 375], [495, 355], [760, 340], [960, 335],
    [1145, 345], [405, 725], [355, 935], [680, 915],
    [870, 695], [1135, 775], [1380, 790], [845, 430]
  ];

  const NATURE_SPOTS = [
    [150, 395], [475, 215], [935, 195], [1455, 325],
    [500, 575], [765, 515], [185, 685], [686, 732],
    [1200, 540], [1485, 680], [480, 1005], [1180, 960]
  ];

  const LITTER_POOL = LITTER_TEMPLATES.slice(0, 6).map((t, idx) => ({
    id: `lit_${t.key}_${idx}`,
    key: t.key,
    emoji: t.emoji,
    name: t.name,
    bin: t.bin,
    hint: t.hint,
    x: LITTER_SPOTS[idx][0],
    y: LITTER_SPOTS[idx][1]
  }));

  function getDailyWorldSpawns(dateStr, gameDay) {
    const rng = createDailyRng(`${dateStr}_day_${gameDay || 1}`);
    const pickedSpotsL = shuffleWithRng(LITTER_SPOTS, rng);
    const pickedTemplates = shuffleWithRng(LITTER_TEMPLATES, rng);
    const dailyLitter = [];
    for (let i = 0; i < 5; i++) {
      const tpl = pickedTemplates[i % pickedTemplates.length];
      const spot = pickedSpotsL[i];
      dailyLitter.push({
        id: `lit_d${gameDay}_${i}_${tpl.key}`,
        key: tpl.key,
        emoji: tpl.emoji,
        name: tpl.name,
        bin: tpl.bin,
        hint: tpl.hint,
        x: spot[0],
        y: spot[1]
      });
    }

    const pickedSpecies = shuffleWithRng(NATURE_CRITTERS, rng).slice(0, 5);
    const pickedSpotsN = shuffleWithRng(NATURE_SPOTS, rng);
    const dailyCritters = pickedSpecies.map((sp, idx) => ({
      id: sp.id,
      emoji: sp.emoji,
      name: sp.name,
      fact: sp.fact,
      x: pickedSpotsN[idx][0],
      y: pickedSpotsN[idx][1]
    }));

    return { dailyLitter, dailyCritters };
  }

  const TOK_KETUA_QUESTS = [
    {
      id: 'tk_recycle_school',
      title: 'Kampung Bersih, Minda Pintar',
      desc: 'Kutip 2 sampah kitar semula & jawab 3 soalan betul di Sekolah Ilmu.',
      rewardXp: 20,
      goals: [
        { metric: 'recycled', target: 2, label: 'Kitar semula 2 sampah di jalan kampung' },
        { metric: 'schoolCorrect', target: 3, label: 'Jawab 3 soalan betul di Sekolah Ilmu' }
      ]
    },
    {
      id: 'tk_nature_garden',
      title: 'Sahabat Alam Kampung',
      desc: 'Kaji 2 spesies Teroka Alam & siram Kebun Mini hari ini.',
      rewardXp: 20,
      goals: [
        { metric: 'nature', target: 2, label: 'Kaji 2 spesies haiwan/tumbuhan alam' },
        { metric: 'garden', target: 1, label: 'Siram pokok di Kebun Mini' }
      ]
    },
    {
      id: 'tk_math_active',
      title: 'Cergas Badan, Cerdik Akal',
      desc: 'Jawab 4 soalan Sekolah Ilmu & lengkapkan 1 Misi Cergas 60 Saat.',
      rewardXp: 20,
      goals: [
        { metric: 'schoolCorrect', target: 4, label: 'Jawab 4 soalan betul di Sekolah Ilmu' },
        { metric: 'field', target: 1, label: 'Tamatkan 1 cabaran Misi Cergas 60 Saat' }
      ]
    },
    {
      id: 'tk_surau_recycle',
      title: 'Kebersihan Sebahagian Iman',
      desc: 'Selesaikan 1 aktiviti di Surau Kampung & kutip 2 sampah kitar semula.',
      rewardXp: 20,
      goals: [
        { metric: 'surau', target: 1, label: 'Sertai bacaan/doa/wuduk di Surau Kampung' },
        { metric: 'recycled', target: 2, label: 'Kitar semula 2 sampah kampung' }
      ]
    },
    {
      id: 'tk_art_nature',
      title: 'Seniman Alam Semula Jadi',
      desc: 'Lakar 2 huruf atau nombor di Pondok Seni & kaji 1 spesies alam.',
      rewardXp: 20,
      goals: [
        { metric: 'art', target: 2, label: 'Sahkan 2 lakaran di Pondok Seni' },
        { metric: 'nature', target: 1, label: 'Kumpul 1 Kad Fakta Alam hari ini' }
      ]
    }
  ];

  function getDailyTokKetuaQuest(dateStr, gameDay) {
    const rng = createDailyRng(`${dateStr}_tokketua_${gameDay || 1}`);
    const idx = Math.floor(rng() * TOK_KETUA_QUESTS.length);
    return TOK_KETUA_QUESTS[idx];
  }

  function generatePracticeQuestion(subject, age) {
    const aLevel = normalizeAge(age);
    if (subject === 'math') return generateMathQuestion(aLevel);
    const map = subject === 'science' ? SAINS_BANK_BY_AGE : BAHASA_BANK_BY_AGE;
    const pool = map[aLevel] || map[8];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const SHOP_DECORATIONS = [
    { id: 'deco_flowers', emoji: '🌺', name: 'Taman Pokok Bunga', desc: 'Menghiasi laman Rumah & laluan Kampung dengan bunga warna-warni.', cost: 40 },
    { id: 'deco_pelita', emoji: '🏮', name: 'Lampu Pelita Kampung', desc: 'Menyala terang berwarna emas ketika waktu Senja & Malam!', cost: 60 },
    { id: 'deco_pond', emoji: '🪷', name: 'Kolam Ikan Teratai', desc: 'Kolam berair jernih dengan ikan berenang di tepi Rumah.', cost: 80 },
    { id: 'deco_gazebo', emoji: '⛱️', name: 'Wakaf Rehat Teduh', desc: 'Wakaf kayu selesa berhampiran Kebun Mini untuk berehat.', cost: 100 },
    { id: 'deco_arch', emoji: '🎊', name: 'Gerbang Kampung Ilmu', desc: 'Gerbang gemilang dengan bendera kecil di tengah jambatan.', cost: 120 }
  ];

  const SHOP_COSMETICS = [
    { id: 'cos_boots', emoji: '👟', name: 'Kasut Laju Kampung', desc: 'Menambah kelajuan berjalan atas peta dengan kesan jejak debu lembut.', cost: 50 },
    { id: 'cos_aura', emoji: '✨', name: 'Aura Bintang Emas', desc: 'Gelang cahaya bintang emas berkilau lembut mengelilingi watak atas peta.', cost: 70 },
    { id: 'cos_crown', emoji: '👑', name: 'Mahkota Juara', desc: 'Mahkota pengembara emas berkilau di atas kepala watak atas peta.', cost: 90 },
    { id: 'cos_rainbow', emoji: '🌈', name: 'Jejak Pelangi Kampung', desc: 'Meninggalkan kesan jejak warna pelangi lembut setiap kali berjalan.', cost: 80 }
  ];

  const TROPHIES = [
    { id: 't_checkin', tier: 'bronze', medal: '🥉', title: 'Langkah Pertama', desc: 'Buat 1 Daily Check-In di Kampung Ilmu.' },
    { id: 't_surau1', tier: 'bronze', medal: '🥉', title: 'Sahabat Surau', desc: 'Dengar atau lengkapkan 1 aktiviti Surau.' },
    { id: 't_recycle3', tier: 'bronze', medal: '🥉', title: 'Wira Kebersihan', desc: 'Kitar semula 3 sampah dengan tong yang tepat.' },
    { id: 't_school1', tier: 'silver', medal: '🥈', title: 'Pelajar Rajin', desc: 'Tamatkan 1 pusingan Kuiz Sekolah Ilmu.' },
    { id: 't_art3', tier: 'silver', medal: '🥈', title: 'Jari Emas', desc: 'Lakar 3 huruf atau nombor di Pondok Seni.' },
    { id: 't_nature4', tier: 'silver', medal: '🥈', title: 'Pengesan Alam', desc: 'Kumpul 4 Kad Fakta Sains haiwan kampung.' },
    { id: 't_deco1', tier: 'gold', medal: '🥇', title: 'Penghias Kampung', desc: 'Beli dan pasang 1 item Hias Kampung di peta.' },
    { id: 't_sleep', tier: 'gold', medal: '🥇', title: 'Disiplin Masa', desc: 'Tidur di katil rumah untuk simpan kemajuan & mula hari baharu.' },
    { id: 't_platinum', tier: 'platinum', medal: '💎', title: 'Juara Tahap!', desc: 'Buka kesemua 8 trofi Gangsa, Perak & Emas!' }
  ];

  const HEADWEAR_BY_GENDER = {
    boy: [
      { id: 'kopiah', icon: '🧢', label: 'Kopiah' },
      { id: 'topi', icon: '👒', label: 'Topi' },
      { id: 'biasa', icon: '👦', label: 'Biasa' }
    ],
    girl: [
      { id: 'tudung', icon: '🧕', label: 'Tudung' },
      { id: 'topi', icon: '👒', label: 'Topi' },
      { id: 'reben', icon: '🎀', label: 'Reben' }
    ]
  };

  const DEFAULT_COUPONS = [
    { id: 'c_dinner', emoji: '🍽️', title: 'Pilih Menu Makan Malam', cost: 50 },
    { id: 'c_park', emoji: '🛝', title: 'Main Taman 30 Minit', cost: 80 },
    { id: 'c_story', emoji: '📖', title: 'Pilih Cerita Sebelum Tidur', cost: 40 },
    { id: 'c_craft', emoji: '🎨', title: 'Masa Kraf Bersama Keluarga', cost: 100 }
  ];

  const SHIRT_COLORS = [
    { id: 'blue', hex: '#2563eb', name: 'Biru Elektrik' },
    { id: 'teal', hex: '#14b8a6', name: 'Turquoise' },
    { id: 'gold', hex: '#eab308', name: 'Kuning Emas' },
    { id: 'rose', hex: '#e11d48', name: 'Merah Ceria' },
    { id: 'purple', hex: '#7c3aed', name: 'Ungu Kreatif' }
  ];

  const JAKIM_ZONES = [
    // Selangor (semua 9 daerah rasmi di bawah 3 kod zon JAKIM)
    { code: 'SGR01', label: 'SGR01 — Selangor (Gombak, Petaling, Sepang, Hulu Langat, Hulu Selangor, Shah Alam)' },
    { code: 'SGR02', label: 'SGR02 — Selangor (Kuala Selangor, Sabak Bernam)' },
    { code: 'SGR03', label: 'SGR03 — Selangor (Klang, Kuala Langat)' },
    // Wilayah Persekutuan
    { code: 'WLY01', label: 'WLY01 — Wilayah Persekutuan (Kuala Lumpur, Putrajaya)' },
    { code: 'WLY02', label: 'WLY02 — Wilayah Persekutuan (Labuan)' },
    // Johor
    { code: 'JHR01', label: 'JHR01 — Johor (Pulau Aur, Pulau Pemanggil)' },
    { code: 'JHR02', label: 'JHR02 — Johor (Johor Bahru, Kota Tinggi, Mersing, Kulai)' },
    { code: 'JHR03', label: 'JHR03 — Johor (Kluang, Pontian)' },
    { code: 'JHR04', label: 'JHR04 — Johor (Batu Pahat, Muar, Segamat, Gemas Johor, Tangkak)' },
    // Kedah
    { code: 'KDH01', label: 'KDH01 — Kedah (Kota Setar, Kubang Pasu, Pokok Sena)' },
    { code: 'KDH02', label: 'KDH02 — Kedah (Kuala Muda, Yan, Pendang)' },
    { code: 'KDH03', label: 'KDH03 — Kedah (Padang Terap, Sik)' },
    { code: 'KDH04', label: 'KDH04 — Kedah (Baling)' },
    { code: 'KDH05', label: 'KDH05 — Kedah (Bandar Baharu, Kulim)' },
    { code: 'KDH06', label: 'KDH06 — Kedah (Langkawi)' },
    { code: 'KDH07', label: 'KDH07 — Kedah (Puncak Gunung Jerai)' },
    // Kelantan
    { code: 'KTN01', label: 'KTN01 — Kelantan (Bachok, Kota Bharu, Machang, Pasir Mas, Pasir Puteh, Tanah Merah, Tumpat, Kuala Krai, Mukim Chiku)' },
    { code: 'KTN02', label: 'KTN02 — Kelantan (Gua Musang, Jeli, Lojing)' },
    // Melaka
    { code: 'MLK01', label: 'MLK01 — Melaka (Seluruh Negeri Melaka)' },
    // Negeri Sembilan
    { code: 'NGS01', label: 'NGS01 — Negeri Sembilan (Tampin, Jempol)' },
    { code: 'NGS02', label: 'NGS02 — Negeri Sembilan (Jelebu, Kuala Pilah, Rembau)' },
    { code: 'NGS03', label: 'NGS03 — Negeri Sembilan (Port Dickson, Seremban)' },
    // Pahang
    { code: 'PHG01', label: 'PHG01 — Pahang (Pulau Tioman)' },
    { code: 'PHG02', label: 'PHG02 — Pahang (Kuantan, Pekan, Muadzam Shah)' },
    { code: 'PHG03', label: 'PHG03 — Pahang (Jerantut, Temerloh, Maran, Bera, Chenor, Jengka)' },
    { code: 'PHG04', label: 'PHG04 — Pahang (Bentong, Lipis, Raub)' },
    { code: 'PHG05', label: 'PHG05 — Pahang (Genting Sempah, Janda Baik, Bukit Tinggi)' },
    { code: 'PHG06', label: 'PHG06 — Pahang (Cameron Highlands, Genting Highlands, Bukit Fraser)' },
    { code: 'PHG07', label: 'PHG07 — Pahang (Zon Khas Daerah Rompin)' },
    // Perlis & Pulau Pinang
    { code: 'PLS01', label: 'PLS01 — Perlis (Seluruh Negeri Perlis)' },
    { code: 'PNG01', label: 'PNG01 — Pulau Pinang (Seluruh Negeri Pulau Pinang)' },
    // Perak
    { code: 'PRK01', label: 'PRK01 — Perak (Tapah, Slim River, Tanjung Malim)' },
    { code: 'PRK02', label: 'PRK02 — Perak (Kuala Kangsar, Sg. Siput, Ipoh, Batu Gajah, Kampar)' },
    { code: 'PRK03', label: 'PRK03 — Perak (Lenggong, Pengkalan Hulu, Grik)' },
    { code: 'PRK04', label: 'PRK04 — Perak (Temengor, Belum)' },
    { code: 'PRK05', label: 'PRK05 — Perak (Kg Gajah, Teluk Intan, Bagan Datuk, Seri Iskandar, Beruas, Parit, Lumut, Sitiawan, Pulau Pangkor)' },
    { code: 'PRK06', label: 'PRK06 — Perak (Selama, Taiping, Bagan Serai, Parit Buntar)' },
    { code: 'PRK07', label: 'PRK07 — Perak (Bukit Larut)' },
    // Sabah
    { code: 'SBH01', label: 'SBH01 — Sabah (Sandakan Timur, Bukit Garam, Semawang, Temanggong, Tambisan, Sukau)' },
    { code: 'SBH02', label: 'SBH02 — Sabah (Beluran, Telupid, Pinangah, Terusan, Kuamut, Sandakan Barat)' },
    { code: 'SBH03', label: 'SBH03 — Sabah (Lahad Datu, Silabukan, Kunak, Sahabat, Semporna, Tungku, Tawau Timur)' },
    { code: 'SBH04', label: 'SBH04 — Sabah (Bandar Tawau, Balong, Merotai, Kalabakan, Tawau Barat)' },
    { code: 'SBH05', label: 'SBH05 — Sabah (Kudat, Kota Marudu, Pitas, Pulau Banggi)' },
    { code: 'SBH06', label: 'SBH06 — Sabah (Gunung Kinabalu)' },
    { code: 'SBH07', label: 'SBH07 — Sabah (Kota Kinabalu, Ranau, Kota Belud, Tuaran, Penampang, Papar, Putatan)' },
    { code: 'SBH08', label: 'SBH08 — Sabah (Pensiangan, Keningau, Tambunan, Nabawan)' },
    { code: 'SBH09', label: 'SBH09 — Sabah (Beaufort, Kuala Penyu, Sipitang, Tenom, Long Pasia, Membakut, Weston)' },
    // Sarawak
    { code: 'SWK01', label: 'SWK01 — Sarawak (Limbang, Lawas, Sundar, Trusan)' },
    { code: 'SWK02', label: 'SWK02 — Sarawak (Miri, Niah, Bekenu, Sibuti, Marudi)' },
    { code: 'SWK03', label: 'SWK03 — Sarawak (Pandan, Belaga, Suai, Tatau, Sebauh, Bintulu)' },
    { code: 'SWK04', label: 'SWK04 — Sarawak (Sibu, Mukah, Dalat, Song, Igan, Oya, Balingian, Kanowit, Kapit)' },
    { code: 'SWK05', label: 'SWK05 — Sarawak (Sarikei, Matu, Julau, Rajang, Daro, Bintangor, Belawai)' },
    { code: 'SWK06', label: 'SWK06 — Sarawak (Lubok Antu, Sri Aman, Roban, Debak, Kabong, Lingga, Engkelili, Betong, Spaoh, Pusa, Saratok)' },
    { code: 'SWK07', label: 'SWK07 — Sarawak (Serian, Simunjan, Samarahan, Sebuyau, Meludam)' },
    { code: 'SWK08', label: 'SWK08 — Sarawak (Kuching, Bau, Lundu, Sematan)' },
    { code: 'SWK09', label: 'SWK09 — Sarawak (Zon Khas Kampung Patarikan)' },
    // Terengganu
    { code: 'TRG01', label: 'TRG01 — Terengganu (Kuala Terengganu, Marang, Kuala Nerus)' },
    { code: 'TRG02', label: 'TRG02 — Terengganu (Besut, Setiu)' },
    { code: 'TRG03', label: 'TRG03 — Terengganu (Hulu Terengganu)' },
    { code: 'TRG04', label: 'TRG04 — Terengganu (Dungun, Kemaman)' }
  ];

  const PRAYER_META = [
    { key: 'fajr', name: 'Subuh' },
    { key: 'dhuhr', name: 'Zohor' },
    { key: 'asr', name: 'Asar' },
    { key: 'maghrib', name: 'Maghrib' },
    { key: 'isha', name: 'Isyak' }
  ];

  const HERITAGE_GAMES = [
    {
      id: 'tarik_upih',
      emoji: '🌴',
      name: 'Tarik Upih',
      fact: 'Menggunakan pelepah pokok pinang tua sebagai kereta tarik di halaman rumah kampung.',
      rules: 'Seorang duduk di atas pelepah upih sambil memegang hujung pangkalnya, seorang lagi menarik menuju garisan penamat.',
      status: 'Akan Datang'
    },
    {
      id: 'gasing',
      emoji: '🌀',
      name: 'Gasing Pangkah',
      fact: 'Permainan tradisional terkenal di Kelantan, Terengganu dan Melaka yang menguji imbangan serta ketangkasan tali.',
      rules: 'Lilit tali pada paksi gasing, hayun ke gelanggang tanah untuk berpusing paling lama atau memangkah gasing lawan.',
      status: 'Akan Datang'
    },
    {
      id: 'galah_panjang',
      emoji: '🏃',
      name: 'Galah Panjang',
      fact: 'Dimainkan berpasukan atas petak gelanggang yang dilukis dengan kapur atau kayu di tanah lapang.',
      rules: 'Pasukan penyerang cuba melepasi setiap garisan pertahanan hingga ke hujung dan berpatah balik tanpa disentuh penjaga.',
      status: 'Akan Datang'
    },
    {
      id: 'baling_selipar',
      emoji: '🩴',
      name: 'Baling Selipar',
      fact: 'Permainan lasak yang mengasah ketepatan membidik serta strategi mengelak pihak lawan.',
      rules: 'Runtuhkan menara 3 selipar dengan balingan tepat, kemudian bina semula susunan sebelum terkena balingan pasukan lawan.',
      status: 'Akan Datang'
    },
    {
      id: 'konda_kondi',
      emoji: '🪵',
      name: 'Konda Kondi',
      fact: 'Permainan dua batang kayu pendek dan panjang yang turut melatih kemahiran mengira jarak mata.',
      rules: 'Pukul atau cungkil kayu pendek sejauh mungkin dari lubang asas sebelum pasukan lawan sempat menyambut atau membaling balik.',
      status: 'Akan Datang'
    },
    {
      id: 'teng_teng',
      emoji: '⬜',
      name: 'Teng-Teng (Ketinting)',
      fact: 'Permainan melompat petak bernombor yang melatih keseimbangan sebelah kaki kanak-kanak.',
      rules: 'Campak gundu ke petak sasaran mengikut giliran, lompat satu kaki melangkaui petak gundu hingga ke rumah atas dan patah balik.',
      status: 'Akan Datang'
    }
  ];

  const AGE_OPTIONS = [
    { age: 7, label: '7 Tahun (Darjah 1)' },
    { age: 8, label: '8 Tahun (Darjah 2)' },
    { age: 9, label: '9 Tahun (Darjah 3)' }
  ];

  const PET_OPTIONS = [
    { id: 'oyen', icon: '🐱', label: 'Oyen (Kucing)' },
    { id: 'capybara', icon: '🦫', label: 'Capybara' }
  ];

  global.CQData = {
    QARI_CDN,
    BISMILLAH,
    SURAHS,
    DOAS,
    WUDUK_STEPS,
    TRACING_SETS,
    ACTIVE_MISSIONS,
    NATURE_CRITTERS,
    LITTER_POOL,
    TOK_KETUA_QUESTS,
    SHOP_DECORATIONS,
    SHOP_COSMETICS,
    TROPHIES,
    HEADWEAR_BY_GENDER,
    AGE_OPTIONS,
    PET_OPTIONS,
    DEFAULT_COUPONS,
    SHIRT_COLORS,
    JAKIM_ZONES,
    PRAYER_META,
    HERITAGE_GAMES,
    normalizeAge,
    getRecommendedSurahIndex,
    getDailyQuizSet,
    getDailyWorldSpawns,
    getDailyTokKetuaQuest,
    generatePracticeQuestion,
    generateMathQuestion,
    shuffleWithRng,
    createDailyRng
  };
})(window);
