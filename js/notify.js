/* AmalQuest — pengingat sholat: jadwalkan notifikasi lokal lewat jembatan native AQNotify */
(function () {
  'use strict';
  var AQ = window.AQ;

  AQ.notifAllowed = function () {
    try { return !!(window.AQNotify && AQNotify.allowed()); } catch (e) { return false; }
  };

  AQ.requestNotif = function () {
    try { if (window.AQNotify) { AQNotify.request(); AQ.toast('Izinkan notifikasi di dialog berikutnya'); } else AQ.toast('Notifikasi hanya tersedia di aplikasi Android'); }
    catch (e) { AQ.toast('Tidak didukung di perangkat ini'); }
  };

  AQ.scheduleNotif = function () {
    if (!window.AQNotify || !AQ.child()) return;
    var kota = AQ.setting('kota') || 'Jakarta';
    var list = (AQ.KOTA || []).filter(function (k) { return k.n === kota; })[0];
    if (!list) return;
    var c = AQ.child();
    var hewan = { miu: 'Miu', guki: 'Guki', buni: 'Buni', roa: 'Roa', tigi: 'Tigi', momu: 'Momu', jifa: 'Jifa',
      popo: 'Popo', ruki: 'Ruki', cika: 'Cika', wulu: 'Wulu', kuku: 'Kuku', pino: 'Pino', nobi: 'Nobi', dori: 'Dori' }[c.hewan] || 'hewanmu';
    var out = [], now = Date.now();
    var nama = { subuh: 'Subuh', dzuhur: 'Zuhur', asr: 'Ashar', maghrib: 'Maghrib', isya: 'Isya' };
    for (var d = 0; d < 7; d++) {
      var day = new Date(); day.setDate(day.getDate() + d);
      var t = window.AQPrayer.compute({ lat: list.lat, lng: list.lng, date: day, tz: list.tz });
      var map = { subuh: t.fajr, dzuhur: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isya: t.isha };
      Object.keys(map).forEach(function (k) {
        var hm = map[k].split(':');
        var at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), +hm[0], +hm[1], 0, 0).getTime();
        if (at <= now + 60000) return;
        out.push({
          at: at,
          title: 'Waktunya ' + nama[k] + ' — ' + c.nama,
          body: hewan + ' menunggumu sholat. Buka AmalQuest, catat amalnya ya!'
        });
        // pengingat tingkat 2: 25 menit kemudian kalau belum dicatat
        out.push({
          at: at + 25 * 60000,
          title: 'Sudah ' + nama[k] + ', ' + c.nama + '?',
          body: 'Kalau sudah, catat di AmalQuest biar ' + hewan + ' tumbuh.'
        });
      });
    }
    try { AQNotify.schedule(JSON.stringify(out)); } catch (e) {}
  };
})();
