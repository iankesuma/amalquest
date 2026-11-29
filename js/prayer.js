/* amalquest-prayer.js — waktu sholat offline, tanpa dependensi.
   Algoritma NOAA solar (declination + equation of time), sudut Kemenag:
   Fajr 20°, Isha 18°, Asr madzhab Syafi'i (bayangan 1x). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AQPrayer = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + T * (36000.76983 + 0.0003032 * T);
    var M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    var e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    var Mr = M * D2R;
    var C = Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T))
          + Math.sin(2 * Mr) * (0.019993 - 0.000101 * T)
          + Math.sin(3 * Mr) * 0.000289;
    var trueLong = L0 + C;
    var omega = 125.04 - 1934.136 * T;
    var lambda = (trueLong - 0.00569 - 0.00478 * Math.sin(omega * D2R)) * D2R;
    var eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    var eps = (eps0 + 0.00256 * Math.cos(omega * D2R)) * D2R;
    var decl = Math.asin(Math.sin(eps) * Math.sin(lambda));
    var yv = Math.pow(Math.tan(eps / 2), 2);
    var L0r = L0 * D2R;
    var eqTime = 4 * R2D * (
      yv * Math.sin(2 * L0r) - 2 * e * Math.sin(Mr)
      + 4 * e * yv * Math.sin(Mr) * Math.cos(2 * L0r)
      - 0.5 * yv * yv * Math.sin(4 * L0r)
      - 1.25 * e * e * Math.sin(2 * Mr));
    return { decl: decl, eqTime: eqTime };
  }

  /* jam lokal (menit) saat matahari mencapai altitude `alt` (derajat, bisa negatif) */
  function hourAngleTime(lat, decl, noon, alt) {
    var cosH = (Math.sin(alt * D2R) - Math.sin(lat * D2R) * Math.sin(decl))
             / (Math.cos(lat * D2R) * Math.cos(decl));
    if (cosH > 1 || cosH < -1) return null;          // kutub: tidak terjadi
    return 4 * Math.acos(cosH) * R2D;                 // menit
  }

  function fmt(mins) {
    if (mins === null) return null;
    var t = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(t / 60), m = Math.round(t % 60);
    if (m === 60) { h = (h + 1) % 24; m = 0; }
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function compute(opts) {
    var lat = opts.lat, lng = opts.lng;
    var date = opts.date || new Date();
    var y = date.getFullYear(), mo = date.getMonth() + 1, dy = date.getDate();
    var tz = (opts.tz !== undefined) ? opts.tz : -(new Date(y, mo - 1, dy).getTimezoneOffset() / 60);
    var fajrAngle = opts.fajrAngle !== undefined ? opts.fajrAngle : 20;
    var ishaAngle = opts.ishaAngle !== undefined ? opts.ishaAngle : 18;
    var adj = opts.adjust || {};

    var jd = julian(y, mo, dy) - lng / (15 * 24);     // JD pada tengah hari lokal
    var sp = sunPosition(jd);
    var noon = 720 - 4 * lng - sp.eqTime + tz * 60;   // menit lokal
    var rise = hourAngleTime(lat, sp.decl, noon, -0.833);
    var fajrH = hourAngleTime(lat, sp.decl, noon, -fajrAngle);
    var ishaH = hourAngleTime(lat, sp.decl, noon, -ishaAngle);
    var asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat * D2R - sp.decl)))) * R2D;
    var asrH = hourAngleTime(lat, sp.decl, noon, asrAlt);

    var out = {
      fajr: fmt(noon - fajrH + (adj.fajr || 0)),
      sunrise: fmt(noon - rise + (adj.sunrise || 0)),
      dhuhr: fmt(noon + 2 + (adj.dhuhr || 0)),
      asr: fmt(noon + asrH + (adj.asr || 0)),
      maghrib: fmt(noon + rise + 2 + (adj.maghrib || 0)),
      isha: fmt(noon + ishaH + (adj.isha || 0))
    };
    return out;
  }

  function nextPrayer(times, now) {
    var names = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    var cur = now.getHours() * 60 + now.getMinutes();
    for (var i = 0; i < names.length; i++) {
      var p = times[names[i]].split(':');
      var mins = parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
      if (mins > cur) return { name: names[i], time: times[names[i]], minutesLeft: mins - cur };
    }
    var f = times.fajr.split(':');
    return { name: 'fajr', time: times.fajr, minutesLeft: (1440 - cur) + parseInt(f[0], 10) * 60 + parseInt(f[1], 10) };
  }

  return { compute: compute, nextPrayer: nextPrayer, fmt: fmt };
});
