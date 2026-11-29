/* AmalQuest — app views & router */
(function () {
  'use strict';
  var AQ = window.AQ;
  var KOTA = [
    { n: 'Jakarta', lat: -6.2088, lng: 106.8456, tz: 7 },
    { n: 'Bandung', lat: -6.9175, lng: 107.6191, tz: 7 },
    { n: 'Surabaya', lat: -7.2575, lng: 112.7521, tz: 7 },
    { n: 'Yogyakarta', lat: -7.7956, lng: 110.3695, tz: 7 },
    { n: 'Semarang', lat: -6.9932, lng: 110.4203, tz: 7 },
    { n: 'Medan', lat: 3.5952, lng: 98.6722, tz: 7 },
    { n: 'Palembang', lat: -2.9761, lng: 104.7754, tz: 7 },
    { n: 'Makassar', lat: -5.1477, lng: 119.4327, tz: 8 },
    { n: 'Banjarmasin', lat: -3.3186, lng: 114.5944, tz: 8 },
    { n: 'Denpasar', lat: -8.6705, lng: 115.2126, tz: 8 }
  ];
  var HEWAN = ['miu', 'guki', 'buni', 'roa', 'tigi', 'momu', 'jifa', 'popo', 'ruki', 'cika', 'wulu', 'kuku', 'pino', 'nobi', 'dori'];
  var NAMA_HEWAN = { miu: 'Miu', guki: 'Guki', buni: 'Buni', roa: 'Roa', tigi: 'Tigi', momu: 'Momu', jifa: 'Jifa',
    popo: 'Popo', ruki: 'Ruki', cika: 'Cika', wulu: 'Wulu', kuku: 'Kuku', pino: 'Pino', nobi: 'Nobi', dori: 'Dori' };

  AQ.KOTA = KOTA;
  AQ.HEWAN = HEWAN;

  var stack = ['home'];
  AQ.go = function (name, push) {
    if (!name) return;
    if (AQ.stopAudio) AQ.stopAudio();
    if (AQ.child() === null && name !== 'onboard') name = 'onboard';
    var el = document.getElementById('s-' + name);
    if (!el) return;
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('on'); });
    el.classList.add('on');
    document.querySelectorAll('nav button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === name);
    });
    document.getElementById('nav').style.display = (name === 'onboard') ? 'none' : '';
    if (!push) { if (stack[stack.length - 1] !== name) stack.push(name); }
    if (name === 'home') renderHome();
    if (name === 'quest') renderQuest();
    if (name === 'kartu') renderKartu();
    if (name === 'raport') renderRaport();
    if (name === 'ortu') renderOrtu();
    if (name === 'play') renderPlay();
    if (name === 'toko') renderShop();
    if (name === 'onboard') renderOnboard();
    window.scrollTo(0, 0);
  };

  AQ.afterChange = function () {
    if (document.getElementById('s-home').classList.contains('on')) renderHome();
    if (document.getElementById('s-quest').classList.contains('on')) renderQuest();
    if (document.getElementById('s-toko').classList.contains('on')) renderShop();
  };

  window.aqAndroidBack = function () {
    if (document.getElementById('gamewrap').classList.contains('on')) { AQ.Game.quit(); return true; }
    if (document.getElementById('sheet').classList.contains('on')) { AQ.sheet(false); return true; }
    if (stack.length > 1) { stack.pop(); AQ.go(stack[stack.length - 1], true); return true; }
    return false;
  };

  /* ================= ONBOARDING ================= */
  var ob = { step: 1, nama: '', umur: 7, hewan: 'miu', gaya: 'roblox' };

  function renderOnboard() {
    var b = document.getElementById('ob-body');
    if (ob.step === 1) {
      b.innerHTML = '<div class="card"><h3 style="font-size:19px;color:var(--navy)">Siapa nama anaknya?</h3>' +
        '<p class="small-note">Nama dipakai di kandang & sertifikat.</p>' +
        '<label>Nama</label><input id="ob-nama" type="text" placeholder="Contoh: Yusuf" value="' + AQ.esc(ob.nama) + '">' +
        '<label>Umur</label><select id="ob-umur">' +
        [5, 6, 7, 8, 9, 10].map(function (n) { return '<option value="' + n + '"' + (n === ob.umur ? ' selected' : '') + '>' + n + ' tahun</option>'; }).join('') +
        '</select><button class="btn" style="margin-top:16px" onclick="AQ._obNext()">Lanjut</button></div>';
    } else if (ob.step === 2) {
      b.innerHTML = '<div class="card"><h3 style="font-size:19px;color:var(--navy)">Pilih sahabatnya</h3>' +
        '<p class="small-note">15 hewan. Nanti bisa dikoleksi semuanya.</p>' +
        '<div class="chgrid" style="margin-top:12px">' + HEWAN.map(function (h) {
          return '<button class="chip' + (ob.hewan === h ? ' sel' : '') + '" onclick="AQ._obPick(\'' + h + '\')">' +
            '<img src="data/sprites/' + h + '_4.svg" alt=""><b>' + NAMA_HEWAN[h] + '</b></button>';
        }).join('') + '</div><button class="btn" style="margin-top:16px" onclick="AQ._obNext()">Lanjut</button></div>';
    } else {
      var suf = ob.gaya === 'gemas' ? '-g' : '';
      b.innerHTML = '<div class="card"><h3 style="font-size:19px;color:var(--navy)">Pilih gayanya</h3>' +
        '<p class="small-note">Hewan sama, tampilan beda.</p>' +
        '<div class="style-pick" style="margin-top:12px">' +
        '<button class="sp' + (ob.gaya === 'roblox' ? ' sel' : '') + '" onclick="AQ._obGaya(\'roblox\')">' +
        '<img src="data/sprites/' + ob.hewan + '_4.svg"><b>Roblox</b><small>kotak, visor</small></button>' +
        '<button class="sp' + (ob.gaya === 'gemas' ? ' sel' : '') + '" onclick="AQ._obGaya(\'gemas\')">' +
        '<img src="data/sprites/' + ob.hewan + '-g_4.svg"><b>Gemas</b><small>bulat, pita</small></button></div>' +
        '<label>PIN orang tua (4 angka)</label><input id="ob-pin" type="password" inputmode="numeric" maxlength="4" placeholder="1234" value="1234">' +
        '<button class="btn" style="margin-top:16px" onclick="AQ._obFinish()">Mulai petualangan</button></div>';
    }
  }
  AQ._obBack = function () { if (ob.step > 1) { ob.step--; renderOnboard(); } };
  AQ._obNext = function () {
    if (ob.step === 1) {
      var n = document.getElementById('ob-nama').value.trim();
      if (!n) { AQ.toast('Nama dulu ya'); return; }
      ob.nama = n; ob.umur = Number(document.getElementById('ob-umur').value);
    }
    ob.step++; renderOnboard();
    AQ.speak(ob.step === 2 ? 'Pilih sahabatmu' : 'Pilih gaya dan buat PIN orang tua');
  };
  AQ._obPick = function (h) { ob.hewan = h; renderOnboard(); };
  AQ._obGaya = function (g) { ob.gaya = g; renderOnboard(); };
  AQ._obFinish = function () {
    var pin = (document.getElementById('ob-pin').value || '1234').replace(/\D/g, '').slice(0, 4) || '1234';
    var m = AQ.meta();
    var id = 'c' + Date.now().toString(36);
    m.children.push({ id: id, nama: ob.nama, umur: ob.umur, hewan: ob.hewan, gaya: ob.gaya, pin: null, sejak: Date.now() });
    m.active = id;
    m.set = m.set || {};
    if (!m.set.mode) m.set.mode = 'harian';
    if (!m.set.kota) m.set.kota = 'Jakarta';
    AQ.saveMeta(m);
    AQ.save('pet', AQ.blankPet());
    AQ.save('log', {});
    AQ.save('kartu', []);
    stack = ['home'];
    AQ.preloadCards();
    AQ.setPin(pin);
    AQ.sfx('hatch');
    AQ.speak('Assalamualaikum, ' + ob.nama);
    AQ.go('home');
    setTimeout(function () { AQ.toast('Telur menetas! Rawat ' + NAMA_HEWAN[ob.hewan] + ' dengan amal'); }, 400);
  };

  /* ================= PRAYER ================= */
  function prayerTimes() {
    var kota = AQ.setting('kota') || 'Jakarta';
    var k = KOTA.filter(function (x) { return x.n === kota; })[0] || KOTA[0];
    var d = new Date();
    var t = window.AQPrayer.compute({ lat: k.lat, lng: k.lng, date: d, tz: k.tz });
    return t;
  }
  AQ.prayerTimes = prayerTimes;

  function nextKey() {
    var t = prayerTimes();
    var order = ['subuh', 'dzuhur', 'asr', 'maghrib', 'isya'];
    var map = { subuh: t.fajr, dzuhur: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isya: t.isha };
    var now = new Date().getHours() * 60 + new Date().getMinutes();
    for (var i = 0; i < order.length; i++) {
      var p = map[order[i]].split(':'), mins = +p[0] * 60 + +p[1];
      if (mins > now) return order[i];
    }
    return 'subuh';
  }

  /* ================= HOME ================= */
  function renderHome() {
    var c = AQ.child(); if (!c) return AQ.go('onboard');
    var pet = AQ.applyDay(AQ.pet()); AQ.save('pet', pet);
    var t = prayerTimes(), log = AQ.logToday(), today = AQ.today();
    var nx = nextKey();

    document.getElementById('h-nama').textContent = 'Hai, ' + c.nama;
    var d = new Date();
    document.getElementById('h-tgl').textContent = AQ.hariNama[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1) +
      ' · ' + (AQ.setting('kota') || 'Jakarta');
    document.getElementById('h-koin').textContent = pet.koin;
    document.getElementById('h-sprite').src = AQ.spriteSrc(pet.stage);
    document.getElementById('h-pet').textContent = NAMA_HEWAN[c.hewan] + ' · Lv ' + pet.level;
    document.getElementById('h-stage').textContent = AQ.stageName[pet.stage];
    var lo = pet.level <= 1 ? 0 : [0, 100, 300, 700, 1400, 2500][Math.min(pet.level - 2, 5)];
    var hi = AQ.nextLevelAt(pet.xp);
    document.getElementById('h-bar').style.width = Math.min(100, Math.round(((pet.xp - lo) / Math.max(1, hi - lo)) * 100)) + '%';
    document.getElementById('h-xp').textContent = pet.xp + ' / ' + hi + ' XP';
    document.getElementById('h-streak').textContent = '🔥 ' + pet.streak + ' hari';
    document.getElementById('h-cahaya').textContent = '✨ ' + (pet.cahayaDay === today ? pet.cahaya : 0) + ' cahaya';
    var moodEl = document.getElementById('h-mood');
    if (moodEl) {
      var mood = AQ.moodOf();
      var map = { senang: '😊 senang', normal: '🙂 tenang', kangen: '🥺 kangen', sedih: '😢 sedih' };
      moodEl.textContent = map[mood] || '';
    }
    var spr = document.getElementById('h-sprite');
    if (spr) {
      var mm = AQ.moodOf();
      spr.style.filter = (mm === 'sedih') ? 'grayscale(.65) brightness(.96)' : (mm === 'kangen' ? 'saturate(.55)' : 'none');
      spr.style.opacity = (mm === 'sedih') ? '0.9' : '1';
    }
    var hat = document.getElementById('h-hat');
    if (hat) { hat.textContent = pet.hat || ''; hat.style.opacity = pet.hat ? 1 : 0; }
    if (pet.hadiahBaru) {
      pet.hadiahBaru = false; AQ.save('pet', pet);
      setTimeout(function () { AQ.toast('Hadiah harian: +10 koin'); AQ.sfx('coin'); }, 500);
    }

    var missed = AQ.missedPrayer && AQ.missedPrayer();
    var rb = document.getElementById('h-reminder');
    if (rb) {
      if (missed) {
        var nm = { subuh: 'Subuh', dzuhur: 'Zuhur', asr: 'Ashar', maghrib: 'Maghrib', isya: 'Isya' }[missed];
        rb.style.display = 'flex';
        rb.innerHTML = '<span>⏰</span><span style="flex:1">Sudah lewat waktunya ' + nm + ', belum dicatat. Yuk sholat dulu.</span>' +
          '<button class="btn small" onclick="AQ.tapAmal(\'' + missed + '\')">Catat</button>';
      } else rb.style.display = 'none';
    }
    var map = { subuh: t.fajr, dzuhur: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isya: t.isha };
    document.getElementById('h-plist').innerHTML = AQ.PRAYERS.map(function (p) {
      var done = !!log[today].verified[p.k];
      return '<div class="pitem' + (done ? ' done' : '') + (p.k === nx && !done ? ' next' : '') + '">' +
        '<div class="ic">' + p.e + '</div>' +
        '<div class="t"><b>' + p.n + '</b><span>' + map[p.k] + '</span></div>' +
        '<button class="go" onclick="AQ.tapAmal(\'' + p.k + '\')">' + (done ? '✓' : 'Sholat') + '</button></div>';
    }).join('');
  }

  AQ.tapPet = function () {
    var img = document.getElementById('h-sprite');
    if (!img) return;
    img.style.animation = 'none';
    void img.offsetWidth;
    img.style.animation = 'pop .45s ease';
    AQ.sfx('pop');
    var mood = AQ.moodOf();
    var suaraHewan = { miu: 'Meong!', guki: 'Guk guk!', buni: 'Ngik ngik!', roa: 'Aaum!', tigi: 'Aum!',
      momu: 'Terompet!', jifa: 'Hmmm!', popo: 'Huff!', ruki: 'Yip yip!', cika: 'Hmm!', wulu: 'Mbeee!',
      kuku: 'Tap tap!', pino: 'Wek wek!', nobi: 'Bzzz!', dori: 'Grrr!' };
    AQ.speak(suaraHewan[AQ.child().hewan] || 'Halo!');
    AQ.speak(mood === 'sedih' ? 'Aku kangen kamu' : (mood === 'kangen' ? 'Kamu kemana saja?' : 'Assalamualaikum!'));
  };
  AQ.doCare = function (k) {
    if (AQ.care(k)) { renderHome(); AQ.toast('Terima kasih sudah merawat!'); }
  };

  AQ.tapAmal = function (k) {
    AQ.markAmal(k, function (ok, info) {
      if (!ok) { if (info === 'pin') AQ.toast('Dibatalkan orang tua'); return; }
      if (info.stageUp) {
        AQ.sfx('levelup');
        AQ.toast('Tahap baru: ' + AQ.stageName[AQ.stageOf(AQ.pet().xp)] + '!');
        AQ.speak('Alhamdulillah, ' + NAMA_HEWAN[AQ.child().hewan] + ' tumbuh besar');
      } else if (info.card) {
        AQ.sfx('levelup');
        AQ.toast('+' + info.xp + ' XP · kartu baru!');
      } else {
        AQ.toast('+' + info.xp + ' XP');
      }
    });
  };

  /* ================= QUEST ================= */
  function renderQuest() {
    var log = AQ.logToday(), today = AQ.today(), pet = AQ.pet();
    document.getElementById('q-sub').textContent = AQ.hariNama[new Date().getDay()] + ' · ' + AQ.totalDone(today) + ' amal';
    document.getElementById('q-cahaya').textContent = pet.cahayaDay === today ? pet.cahaya : 0;
    var map = prayerTimes();
    var tmap = { subuh: map.fajr, dzuhur: map.dhuhr, asr: map.asr, maghrib: map.maghrib, isya: map.isha };
    var html = '<h3 style="font-size:15px;color:var(--navy);margin-bottom:8px">Sholat</h3>' + AQ.PRAYERS.map(function (p) {
      var done = !!log[today].verified[p.k];
      return '<div class="li" onclick="AQ.tapAmal(\'' + p.k + '\')"><span class="e">' + p.e + '</span>' +
        '<span>' + p.n + ' <small style="color:var(--mist)">' + tmap[p.k] + '</small></span>' +
        '<span class="r">' + (done ? '✓' : '+') + '</span></div>';
    }).join('');
    html += '<h3 style="font-size:15px;color:var(--navy);margin:16px 0 8px">Amal lainnya</h3>' + AQ.TASKS.map(function (p) {
      var done = !!log[today].verified[p.k];
      return '<div class="li" onclick="AQ.tapAmal(\'' + p.k + '\')"><span class="e">' + p.e + '</span>' +
        '<span>' + p.n + '</span><span class="r">' + (done ? '✓' : '+') + '</span></div>';
    }).join('');
    document.getElementById('q-list').innerHTML = html;
  }

  /* ================= KARTU ================= */
  function renderKartu() {
    AQ.loadCards(function (cards) {
      var owned = AQ.data('kartu') || [];
      document.getElementById('k-sub').textContent = owned.length + ' / ' + cards.length + ' kartu';
      var grid = document.getElementById('k-grid');
      grid.innerHTML = cards.map(function (c) {
        var has = owned.indexOf(c.id) >= 0;
        if (!has) return '<div class="kc locked"><div class="q">?</div><b>' + (c.tipe === 'doa' ? 'Doa' : c.tipe === 'adab' ? 'Adab' : 'Hadis') + '</b><span>terkunci</span></div>';
        return '<button class="kc" style="background:' + c.warna + '" onclick="AQ.openCard(\'' + c.id + '\')">' +
          '<b>' + AQ.esc(c.judul).slice(0, 42) + '</b><span>' + c.tipe + '</span></button>';
      }).join('');
    });
  }

  AQ.openCard = function (id) {
    var c = (AQ.cards || []).filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    document.getElementById('sheet-panel').innerHTML =
      '<h3>' + AQ.esc(c.judul) + '</h3><p>' + AQ.esc(c.tipe.toUpperCase()) + '</p>' +
      (c.arab ? '<div class="ar" style="margin:12px 0">' + c.arab + '</div>' : '') +
      (c.latin ? '<p style="font-style:italic">' + AQ.esc(c.latin) + '</p>' : '') +
      '<p style="margin-top:10px;font-size:15px;color:var(--ink)">' + AQ.esc(c.arti) + '</p>' +
      (c.sumber ? '<p class="small-note">Sumber: ' + AQ.esc(c.sumber) + '</p>' : '') +
      '<button class="btn ghost" style="margin-top:14px" onclick="AQ.sheet(false)">Tutup</button>';
    AQ.sheet(true);
  };

  /* ================= RAPORT ================= */
  function renderRaport() {
    var log = AQ.data('log'), pet = AQ.pet(), t = AQ.today();
    var days = [];
    for (var i = 6; i >= 0; i--) days.push(AQ.addDays(t, -i));
    var total = 0, perfect = 0;
    document.getElementById('r-week').innerHTML = days.map(function (d) {
      var e = log[d] || {}, v = e.verified || {};
      var n = AQ.PRAYERS.filter(function (p) { return v[p.k]; }).length;
      total += n; if (n === 5) perfect++;
      var dt = new Date(d.split('-')[0], d.split('-')[1] - 1, d.split('-')[2]);
      return '<div class="wd"><div class="d">' + AQ.hariNama[dt.getDay()].slice(0, 3) + '</div><div class="dots">' +
        AQ.PRAYERS.map(function (p) { return '<i class="' + (v[p.k] ? 'f' : '') + '"></i>'; }).join('') +
        '</div></div>';
    }).join('');
    document.getElementById('r-stat').innerHTML =
      '<div><b>' + total + '</b><span>sholat 7 hari</span></div>' +
      '<div><b>' + perfect + '</b><span>hari lengkap</span></div>' +
      '<div><b>' + pet.streak + '</b><span>streak</span></div>';
  }

  AQ.shareRaport = function () {
    var c = AQ.child(), pet = AQ.pet();
    var txt = 'Raport AmalQuest — ' + c.nama + '\n' +
      'Hewan: ' + NAMA_HEWAN[c.hewan] + ' (' + AQ.stageName[pet.stage] + ', Lv ' + pet.level + ')\n' +
      'Streak: ' + pet.streak + ' hari\n' + 'Total XP: ' + pet.xp + '\n' +
      'Kartu: ' + (AQ.data('kartu') || []).length;
    if (navigator.share) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { AQ.toast('Raport disalin'); });
    else AQ.toast('Tidak didukung di perangkat ini');
  };

  AQ.rekap30 = function () {
    var c = AQ.child(), pet = AQ.pet(), log = AQ.data('log');
    var days = [], total = 0, perfect = 0;
    for (var i = 29; i >= 0; i--) {
      var d = AQ.addDays(AQ.today(), -i), e = log[d] || {}, v = e.verified || {};
      var n = AQ.PRAYERS.filter(function (p) { return v[p.k]; }).length;
      days.push(n); total += n; if (n === 5) perfect++;
    }
    var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 780;
    var x = cv.getContext('2d');
    x.fillStyle = '#FDF8EE'; x.fillRect(0, 0, 1200, 780);
    x.fillStyle = '#243B6B'; x.font = 'bold 46px Baloo, sans-serif'; x.textAlign = 'center';
    x.fillText('Rekap 30 hari — ' + c.nama, 600, 90);
    x.font = '26px Nunito, sans-serif'; x.fillStyle = '#4E5A70';
    x.fillText('Hewan ' + NAMA_HEWAN[c.hewan] + ' · ' + AQ.stageName[pet.stage] + ' · Lv ' + pet.level + ' · streak ' + pet.streak + ' hari', 600, 135);
    var bw = 32, gap = 6, x0 = 600 - (days.length * (bw + gap) - gap) / 2, y0 = 420;
    days.forEach(function (n, i) {
      var h = 40 + n * 40;
      x.fillStyle = n === 5 ? '#1C8A68' : (n > 0 ? '#7FC8A9' : '#EDE6D6');
      x.fillRect(x0 + i * (bw + gap), y0 - h, bw, h);
    });
    x.fillStyle = '#8B95A8'; x.font = '20px Nunito, sans-serif';
    x.fillText('0', x0 - 18, y0 + 6); x.fillText('5 sholat', x0 - 40, y0 - 210);
    x.fillStyle = '#243B6B'; x.font = 'bold 30px Baloo, sans-serif';
    x.fillText(total + ' sholat terverifikasi · ' + perfect + ' hari lengkap · ' + (AQ.data('kartu') || []).length + ' kartu', 600, 540);
    x.fillStyle = '#8B95A8'; x.font = '20px Nunito, sans-serif';
    x.fillText(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), 600, 600);
    var a = document.createElement('a');
    a.download = 'rekap-30-hari-' + c.nama.toLowerCase() + '.png';
    a.href = cv.toDataURL('image/png'); a.click();
    AQ.toast('Rekap diunduh');
  };

  AQ.sertifikat = function () {
    var c = AQ.child(), pet = AQ.pet();
    var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 850;
    var x = cv.getContext('2d');
    x.fillStyle = '#FDF8EE'; x.fillRect(0, 0, 1200, 850);
    x.strokeStyle = '#D9A441'; x.lineWidth = 10; x.strokeRect(24, 24, 1152, 802);
    x.fillStyle = '#243B6B'; x.font = 'bold 54px Baloo, sans-serif'; x.textAlign = 'center';
    x.fillText('Piagam Amal', 600, 130);
    x.fillStyle = '#1C8A68'; x.font = 'bold 40px Baloo, sans-serif';
    x.fillText(c.nama, 600, 220);
    x.fillStyle = '#4E5A70'; x.font = '26px Nunito, sans-serif';
    x.fillText('telah merawat ' + NAMA_HEWAN[c.hewan] + ' sampai tahap ' + AQ.stageName[pet.stage], 600, 275);
    var img = new Image();
    img.onload = function () {
      x.drawImage(img, 500, 300, 200, 200);
      x.fillStyle = '#4E5A70'; x.font = '24px Nunito, sans-serif';
      x.fillText('Streak ' + pet.streak + ' hari · ' + pet.xp + ' XP · ' + (AQ.data('kartu') || []).length + ' kartu', 600, 560);
      x.fillText(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), 600, 610);
      x.fillStyle = '#8B95A8'; x.font = '20px Nunito, sans-serif';
      x.fillText('AmalQuest', 600, 700);
      var a = document.createElement('a');
      a.download = 'piagam-' + c.nama.toLowerCase() + '.png';
      a.href = cv.toDataURL('image/png'); a.click();
      AQ.toast('Piagam diunduh');
    };
    img.onerror = function () { AQ.toast('Gagal memuat gambar'); };
    img.src = AQ.spriteSrc(pet.stage);
  };

  /* ================= PLAY ================= */
  function renderPlay() {
    var pet = AQ.pet(), today = AQ.today();
    var cahaya = pet.cahayaDay === today ? pet.cahaya : 0;
    document.getElementById('p-cahaya').textContent = cahaya;
    document.getElementById('p-sub').textContent = 'Cahaya: ' + cahaya + ' · 1 main = 1 cahaya';
    var games = [
      { id: 'flappy', n: 'Terbang ke Masjid', e: '🕊️', d: 'Hindari awan, ambil lentera' },
      { id: 'bersih', n: 'Bersih-bersih Kandang', e: '🧹', d: '20 detik, kumpulkan sampah' },
      { id: 'penalti', n: 'Tendangan Syukur', e: '⚽', d: '5 tendangan penalti' },
      { id: 'runner', n: 'Lari Subuh', e: '🏃', d: 'Lompat rintangan, kumpulkan nur' }
    ];
    if (AQ.setting('noGame') === 1) games = [];
    document.getElementById('p-list').innerHTML = games.length ? games.map(function (g) {
      return '<div class="li" onclick="AQ.Game.start(\'' + g.id + '\')"><span class="e">' + g.e + '</span>' +
        '<span>' + g.n + '<br><small style="color:var(--mist);font-weight:700">' + g.d + '</small></span>' +
        '<span class="r">✨1</span></div>';
    }).join('') : '<div class="li"><span class="e">🚫</span><span>Game dimatikan orang tua.<br><small style="color:var(--mist);font-weight:700">Fokus amal dulu ya.</small></span></div>';
  }

  /* ================= TOKO ================= */
  var ITEMS = [
    { id: 'topi', e: '🎩', n: 'Topi pesulap', harga: 60 },
    { id: 'pita', e: '🎀', n: 'Pita gemas', harga: 50 },
    { id: 'topi2', e: '🧢', n: 'Topi main', harga: 40 },
    { id: 'mahkota', e: '👑', n: 'Mahkota', harga: 150 },
    { id: 'kacamata', e: '🕶️', n: 'Kacamata', harga: 90 }
  ];
  function renderShop() {
    var pet = AQ.pet();
    var el = document.getElementById('t-list');
    if (!el) return;
    el.innerHTML = ITEMS.map(function (it) {
      var owned = pet.hat === it.e;
      return '<div class="li"><span class="e">' + it.e + '</span><span>' + it.n + '</span>' +
        '<button class="btn small ' + (owned ? 'ghost' : 'gold') + '" onclick="AQ.buy(\'' + it.id + '\')">' +
        (owned ? 'dipakai' : it.harga + ' koin') + '</button></div>';
    }).join('') +
      '<div class="li"><span class="e">🎴</span><span>Paket 3 kartu acak</span>' +
      '<button class="btn small gold" onclick="AQ.buyPack()">300 koin</button></div>';
    document.getElementById('t-koin').textContent = pet.koin;
  }
  AQ.buy = function (id) {
    var it = ITEMS.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    var pet = AQ.pet();
    if (pet.koin < it.harga) { AQ.toast('Koin belum cukup — kumpulkan dari amal'); return; }
    pet.koin -= it.harga; pet.hat = it.e;
    AQ.save('pet', pet); AQ.sfx('coin'); AQ.toast(it.n + ' dipakai!');
    renderShop(); renderHome();
  };
  AQ.buyPack = function () {
    var pet = AQ.pet();
    if (pet.koin < 300) { AQ.toast('Koin belum cukup (300)'); return; }
    AQ.loadCards(function (cards) {
      var owned = AQ.data('kartu') || [], pool = cards.filter(function (c) { return owned.indexOf(c.id) < 0; });
      if (!pool.length) { AQ.toast('Semua kartu sudah dikumpulkan!'); return; }
      var got = [];
      for (var i = 0; i < 3 && pool.length; i++) {
        var idx = Math.floor(Math.random() * pool.length);
        got.push(pool[idx]); owned.push(pool[idx].id); pool.splice(idx, 1);
      }
      pet.koin -= 300; AQ.save('pet', pet); AQ.save('kartu', owned);
      AQ.sfx('levelup'); AQ.toast('Dapat ' + got.length + ' kartu baru!');
      renderShop(); renderHome();
    });
  };
  AQ.renderShop = renderShop;

  /* ================= ORTU ================= */
  var ortuOpen = false;
  function renderOrtu() {
    var b = document.getElementById('o-body');
    if (!ortuOpen) {
      b.innerHTML = '<div class="card"><h3 style="font-size:18px;color:var(--navy)">Masuk sebagai orang tua</h3>' +
        '<p class="small-note">PIN dipakai untuk memverifikasi amal anak.</p>' +
        '<button class="btn" style="margin-top:14px" onclick="AQ.askPin(\'Mode orang tua\',\'Masukkan PIN\',function(ok){if(ok){AQ._ortuOpen(true)}})">Masukkan PIN</button></div>';
      return;
    }
    var m = AQ.meta(), c = AQ.child(), pet = AQ.pet();
    var mode = AQ.setting('mode') || 'harian', kota = AQ.setting('kota') || 'Jakarta';
    b.innerHTML = '<div class="card">' +
      '<h3 style="font-size:16px;color:var(--navy)">Verifikasi amal</h3>' +
      '<p class="small-note">Harian: PIN sekali sehari. Ketat: PIN tiap amal. Longgar: tanpa PIN.</p>' +
      '<select id="o-mode" onchange="AQ._setMode(this.value)">' +
      [['harian', 'Harian (disarankan)'], ['ketat', 'Ketat — tiap amal'], ['longgar', 'Longgar — tanpa PIN']]
        .map(function (x) { return '<option value="' + x[0] + '"' + (mode === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Kota (waktu sholat)</h3>' +
      '<select id="o-kota" onchange="AQ._setKota(this.value)">' +
      KOTA.map(function (k) { return '<option value="' + k.n + '"' + (kota === k.n ? ' selected' : '') + '>' + k.n + '</option>'; }).join('') +
      '</select><p class="small-note">Dihitung offline di HP, tanpa internet.</p></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Pengingat sholat</h3>' +
      '<p class="small-note">Notifikasi muncul di jam sholat, dihitung offline dari kota di atas.</p>' +
      '<button class="btn ' + (AQ.notifAllowed() ? 'gold' : '') + '" style="margin-top:10px" onclick="AQ.requestNotif();setTimeout(function(){AQ.scheduleNotif()},800);renderOrtu()">' +
      (AQ.notifAllowed() ? 'Pengingat aktif — perbarui jadwal' : 'Aktifkan pengingat sholat') + '</button></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Batas waktu layar</h3>' +
      '<p class="small-note">Setelah habis, app minta PIN orang tua untuk menambah waktu.</p>' +
      '<select onchange="AQ._setLimit(this.value)">' +
      [[0, 'Tanpa batas'], [15, '15 menit/hari'], [30, '30 menit/hari'], [45, '45 menit/hari'], [60, '60 menit/hari']]
        .map(function (x) { return '<option value="' + x[0] + '"' + (AQ.limitMinutes() === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') +
      '</select>' +
      '<p class="small-note">Terpakai hari ini: ' + Math.round(AQ.usageToday() / 60) + ' menit</p></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Game</h3>' +
      '<button class="btn ' + (AQ.setting('noGame') === 1 ? 'gold' : 'ghost') + '" style="margin-top:10px" onclick="AQ._toggleNoGame()">' +
      (AQ.setting('noGame') === 1 ? 'Game dimatikan — ketuk untuk nyalakan' : 'Matikan game (fokus amal)') + '</button></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Tukar kartu</h3>' +
      '<p class="small-note">Tukar kartu dengan teman lewat kode. Anak dapat 1 kode, temannya menempel di app masing-masing.</p>' +
      '<button class="btn ghost" style="margin-top:10px" onclick="AQ.showTrade()">Buat / tempel kode tukar</button></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Mode safar / sakit</h3>' +
      '<p class="small-note">Streak tidak dihitung mundur saat sakit, safar, atau haid.</p>' +
      '<button class="btn ' + (AQ.setting('safar') === 1 ? 'gold' : 'ghost') + '" style="margin-top:10px" onclick="AQ._toggleSafar()">' +
      (AQ.setting('safar') === 1 ? 'Safar aktif — ketuk untuk matikan' : 'Aktifkan mode safar') + '</button></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Suara</h3>' +
      '<p class="small-note">Matikan kalau app dipakai saat tenang atau sebelum tidur.</p>' +
      '<button class="btn ' + (AQ.setting('sfx') === 0 ? 'ghost' : 'gold') + '" style="margin-top:10px" onclick="AQ._toggleSfx()">' +
      (AQ.setting('sfx') === 0 ? 'Efek suara: mati' : 'Efek suara: nyala') + '</button>' +
      '<button class="btn ' + (AQ.setting('tts') === 0 ? 'ghost' : 'gold') + '" style="margin-top:8px" onclick="AQ._toggleTts()">' +
      (AQ.setting('tts') === 0 ? 'Suara narasi: mati' : 'Suara narasi: nyala') + '</button></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Anak</h3>' +
      m.children.map(function (ch) {
        return '<div class="li" style="margin-top:8px"><span class="e">' + (ch.id === m.active ? '✅' : '👤') + '</span>' +
          '<span>' + AQ.esc(ch.nama) + '<br><small style="color:var(--mist)">' + NAMA_HEWAN[ch.hewan] + ' · ' + ch.gaya + '</small></span>' +
          (ch.id === m.active ? '' : '<button class="btn small ghost" onclick="AQ._switchChild(\'' + ch.id + '\')">Pilih</button>') + '</div>';
      }).join('') +
      '<button class="btn ghost" style="margin-top:12px" onclick="AQ._addChild()">+ Tambah anak</button></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Data & backup</h3>' +
      '<button class="btn ghost" style="margin-top:10px" onclick="AQ.backup()">Salin kode backup</button>' +
      '<button class="btn ghost" style="margin-top:8px" onclick="AQ.restorePrompt()">Pulihkan dari kode</button>' +
      '<p class="small-note">Data hanya di HP ini. Tidak ada akun, tidak ada iklan.</p></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">PIN orang tua</h3>' +
      '<p class="small-note">PIN dipakai memverifikasi amal. Ganti lewat tombol di bawah.</p>' +
      '<button class="btn ghost" style="margin-top:10px" onclick="AQ.changePinPrompt()">Ganti PIN</button></div>' +
      '<div class="card"><h3 style="font-size:16px;color:var(--navy)">Hapus data anak ini</h3>' +
      '<p class="small-note">Data anak, hewan, dan kartu akan hilang permanen.</p>' +
      '<button class="btn ghost" style="margin-top:10px;border-color:#F3CFC5;color:#A8392A" onclick="AQ.confirmReset()">Reset ' + AQ.esc(c.nama) + '</button></div>';
  }
  AQ._ortuOpen = function (v) { ortuOpen = v; renderOrtu(); };
  AQ._setMode = function (v) { AQ.setting('mode', v); AQ.toast('Mode verifikasi: ' + v); };
  AQ._setLimit = function (v) { AQ.setting('limit', Number(v)); AQ._lockShown = false; AQ.toast(v === '0' ? 'Tanpa batas waktu' : 'Batas ' + v + ' menit/hari'); renderOrtu(); };
  AQ._toggleSfx = function () { AQ.setting('sfx', AQ.setting('sfx') === 0 ? 1 : 0); renderOrtu(); };
  AQ._toggleTts = function () { AQ.setting('tts', AQ.setting('tts') === 0 ? 1 : 0); renderOrtu(); };
  AQ._toggleNoGame = function () { AQ.setting('noGame', AQ.setting('noGame') === 1 ? 0 : 1); renderOrtu(); };
  AQ.showTrade = function () {
    var t = AQ.tradeCode();
    document.getElementById('sheet-panel').innerHTML =
      '<h3>Tukar kartu</h3>' +
      (t ? '<p class="small-note">Kode kartumu (' + AQ.esc(t.kartu) + '):</p>' +
        '<div style="font-family:Baloo;font-size:30px;letter-spacing:6px;text-align:center;margin:10px 0">' + t.kode + '</div>' : '') +
      '<label>Tempel kode dari teman</label>' +
      '<input id="tradecode" type="text" placeholder="ABCD1234" style="text-transform:uppercase">' +
      '<button class="btn" style="margin-top:12px" onclick="AQ.redeemTrade(document.getElementById(\'tradecode\').value.trim().toUpperCase());AQ.sheet(false)">Tukar</button>' +
      '<button class="btn ghost" style="margin-top:8px" onclick="AQ.sheet(false)">Tutup</button>';
    AQ.sheet(true);
  };
  AQ._toggleSafar = function () {
    AQ.setting('safar', AQ.setting('safar') === 1 ? 0 : 1);
    AQ.toast(AQ.setting('safar') === 1 ? 'Mode safar aktif' : 'Mode safar mati');
    renderOrtu();
  };
  AQ._setKota = function (v) { AQ.setting('kota', v); AQ.toast('Kota: ' + v); renderHome(); AQ.scheduleNotif && AQ.scheduleNotif(); };
  AQ._switchChild = function (id) {
    AQ.askPin('Ganti anak', 'Masukkan PIN orang tua', function (ok) {
      if (!ok) return;
      var m = AQ.meta(); m.active = id; AQ.saveMeta(m);
      ortuOpen = false; renderHome(); AQ.go('home');
      AQ.toast('Sekarang: ' + (AQ.child() || {}).nama);
    });
  };
  AQ._addChild = function () { ortuOpen = false; ob = { step: 1, nama: '', umur: 7, hewan: 'miu', gaya: 'roblox' }; AQ.go('onboard'); };

  AQ.backup = function () {
    var m = AQ.meta(), out = { meta: m, data: {} };
    m.children.forEach(function (c) {
      out.data[c.id] = {
        pet: JSON.parse(localStorage.getItem('aq_' + c.id + '_pet') || 'null'),
        log: JSON.parse(localStorage.getItem('aq_' + c.id + '_log') || 'null'),
        kartu: JSON.parse(localStorage.getItem('aq_' + c.id + '_kartu') || 'null')
      };
    });
    var code = 'AQ1.' + btoa(unescape(encodeURIComponent(JSON.stringify(out))));
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(function () { AQ.toast('Kode backup disalin'); });
    document.getElementById('sheet-panel').innerHTML = '<h3>Kode backup</h3><p class="small-note">Simpan di catatan/WA. Tempel untuk memulihkan.</p>' +
      '<textarea style="width:100%;height:120px;margin-top:10px;border-radius:12px;border:2px solid var(--line);padding:10px;font-size:12px">' + code + '</textarea>' +
      '<button class="btn ghost" style="margin-top:10px" onclick="AQ.sheet(false)">Tutup</button>';
    AQ.sheet(true);
  };

  AQ.restorePrompt = function () {
    document.getElementById('sheet-panel').innerHTML = '<h3>Pulihkan data</h3><p class="small-note">Tempel kode AQ1.…</p>' +
      '<textarea id="rs" style="width:100%;height:120px;margin-top:10px;border-radius:12px;border:2px solid var(--line);padding:10px;font-size:12px"></textarea>' +
      '<button class="btn" style="margin-top:10px" onclick="AQ._doRestore()">Pulihkan</button>';
    AQ.sheet(true);
  };
  AQ._doRestore = function () {
    try {
      var raw = document.getElementById('rs').value.trim().replace(/^AQ1\./, '');
      var j = JSON.parse(decodeURIComponent(escape(atob(raw))));
      if (!j.meta || !j.data) throw new Error('format');
      AQ.saveMeta(j.meta);
      Object.keys(j.data).forEach(function (id) {
        var d = j.data[id];
        if (d.pet) localStorage.setItem('aq_' + id + '_pet', JSON.stringify(d.pet));
        if (d.log) localStorage.setItem('aq_' + id + '_log', JSON.stringify(d.log));
        if (d.kartu) localStorage.setItem('aq_' + id + '_kartu', JSON.stringify(d.kartu));
      });
      AQ.sheet(false); AQ.toast('Data dipulihkan'); AQ.go('home');
    } catch (e) { AQ.toast('Kode tidak valid'); }
  };

  AQ.changePinPrompt = function () {
    document.getElementById('sheet-panel').innerHTML =
      '<h3>Ganti PIN</h3><p class="small-note">Masukkan PIN baru 4 angka.</p>' +
      '<input id="newpin" type="password" inputmode="numeric" maxlength="4" style="margin-top:10px" placeholder="1234">' +
      '<button class="btn" style="margin-top:12px" onclick="AQ._savePin()">Simpan</button>';
    AQ.sheet(true);
  };
  AQ._savePin = function () {
    var v = (document.getElementById('newpin').value || '').replace(/\D/g, '');
    if (v.length !== 4) { AQ.toast('PIN harus 4 angka'); return; }
    AQ.setPin(v, function () { AQ.sheet(false); AQ.toast('PIN diperbarui'); });
  };
  AQ.confirmReset = function () {
    var c = AQ.child();
    document.getElementById('sheet-panel').innerHTML =
      '<h3>Hapus data ' + AQ.esc(c.nama) + '?</h3><p class="small-note">Tidak bisa dibatalkan. Backup dulu kalau ragu.</p>' +
      '<button class="btn" style="margin-top:12px;background:#B8503C" onclick="AQ.resetChild()">Ya, hapus permanen</button>' +
      '<button class="btn ghost" style="margin-top:8px" onclick="AQ.sheet(false)">Batal</button>';
    AQ.sheet(true);
  };
  AQ.resetChild = function () {
    var c = AQ.child(); if (!c) return;
    ['pet', 'log', 'kartu'].forEach(function (p) { localStorage.removeItem('aq_' + c.id + '_' + p); });
    var m = AQ.meta();
    m.children = m.children.filter(function (x) { return x.id !== c.id; });
    m.active = m.children[0] ? m.children[0].id : null;
    AQ.saveMeta(m);
    ortuOpen = false;
    AQ.go(m.active ? 'home' : 'onboard');
    AQ.toast('Data anak dihapus');
  };

  /* ================= BOOT ================= */
  AQ.init = function () {
    if (!AQ.setting('mode')) AQ.setting('mode', 'harian');
    if (!AQ.setting('kota')) AQ.setting('kota', 'Jakarta');
    if (AQ.child()) {
      AQ.preloadCards();
      AQ.startUsageTimer && AQ.startUsageTimer();
      setTimeout(function () { AQ.scheduleNotif && AQ.scheduleNotif(); }, 1500);
      stack = ['home'];
      var h = (location.hash || '').replace('#', '');
      AQ.go(['home', 'quest', 'kartu', 'raport', 'play', 'toko', 'ortu', 'rawat'].indexOf(h) >= 0 ? h : 'home');
    } else AQ.go('onboard');
  };

  document.addEventListener('DOMContentLoaded', AQ.init);
  if (document.readyState !== 'loading') AQ.init();
})();
