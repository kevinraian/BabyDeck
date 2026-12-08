// ==========================================
// 🌟 Pega o Vaga-lume - uma luzinha passeia devagar entre as teclas de vaga-lume.
// Tocar nela: brilho + sininhos. Tocar em outra: um brilho suave, e o vaga-lume
// pisca mais forte para mostrar onde está. Sem pontos, sem "errar".
// ==========================================
var Firefly = {
    at: null,          // context da tecla onde ele está
    phase: 0,
    pulseTimer: null,
    moveTimer: null,
    STAY: 4500,        // quanto tempo fica em cada tecla (ms) - devagar de propósito
    hintUntil: 0
};

function allFireflyKeys() {
    return Object.keys(Baby.keys).map(function (k) { return Baby.keys[k]; })
        .filter(function (k) { return k instanceof FireflyKey && k.allowSend; });
}

function fireflyHolder() { return Baby.keys[Firefly.at] || null; }

// Timers só enquanto há tecla de vaga-lume visível; o passeio automático é
// silencioso (som só depois de um toque - senão "vaza" com a página fora da tela).
function startFirefly() {
    if (Firefly.pulseTimer) return;
    // brilho pulsando só na tecla que tem o vaga-lume
    Firefly.pulseTimer = setInterval(function () {
        if (!allFireflyKeys().length) { stopFirefly(); return; }
        Firefly.phase += 0.35;
        var h = fireflyHolder();
        if (!h || !h.allowSend) { moveFirefly(); return; }
        if (!h.busy) { h.drawIdle(0); h.send(); }
    }, 160);
    Firefly.moveTimer = setInterval(function () {
        var h = fireflyHolder();
        if (h && h.busy) return; // não sai no meio de uma festa
        moveFirefly();
    }, Firefly.STAY);
}

function stopFirefly() {
    clearInterval(Firefly.pulseTimer); clearInterval(Firefly.moveTimer);
    Firefly.pulseTimer = Firefly.moveTimer = null;
}

// leva o vaga-lume para outra tecla (com animação de saída e chegada)
function moveFirefly(withSound) {
    var keys = allFireflyKeys();
    if (!keys.length) { Firefly.at = null; return; }
    var from = fireflyHolder();
    var options = keys.filter(function (k) { return k !== from; });
    var to = options.length ? options[Math.floor(Math.random() * options.length)] : keys[0];
    if (from && from.allowSend && from !== to) {
        from.animate(5, 60, function (p) { from.drawScene(true, 1 + p * 0.2, 72 + p * 70, 62 - p * 70, 1 - p); },
            function () { from.refresh(); });
    }
    Firefly.at = to.context;
    if (from !== to) {
        to.animate(6, 60, function (p) { to.drawScene(true, 1, 72 - (1 - p) * 70, 62 + (1 - p) * 60, p); },
            function () { to.refresh(); });
        if (withSound) Sound.play([{ f0: 900, f1: 1300, dur: 0.12, type: 'sine', gain: 0.06 }]);
    }
}

function FireflyKey(context) {
    BabyKey.call(this, context);
    this.stars = [];
    for (var i = 0; i < 7; i++) this.stars.push([10 + Math.random() * 124, 10 + Math.random() * 70, 0.8 + Math.random() * 1.5]);
    if (!Firefly.at) Firefly.at = context;
    startFirefly();
    this.refresh();
}
inherit(FireflyKey);

FireflyKey.prototype.night = function () {
    var c = this.c;
    Draw.bg(c, '#0E1A33');
    c.fillStyle = 'rgba(255,255,255,0.7)';
    this.stars.forEach(function (s) { c.beginPath(); c.arc(s[0], s[1], s[2], 0, Math.PI * 2); c.fill(); });
    // matinho escuro
    c.fillStyle = '#16402A';
    for (var x = 0; x < 150; x += 14) {
        c.beginPath(); c.moveTo(x, 140); c.lineTo(x + 7, 108 + (x % 28 ? 6 : 0)); c.lineTo(x + 14, 140); c.fill();
    }
};

// desenha a cena; com vaga-lume em (x,y), escala s e opacidade alpha
FireflyKey.prototype.drawScene = function (withFly, s, x, y, alpha) {
    var c = this.c;
    this.night();
    if (!withFly) return;
    s = s || 1; x = x == null ? 72 : x; y = y == null ? 62 : y; alpha = alpha == null ? 1 : alpha;
    var hint = Date.now() < Firefly.hintUntil ? 1.5 : 1;
    var glow = (38 + Math.sin(Firefly.phase) * 10) * s * hint;
    c.save();
    c.globalAlpha = alpha;
    var g = c.createRadialGradient(x, y + 8, 2, x, y + 8, glow);
    g.addColorStop(0, 'rgba(255,255,150,0.95)');
    g.addColorStop(0.4, 'rgba(210,255,90,0.45)');
    g.addColorStop(1, 'rgba(210,255,90,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y + 8, glow, 0, Math.PI * 2); c.fill();
    // asinhas batendo
    var flap = Math.sin(Firefly.phase * 3) * 0.35;
    c.fillStyle = 'rgba(220,240,255,0.75)';
    c.beginPath(); c.ellipse(x - 12 * s, y - 10 * s, 12 * s, 7 * s, -0.6 - flap, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + 12 * s, y - 10 * s, 12 * s, 7 * s, 0.6 + flap, 0, Math.PI * 2); c.fill();
    // corpinho + rabinho que brilha
    c.fillStyle = '#FFF68F';
    c.beginPath(); c.ellipse(x, y + 12 * s, 10 * s, 12 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5C4B8A';
    c.beginPath(); c.arc(x, y - 4 * s, 11 * s, 0, Math.PI * 2); c.fill();
    // olhinhos
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(x - 4 * s, y - 6 * s, 3.5 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 4 * s, y - 6 * s, 3.5 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#222';
    c.beginPath(); c.arc(x - 4 * s, y - 5.5 * s, 1.8 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 4 * s, y - 5.5 * s, 1.8 * s, 0, Math.PI * 2); c.fill();
    c.restore();
};

FireflyKey.prototype.drawIdle = function (w) {
    var has = Firefly.at === this.context;
    this.drawScene(has, 1, 72 + (w || 0) * 8, 62 - Math.abs(w || 0) * 8, 1);
};

FireflyKey.prototype.onPress = function () {
    var self = this;
    startFirefly();
    if (Firefly.at === this.context) {
        // pegou! sininhos subindo + estrelinhas
        [1318.5, 1568, 2093].forEach(function (f, i) { Sound.bell(f, { delay: i * 0.1, gain: 0.7, len: 1.0 }); });
        this.animate(14, 55, function (p) {
            self.drawScene(true, 1 + Math.sin(Math.PI * p) * 0.35, 72, 62, 1);
            Draw.burst(self.c, easeOut(p), ['#FFF68F', '#D2FF5A', '#FFFFFF', '#FFD60A']);
            Draw.label(self.c, { pt: 'Oba!', en: 'Yay!' }, 124, '#FFF68F');
        }, function () {
            self.later(400, function () { moveFirefly(true); });
        });
    } else {
        // tecla sem vaga-lume: brilho suave + ele pisca forte onde está
        Sound.play([{ f0: 520, dur: 0.12, type: 'sine', gain: 0.1 }]);
        Firefly.hintUntil = Date.now() + 900;
        this.animate(7, 55, function (p) {
            self.night();
            var c = self.c;
            c.strokeStyle = 'rgba(210,255,120,' + (0.8 * (1 - p)) + ')';
            c.lineWidth = 5;
            c.beginPath(); c.arc(72, 72, 10 + p * 50, 0, Math.PI * 2); c.stroke();
        }, function () { self.refresh(); });
    }
};

// só a tecla com o vaga-lume participa da "chamadinha"
FireflyKey.prototype.wiggle = function () {
    if (Firefly.at === this.context) BabyKey.prototype.wiggle.call(this);
};

FireflyKey.prototype.setActive = function (active) {
    BabyKey.prototype.setActive.call(this, active);
    if (this.allowSend) startFirefly();
};

FireflyKey.prototype.destroy = function () {
    BabyKey.prototype.destroy.call(this);
    if (Firefly.at === this.context) { Firefly.at = null; moveFirefly(); }
    if (!allFireflyKeys().length) stopFirefly();
};
