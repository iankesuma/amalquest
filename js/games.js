/* AmalQuest — mini-game engine + 2 game (flappy, bersih) */
(function () {
  'use strict';
  var AQ = window.AQ;
  var G = AQ.Game = {};
  var cvs, ctx, dpr = 1, W = 0, H = 0, running = false, raf = 0, cur = null, sprite = null;

  function loadSprite(cb) {
    sprite = new Image();
    var pet = AQ.pet();
    sprite.onload = function () { cb(); };
    sprite.onerror = function () { cb(); };
    sprite.src = AQ.spriteSrc(Math.max(2, pet.stage));
  }

  function cash() {
    var pet = AQ.pet(), t = AQ.today();
    return pet.cahayaDay === t ? pet.cahaya : 0;
  }
  function spend() {
    var pet = AQ.pet(), t = AQ.today();
    if (pet.cahayaDay !== t) { pet.cahaya = 0; pet.cahayaDay = t; }
    pet.cahaya = Math.max(0, pet.cahaya - 1);
    AQ.save('pet', pet);
  }
  function reward(koin) {
    var pet = AQ.pet();
    pet.koin += koin;
    AQ.save('pet', pet);
  }

  G.start = function (id) {
    if (cash() < 1) { AQ.toast('Cahaya habis — selesaikan amal dulu'); return; }
    spend();
    cur = id;
    cvs = document.getElementById('gcanvas');
    cvs.width = Math.min(1080, Math.round(window.innerWidth * (dpr = window.devicePixelRatio || 1)));
    cvs.height = Math.round(window.innerHeight * dpr);
    ctx = cvs.getContext('2d');
    W = cvs.width; H = cvs.height;
    document.getElementById('gamewrap').classList.add('on');
    loadSprite(function () {
      if (id === 'flappy') F.init(); else B.init();
      running = true; last = performance.now();
      raf = requestAnimationFrame(loop);
    });
  };

  var last = 0;
  function loop(now) {
    if (!running) return;
    var dt = Math.min(40, now - last) / 1000; last = now;
    if (cur === 'flappy') F.update(dt); else B.update(dt);
    if (cur === 'flappy') F.draw(); else B.draw();
    raf = requestAnimationFrame(loop);
  }

  G.quit = function () {
    running = false; cancelAnimationFrame(raf);
    document.getElementById('gamewrap').classList.remove('on');
    if (cur === 'flappy') F.finish(); else B.finish();
    cur = null;
    if (AQ.renderPlay) AQ.renderPlay();
    AQ.go('play', true);
  };

  cvs = null;
  document.addEventListener('pointerdown', function (e) {
    if (!running) return;
    var t = e.target;
    if (t && t.id === 'gcanvas') {
      if (cur === 'flappy') F.tap();
      else B.tap(e);
    }
  });

  /* ================= FLAPPY: Terbang ke Masjid ================= */
  var F = {
    y: 0, vy: 0, pipes: [], score: 0, coins: 0, t: 0, over: false, speed: 0.32, gap: 0.34,
    init: function () {
      this.y = H * 0.45; this.vy = 0; this.pipes = []; this.score = 0; this.coins = 0; this.t = 0; this.over = false;
      this.speed = 0.30; this.gap = 0.36; this.spawn = 0;
      this.setScore();
    },
    tap: function () { if (this.over) return; this.vy = -W * 0.55; AQ.sfx('tap'); },
    update: function (dt) {
      if (this.over) return;
      this.t += dt;
      this.vy += W * 1.9 * dt;
      this.y += this.vy * dt;
      if (this.y > H * 0.92 || this.y < 0) return this.die();
      this.spawn -= dt;
      if (this.spawn <= 0) {
        this.spawn = 1.35;
        var gy = 0.18 + Math.random() * 0.42;
        this.pipes.push({ x: W + W * 0.1, gy: gy, gap: Math.max(0.27, this.gap - this.t * 0.004), coin: Math.random() < 0.6 });
      }
      var bx = W * 0.22, br = W * 0.075;
      for (var i = this.pipes.length - 1; i >= 0; i--) {
        var p = this.pipes[i];
        p.x -= W * this.speed * dt * (1 + this.t * 0.02);
        var topH = H * p.gy, botY = H * (p.gy + p.gap);
        if (p.x + W * 0.16 < bx - br && !p.scored) { p.scored = true; this.score++; this.setScore(); AQ.sfx('pop'); }
        if (p.coin && p.x < bx + br && p.x > bx - br && this.y > topH && this.y < botY) {
          if (!p.got) { p.got = true; this.coins += 3; AQ.sfx('coin'); }
        }
        // tabrakan
        if (p.x < bx + br && p.x + W * 0.16 > bx - br && (this.y - br < topH || this.y + br > botY)) return this.die();
        if (p.x < -W * 0.2) this.pipes.splice(i, 1);
      }
      if (this.y < H * 0.02) this.vy = 0;
    },
    die: function () {
      if (this.over) return;
      this.over = true; AQ.sfx('wrong');
      var koin = Math.round(this.score * 1.5 + this.coins);
      reward(koin);
      AQ.toast('Skor ' + this.score + ' · +' + koin + ' koin');
      var self = this;
      setTimeout(function () { if (cur === 'flappy') G.quit(); }, 900);
    },
    setScore: function () { var e = document.getElementById('g-score'); if (e) e.textContent = '⛅ ' + this.score; },
    draw: function () {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#BFE3F5'); g.addColorStop(.55, '#E8F4F8'); g.addColorStop(1, '#FDF3D8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // matahari
      ctx.fillStyle = 'rgba(255,214,120,.55)';
      ctx.beginPath(); ctx.arc(W * 0.8, H * 0.16, W * 0.14, 0, 7); ctx.fill();
      for (var i = 0; i < this.pipes.length; i++) {
        var p = this.pipes[i], w = W * 0.16, topH = H * p.gy, botY = H * (p.gy + p.gap);
        ctx.fillStyle = '#FFFFFF'; roundRect(p.x, -20, w, topH + 20, 26); ctx.fill();
        roundRect(p.x, botY, w, H - botY, 26); ctx.fill();
        ctx.fillStyle = 'rgba(160,190,215,.55)';
        roundRect(p.x + 6, topH - 26, w - 12, 22, 12); ctx.fill();
        roundRect(p.x + 6, botY + 4, w - 12, 22, 12); ctx.fill();
        if (p.coin && !p.got) {
          ctx.fillStyle = '#F2C230'; ctx.beginPath(); ctx.arc(p.x + w / 2, (topH + botY) / 2, W * 0.028, 0, 7); ctx.fill();
          ctx.fillStyle = '#FFF0B8'; ctx.beginPath(); ctx.arc(p.x + w / 2 - 3, (topH + botY) / 2 - 3, W * 0.010, 0, 7); ctx.fill();
        }
      }
      // tanah
      ctx.fillStyle = '#EADFC5'; ctx.fillRect(0, H * 0.94, W, H * 0.06);
      var bx = W * 0.22, bs = W * 0.19;
      ctx.save(); ctx.translate(bx, this.y); ctx.rotate(Math.max(-0.5, Math.min(0.7, this.vy / (W * 1.4))));
      if (sprite && sprite.complete && sprite.naturalWidth) ctx.drawImage(sprite, -bs / 2, -bs / 2, bs, bs);
      else { ctx.fillStyle = '#1C8A68'; ctx.beginPath(); ctx.arc(0, 0, bs / 2, 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#243B6B'; ctx.font = 'bold ' + Math.round(W * 0.055) + 'px Baloo, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(String(this.score), W * 0.05, H * 0.10);
    },
    finish: function () { }
  };

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  /* ================= BERSIH: Bersih-bersih Kandang ================= */
  var B = {
    items: [], time: 20, got: 0, spawn: 0, done: false,
    init: function () {
      this.items = []; this.time = 20; this.got = 0; this.spawn = 0; this.done = false;
      this.setScore();
    },
    tap: function (e) {
      if (this.done) return;
      var r = cvs.getBoundingClientRect();
      var x = (e.clientX - r.left) * (cvs.width / r.width);
      var y = (e.clientY - r.top) * (cvs.height / r.height);
      for (var i = this.items.length - 1; i >= 0; i--) {
        var it = this.items[i];
        if (Math.hypot(it.x - x, it.y - y) < it.r * 1.35 && !it.gone) {
          it.gone = true; this.got++; this.setScore(); AQ.sfx('pop');
          var self = this;
          setTimeout(function () { self.items = self.items.filter(function (q) { return q !== it; }); }, 160);
          return;
        }
      }
    },
    update: function (dt) {
      if (this.done) return;
      this.time -= dt; this.spawn -= dt;
      this.setScore();
      if (this.time <= 0) {
        this.finish();
        var self2 = this;
        setTimeout(function () { if (cur === 'bersih') G.quit(); }, 1100);
        return;
      }
      if (this.spawn <= 0 && this.items.length < 8) {
        this.spawn = 0.55;
        this.items.push({ x: W * (0.1 + Math.random() * 0.8), y: H * (0.2 + Math.random() * 0.62), r: W * 0.055, gone: false, t: 0 });
      }
      this.items.forEach(function (i) { i.t += dt; });
    },
    setScore: function () {
      var e = document.getElementById('g-score');
      if (e) e.textContent = '🧹 ' + this.got + ' · ⏱ ' + Math.max(0, Math.ceil(this.time)) + 's';
    },
    draw: function () {
      ctx.fillStyle = '#FBF1DA'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#EADFC5'; ctx.fillRect(0, H * 0.86, W, H * 0.14);
      // keranjang
      ctx.fillStyle = '#C9A46A'; roundRect(W * 0.36, H * 0.80, W * 0.28, H * 0.09, 18); ctx.fill();
      ctx.fillStyle = '#8A6B43'; ctx.font = 'bold ' + Math.round(W * 0.035) + 'px Nunito, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('keranjang', W * 0.5, H * 0.865);
      this.items.forEach(function (i) {
        var s = i.gone ? i.r * (1 - i.t * 2) : i.r;
        if (s <= 0) return;
        ctx.fillStyle = ['#B08968', '#9C8570', '#8FA37A'][Math.floor(i.r) % 3];
        ctx.beginPath(); ctx.ellipse(i.x, i.y, s, s * 0.78, i.t, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.arc(i.x - s * 0.3, i.y - s * 0.3, s * 0.28, 0, 7); ctx.fill();
      });
      if (sprite && sprite.complete && sprite.naturalWidth) {
        var bs = W * 0.2;
        ctx.globalAlpha = 0.95;
        ctx.drawImage(sprite, W * 0.5 - bs / 2, H * 0.60 - bs / 2, bs, bs);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#243B6B'; ctx.font = 'bold ' + Math.round(W * 0.05) + 'px Baloo, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(String(this.got), W * 0.05, H * 0.10);
    },
    finish: function () {
      if (this.done) return;
      this.done = true;
      var koin = this.got * 3;
      reward(koin);
      AQ.toast('Mantap! ' + this.got + ' sampah · +' + koin + ' koin');
    }
  };
})();
