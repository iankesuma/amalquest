/* AmalQuest core — state, storage, XP, kartu, audio, TTS */
(function () {
  'use strict';
  var AQ = window.AQ = window.AQ || {};

  /* ---------- storage ---------- */
  var META_KEY = 'aq_meta';
  AQ.meta = function () {
    try { return JSON.parse(localStorage.getItem(META_KEY)) || { children: [], active: null, set: {}, versi: 1 }; }
    catch (e) { return { children: [], active: null, set: {}, versi: 1 }; }
  };
  AQ.saveMeta = function (m) { localStorage.setItem(META_KEY, JSON.stringify(m)); };

  AQ.setting = function (k, v) {
    var m = AQ.meta();
    if (v === undefined) return (m.set || {})[k];
    m.set = m.set || {}; m.set[k] = v; AQ.saveMeta(m); return v;
  };

  AQ.child = function () {
    var m = AQ.meta();
    return m.children.filter(function (c) { return c.id === m.active; })[0] || null;
  };

  function key(id, part) { return 'aq_' + id + '_' + part; }

  AQ.data = function (part) {
    var c = AQ.child(); if (!c) return part === 'log' ? {} : (part === 'kartu' ? [] : {});
    try {
      var raw = localStorage.getItem(key(c.id, part));
      if (!raw) return part === 'log' ? {} : (part === 'kartu' ? [] : AQ.blankPet());
      return JSON.parse(raw);
    } catch (e) { return part === 'log' ? {} : (part === 'kartu' ? [] : AQ.blankPet()); }
  };
  AQ.save = function (part, val) {
    var c = AQ.child(); if (!c) return;
    localStorage.setItem(key(c.id, part), JSON.stringify(val));
  };

  AQ.blankPet = function () {
    return { xp: 0, level: 1, stage: 1, koin: 0, streak: 0, best: 0, lastDay: '', cahaya: 0, cahayaDay: '', items: [], mood: 'normal' };
  };

  /* ---------- tanggal ---------- */
  AQ.today = function (d) {
    var t = d || new Date();
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  };
  AQ.addDays = function (s, n) {
    var p = s.split('-').map(Number); var d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + n);
    return AQ.today(d);
  };
  AQ.hariNama = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  /* ---------- amal ---------- */
  AQ.PRAYERS = [
    { k: 'subuh', n: 'Subuh', e: '🌄', xp: 12 },
    { k: 'dzuhur', n: 'Zuhur', e: '☀️', xp: 10 },
    { k: 'asr', n: 'Ashar', e: '🌤️', xp: 10 },
    { k: 'maghrib', n: 'Maghrib', e: '🌇', xp: 10 },
    { k: 'isya', n: 'Isya', e: '🌙', xp: 10 }
  ];
  AQ.TASKS = [
    { k: 'ayat', n: 'Baca 1 ayat', e: '📖', xp: 15 },
    { k: 'doa', n: 'Hafal 1 doa', e: '🤲', xp: 10 },
    { k: 'adab', n: 'Satu adab hari ini', e: '🌟', xp: 10 },
    { k: 'sedekah', n: 'Sedekah', e: '💝', xp: 15 }
  ];

  AQ.logToday = function () {
    var log = AQ.data('log'), t = AQ.today();
    if (!log[t]) log[t] = { verified: {}, pinOk: false };
    return log;
  };

  AQ.taskDone = function (log, k) {
    var e = log[k];
    return !!e;
  };

  AQ.doneCount = function (day) {
    var log = AQ.data('log'), e = log[day] || {}, v = e.verified || {}, n = 0;
    AQ.PRAYERS.forEach(function (p) { if (v[p.k]) n++; });
    return n;
  };

  AQ.totalDone = function (day) {
    var log = AQ.data('log'), e = log[day] || {}, v = e.verified || {}, n = 0;
    Object.keys(v).forEach(function (k) { if (v[k]) n++; });
    return n;
  };

  AQ.markAmal = function (k, cb) {
    var log = AQ.logToday(), t = AQ.today();
    if (log[t].verified[k]) return cb && cb(false, 'sudah');
    AQ.requirePin(function (ok) {
      if (!ok) return cb && cb(false, 'pin');
      log = AQ.logToday();
      log[t].verified[k] = Date.now();
      AQ.save('log', log);

      var pet = AQ.pet();
      var prevStage = pet.stage;
      var xp = 0;
      AQ.PRAYERS.concat(AQ.TASKS).forEach(function (p) { if (p.k === k) xp = p.xp; });
      pet.xp += xp;
      pet.koin += Math.round(xp / 2);
      if (pet.cahayaDay !== t) { pet.cahaya = 0; pet.cahayaDay = t; }
      pet.cahaya = Math.min(5, pet.cahaya + 1);
      AQ.applyDay(pet);
      AQ.save('pet', pet);

      AQ.sfx('correct');
      AQ.speak('Alhamdulillah');
      var card = AQ.maybeUnlockCard(0.3);
      cb && cb(true, { xp: xp, card: card, stageUp: AQ.stageOf(pet.xp) > prevStage });
      if (AQ.afterChange) AQ.afterChange();
    });
  };

  /* ---------- pet ---------- */
  AQ.pet = function () { return AQ.data('pet'); };
  AQ.stageOf = function (xp) {
    if (xp >= 900) return 4;
    if (xp >= 300) return 3;
    if (xp >= 60) return 2;
    return 1;
  };
  AQ.stageName = ['', 'Telur', 'Kecil', 'Sedang', 'Dewasa'];
  AQ.levelOf = function (xp) {
    var t = [0, 100, 300, 700, 1400, 2500, 4000], l = 1;
    for (var i = 0; i < t.length; i++) if (xp >= t[i]) l = i + 1;
    return l;
  };
  AQ.nextLevelAt = function (xp) {
    var t = [0, 100, 300, 700, 1400, 2500, 4000];
    for (var i = 0; i < t.length; i++) if (xp < t[i]) return t[i];
    return 4000;
  };

  AQ.applyDay = function (pet) {
    var log = AQ.data('log');
    var t = AQ.today(), y = AQ.addDays(t, -1);
    var safar = AQ.setting('safar') === 1;
    // streak: hari dianggap "hitung" kalau >= 4 amal terverifikasi
    if (!safar && AQ.totalDone(t) >= 4 && pet.lastDay !== t) {
      pet.streak = (pet.lastDay === y) ? (pet.streak + 1) : 1;
      pet.lastDay = t;
      pet.best = Math.max(pet.best || 0, pet.streak);
    }
    // hadiah harian: sekali per hari, +10 koin
    if (pet.hadiahDay !== t) {
      pet.hadiahDay = t;
      pet.koin = (pet.koin || 0) + 10;
      pet.hadiahBaru = true;
    }
    pet.stage = AQ.stageOf(pet.xp);
    pet.level = AQ.levelOf(pet.xp);
    return pet;
  };

  AQ.spriteSrc = function (stage) {
    var c = AQ.child(); if (!c) return '';
    var sfx = c.gaya === 'gemas' ? '-g' : '';
    var st = Math.max(1, Math.min(4, stage || 1));
    return 'data/sprites/' + c.hewan + sfx + '_' + st + '.svg';
  };

  /* ---------- PIN ---------- */
  AQ.requirePin = function (cb) {
    var mode = AQ.setting('mode') || 'harian';
    var c = AQ.child();
    if (!c || !c.pin) return cb(true);
    if (mode === 'longgar') return cb(true);
    if (mode === 'harian') {
      var log = AQ.logToday(), t = AQ.today();
      if (log[t].pinOk) return cb(true);
      return AQ.askPin('Verifikasi orang tua', 'Masukkan PIN untuk hari ini', function (ok) {
        if (ok) { var l = AQ.logToday(); l[AQ.today()].pinOk = true; AQ.save('log', l); }
        cb(ok);
      });
    }
    AQ.askPin('Verifikasi orang tua', 'Masukkan PIN untuk amal ini', cb);
  };

  AQ.askPin = function (title, sub, cb) {
    var c = AQ.child(), buf = '';
    var lock = AQ.setting('pinLock') || 0;
    if (lock && Date.now() < lock) {
      var sisa = Math.ceil((lock - Date.now()) / 1000);
      AQ.toast('Terlalu banyak percobaan. Coba lagi ' + sisa + ' detik');
      return cb(false);
    }
    var panel = document.getElementById('sheet-panel');
    panel.innerHTML = '<h3>' + title + '</h3><p>' + sub + '</p>' +
      '<div class="pindots" id="pd"><i></i><i></i><i></i><i></i></div>' +
      '<div class="pin" id="pad"></div>' +
      '<button class="btn ghost" onclick="AQ.sheet(false)">Batal</button>';
    var pad = panel.querySelector('#pad');
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '✓'].forEach(function (n) {
      var b = document.createElement('button');
      b.textContent = n;
      b.onclick = function () {
        if (n === 'C') { buf = ''; paint(); return; }
        if (n === '✓') { check(); return; }
        if (buf.length < 4) { buf += String(n); paint(); if (buf.length === 4) setTimeout(check, 120); }
      };
      pad.appendChild(b);
    });
    function paint() {
      var d = panel.querySelectorAll('#pd i');
      for (var i = 0; i < 4; i++) d[i].className = i < buf.length ? 'f' : '';
    }
    function check() {
      if (buf === String(c.pin)) {
        AQ.setting('pinFail', 0); AQ.sheet(false); cb(true);
      } else {
        var f = (AQ.setting('pinFail') || 0) + 1;
        AQ.setting('pinFail', f);
        if (f >= 5) {
          AQ.setting('pinLock', Date.now() + 60000);
          AQ.setting('pinFail', 0);
          AQ.toast('PIN salah 5x — tunggu 60 detik');
        } else {
          AQ.toast('PIN salah (' + f + '/5)');
        }
        buf = ''; paint(); AQ.sfx('wrong');
      }
    }
    AQ.sheet(true);
  };

  /* ---------- kartu ---------- */
  AQ.cards = null;
  AQ.loadCards = function (cb) {
    if (AQ.cards) return cb(AQ.cards);
    fetch('data/kartu.json').then(function (r) { return r.json(); }).then(function (j) {
      AQ.cards = j.kartu; cb(AQ.cards);
    }).catch(function () { AQ.cards = []; cb([]); });
  };

  AQ.preloadCards = function () {
    if (AQ.cards) return;
    AQ.loadCards(function () {});
  };
  AQ.maybeUnlockCard = function (p) {
    var owned = AQ.data('kartu') || [];
    if (!AQ.cards || !AQ.cards.length) { AQ.preloadCards(); return null; }
    if (Math.random() > p) return null;
    var pool = AQ.cards.filter(function (c) { return owned.indexOf(c.id) < 0; });
    if (!pool.length) return null;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    owned.push(pick.id);
    AQ.save('kartu', owned);
    return pick;
  };

  /* ---------- audio & tts ---------- */
  AQ.sfx = function (name) {
    if (AQ.setting('sfx') === 0) return;
    try {
      var a = new Audio('audio/' + name + '.wav');
      a.volume = 0.7; a.play().catch(function () {});
    } catch (e) {}
  };
  AQ.speak = function (text) {
    if (AQ.setting('tts') === 0) return;
    try {
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID'; u.rate = 0.95; u.pitch = 1.1;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  };

  /* ---------- misc ui ---------- */
  AQ.toast = function (msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.className = 'toast on';
    clearTimeout(AQ._tt); AQ._tt = setTimeout(function () { t.className = 'toast'; }, 1900);
  };
  AQ.sheet = function (on) {
    document.getElementById('sheet').className = 'sheet' + (on ? ' on' : '');
  };
  AQ.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
})();
