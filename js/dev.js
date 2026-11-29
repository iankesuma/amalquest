/* Dev & QA helper — TIDAK dibundel ke APK (diabaikan sync_www.js).
   Aktif hanya lewat URL: ?demo=1 (data contoh), ?test=1 (tes otomatis), ?debug=1 (diagnosa layout) */
(function () {
  'use strict';
  var AQ = window.AQ;
  if (!AQ) return;

  function seedDemo() {
    if (AQ.child()) return;
    var m = AQ.meta();
    m.children.push({ id: 'demo', nama: 'Yusuf', umur: 8, hewan: 'miu', gaya: 'roblox', pin: '1234', sejak: Date.now() });
    m.active = 'demo'; m.set = m.set || { mode: 'harian', kota: 'Jakarta' };
    AQ.saveMeta(m);
    AQ.save('pet', { xp: 340, level: 3, stage: 3, koin: 120, streak: 4, best: 6, lastDay: AQ.today(),
      cahaya: 3, cahayaDay: AQ.today(), items: [], mood: 3, hat: '', hadiahDay: '' });
    var log = {}, t = AQ.today();
    [AQ.addDays(t, -3), AQ.addDays(t, -2), AQ.addDays(t, -1)].forEach(function (d) {
      log[d] = { verified: { subuh: 1, dzuhur: 1, asr: 1, maghrib: 1, isya: 1, ayat: 1 }, pinOk: true };
    });
    log[t] = { verified: { subuh: 1, dzuhur: 1 }, pinOk: true };
    AQ.save('log', log);
    AQ.loadCards(function (cs) { AQ.save('kartu', cs.slice(0, 7).map(function (x) { return x.id; })); });
  }

  if (/[?&]demo=1/.test(location.search)) {
    seedDemo();
    if (AQ.child()) {
      var h = (location.hash || '').replace('#', '');
      var routes = ['home', 'quest', 'kartu', 'raport', 'play', 'toko', 'ortu', 'rawat'];
      AQ.go(routes.indexOf(h) >= 0 ? h : 'home', true);
    }
  }

  if (/[?&]test=1/.test(location.search)) {
    window.__errs = [];
    window.addEventListener('error', function (e) {
      window.__errs.push(String(e.message) + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno);
    });
    setTimeout(function () {
      var out = [], ok = function (n, c) { out.push((c ? 'PASS' : 'FAIL') + ':' + n); };
      try {
        ok('child ada', !!AQ.child());
        AQ.setting('mode', 'longgar');
        var xp0 = AQ.pet().xp;
        AQ.markAmal('asr', function (good) {
          ok('amal tercatat', !!good);
          ok('xp naik', AQ.pet().xp > xp0);
          ok('log hari ini', !!AQ.logToday()[AQ.today()].verified.asr);
          ok('stage map', AQ.stageOf(0) === 1 && AQ.stageOf(60) === 2 && AQ.stageOf(300) === 3 && AQ.stageOf(900) === 4);
          ok('level map', AQ.levelOf(0) === 1 && AQ.levelOf(100) === 2);
          var t = AQ.prayerTimes();
          ok('waktu sholat lengkap', /^\d{2}:\d{2}$/.test(t.fajr) && /^\d{2}:\d{2}$/.test(t.isha));
          ok('isha setelah maghrib', t.isha.replace(':', '') > t.maghrib.replace(':', ''));
          AQ.backup();
          var ta = document.querySelector('#sheet-panel textarea');
          ok('kode backup', !!ta && ta.value.indexOf('AQ1.') === 0);
          AQ.sheet(false);
          ok('sprite path', AQ.spriteSrc(4).indexOf('data/sprites/') === 0);

          var pet = AQ.pet(); pet.koin = 200; AQ.save('pet', pet);
          var xpCare = AQ.pet().xp;
          ok('rawat hewan', AQ.care('makan') === true);
          ok('rawat tidak menambah XP', AQ.pet().xp === xpCare);
          ok('mood tersimpan', typeof AQ.pet().mood === 'number');

          var tc = AQ.tradeCode();
          ok('kode tukar 6 karakter', !!tc && String(tc.kode).length === 6);

          AQ.setting('limit', 1); AQ.setting('usage', {});
          AQ.addUsage(90);
          ok('batas waktu terpicu', AQ.timeLocked() === true);
          AQ.setting('limit', 0);
          ok('tanpa batas', AQ.timeLocked() === false);

          ok('notif fallback aman', (function () { try { AQ.scheduleNotif(); return true; } catch (e) { return false; } })());
          ok('PIN hash tersimpan', !!(AQ.child().pinHash || AQ.child().pin));
          ok('fungsi laporan ada', typeof AQ.rekap30 === 'function');
          ok('kartu termuat', (AQ.cards || []).length > 0);

          // --- notifikasi: mock jembatan native, cek jadwal yang dihasilkan ---
          var captured = null;
          window.AQNotify = { allowed: function () { return true; }, request: function () {}, schedule: function (j) { captured = j; }, clear: function () {} };
          AQ.scheduleNotif();
          (function () {
            var arr = captured ? JSON.parse(captured) : [];
            ok('notif bertingkat >= 60', arr.length >= 60);
            ok('notif semua masa depan', arr.every(function (x) { return x.at > Date.now(); }));
            ok('notif urut naik', arr.every(function (x, i) { return i === 0 || x.at >= arr[i - 1].at; }));
            ok('notif teks sholat', arr.length > 0 && /Subuh|Zuhur|Ashar|Maghrib|Isya/.test(arr[0].title));
            ok('ada pengingat tingkat 2', arr.some(function (x) { return /^Sudah /.test(x.title); }));
          })();
          delete window.AQNotify;

          // --- ayat harian & kiblat ---
          ok('audio URL benar', AQ.audioUrl(6222) === 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/6222.mp3');
          ok('qiblat Jakarta ~295°', Math.abs(AQ.qiblaBearing(-6.2088, 106.8456) - 295.15) < 2);
          ok('qiblat Makassar ~292°', Math.abs(AQ.qiblaBearing(-5.1477, 119.4327) - 292.5) < 2.5);
          AQ.ayatHariIni(function (a) {
            ok('ayat hari ini ada', !!a && a.ar.length > 5 && a.arti.length > 5);
            var games = ['flappy', 'bersih', 'penalti', 'runner'], gi = 0;
          (function testGame() {
            if (gi >= games.length) {
              document.title = 'TESTS ' + out.join(' | ') + ' ERRS:' + (window.__errs.join(' ; ') || 'none');
              return;
            }
            var gid = games[gi++];
            var p2 = AQ.pet(); p2.cahaya = 5; p2.cahayaDay = AQ.today(); AQ.save('pet', p2);
            AQ.Game.start(gid);
            setTimeout(function () {
              try {
                for (var k = 0; k < 4; k++) AQ.Game._frame(0.016);
                var cv = document.getElementById('gcanvas');
                var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
                var n = 0; for (var i = 3; i < d.length; i += 4000) if (d[i] > 0) n++;
                ok('game ' + gid + ' menggambar', n > 10);
                AQ.Game.quit();
                ok('tutup ' + gid, !document.getElementById('gamewrap').classList.contains('on'));
              } catch (e) { out.push('FAIL:game ' + gid + ' ' + e.message); }
              setTimeout(testGame, 120);
            }, 800);
          })();
          });
        });
      } catch (e) { document.title = 'TESTS ERROR ' + e.message + ' | ' + out.join(' | '); }
    }, 900);
  }

  if (/[?&]debug=1/.test(location.search)) {
    setTimeout(function () {
      var w = [];
      document.querySelectorAll('body *').forEach(function (e) {
        if (e.getBoundingClientRect().right > document.documentElement.clientWidth + 1) {
          w.push(e.tagName + '.' + e.className + '|' + Math.round(e.getBoundingClientRect().right));
        }
      });
      document.title = 'SW' + document.documentElement.scrollWidth + '|CW' + document.documentElement.clientWidth + '|' + w.slice(0, 8).join(' ; ');
    }, 600);
  }
})();
