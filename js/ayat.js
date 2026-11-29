/* AmalQuest — ayat harian + qari (butuh internet untuk audio) & kiblat */
(function () {
  'use strict';
  var AQ = window.AQ;
  var DATA = null, loading = false;

  function load(cb) {
    if (DATA) return cb(DATA);
    if (loading) return setTimeout(function () { load(cb); }, 150);
    loading = true;
    fetch('data/ayat.json').then(function (r) { return r.json(); }).then(function (j) {
      DATA = j.ayat || []; loading = false; cb(DATA);
    }).catch(function () { DATA = []; loading = false; cb(DATA); });
  }

  function dayIndex(n) {
    var d = new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    var doy = Math.floor((d - start) / 86400000);
    return doy % Math.max(1, n);
  }

  AQ.ayatHariIni = function (cb) {
    load(function (list) {
      if (!list.length) return cb(null);
      cb(list[dayIndex(list.length)]);
    });
  };

  AQ.audioUrl = function (globalAyah) {
    return 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + globalAyah + '.mp3';
  };

  AQ.showAyat = function () {
    AQ.ayatHariIni(function (a) {
      if (!a) { AQ.toast('Data ayat belum siap'); return; }
      var panel = document.getElementById('sheet-panel');
      panel.innerHTML =
        '<h3>Ayat hari ini</h3><p class="small-note">' + a.nama + ' : ' + a.ayah + '</p>' +
        '<div class="ar" style="margin:14px 0;font-size:24px">' + a.ar + '</div>' +
        '<p style="font-size:15px;color:var(--ink2);font-weight:700">' + a.arti + '</p>' +
        '<button class="btn" style="margin-top:14px" onclick="AQ.playAyat(' + a.globalAyah + ')">▶ Dengarkan qari</button>' +
        '<button class="btn ghost" style="margin-top:8px" onclick="AQ.sheet(false)">Tutup</button>' +
        '<p class="small-note" style="margin-top:10px">Audio butuh internet. Teks tetap bisa dibaca offline.</p>';
      AQ.sheet(true);
    });
  };

  var current = null;
  AQ.playAyat = function (globalAyah) {
    try {
      if (current) { current.pause(); current = null; }
      current = new Audio(AQ.audioUrl(globalAyah));
      current.volume = 1;
      var p = current.play();
      if (p && p.catch) p.catch(function () { AQ.toast('Audio butuh internet'); });
      AQ.toast('Memutar qari…');
    } catch (e) { AQ.toast('Audio tidak bisa diputar'); }
  };

  AQ.stopAudio = function () { if (current) { try { current.pause(); } catch (e) {} current = null; } };

  /* ---------- kiblat ---------- */
  var KAABA = { lat: 21.4225, lng: 39.8262 };
  AQ.qiblaBearing = function (lat, lng) {
    var toRad = Math.PI / 180, toDeg = 180 / Math.PI;
    var dLng = (KAABA.lng - lng) * toRad;
    var la1 = lat * toRad, la2 = KAABA.lat * toRad;
    var y = Math.sin(dLng);
    var x = Math.cos(la1) * Math.tan(la2) - Math.sin(la1) * Math.cos(dLng);
    return (Math.atan2(y, x) * toDeg + 360) % 360;
  };

  AQ.showQibla = function () {
    var kota = AQ.setting('kota') || 'Jakarta';
    var k = (AQ.KOTA || []).filter(function (x) { return x.n === kota; })[0] || { n: 'Jakarta', lat: -6.2088, lng: 106.8456 };
    var b = AQ.qiblaBearing(k.lat, k.lng);
    var panel = document.getElementById('sheet-panel');
    panel.innerHTML =
      '<h3>Kiblat dari ' + k.n + '</h3>' +
      '<p class="small-note">Arah Ka\u2019bah ' + b.toFixed(1) + '° dari utara.</p>' +
      '<div id="qibla-dial" style="width:200px;height:200px;margin:16px auto;border-radius:50%;border:6px solid var(--line);position:relative;background:#fff">' +
        '<div id="qibla-needle" style="position:absolute;left:50%;top:50%;width:4px;height:84px;background:var(--coral);transform-origin:50% 100%;transform:translate(-50%,-100%) rotate(' + b + 'deg);border-radius:2px"></div>' +
        '<div style="position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;background:var(--navy);border-radius:50%"></div>' +
        '<div style="position:absolute;left:50%;top:6px;transform:translateX(-50%);font-weight:900;color:var(--mist);font-size:12px">U</div>' +
      '</div>' +
      '<div id="qibla-live" class="small-note" style="text-align:center">Pegang HP mendatar, arahkan panah ke atas.</div>' +
      '<button class="btn ghost" style="margin-top:12px" onclick="AQ.sheet(false);AQ.stopCompass&&AQ.stopCompass()">Tutup</button>';
    AQ.sheet(true);
    AQ.startCompass(b);
  };

  var compassOn = false;
  AQ.startCompass = function (bearing) {
    if (compassOn) return;
    var handler = function (e) {
      var head = (typeof e.webkitCompassHeading === 'number') ? e.webkitCompassHeading
        : (e.alpha != null ? (360 - e.alpha) : null);
      if (head == null) return;
      var rot = (bearing - head + 360) % 360;
      var n = document.getElementById('qibla-needle');
      if (n) n.style.transform = 'translate(-50%,-100%) rotate(' + rot + 'deg)';
      var live = document.getElementById('qibla-live');
      if (live) live.textContent = 'Arah HP ' + Math.round(head) + '° · putar sampai panah ke atas';
    };
    try {
      window.addEventListener('deviceorientationabsolute', handler, true);
      window.addEventListener('deviceorientation', handler, true);
      compassOn = true;
    } catch (e) {}
  };
  AQ.stopCompass = function () { compassOn = false; };
})();
