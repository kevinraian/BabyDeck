// ==========================================
// 🎶 Caixinha de Música - cada toque toca a PRÓXIMA nota da cantiga.
// Não importa como o bebê aperte: sai "Brilha, brilha, estrelinha" inteira.
// A posição na música é global: todas as teclas de caixinha tocam a mesma música.
// ==========================================
var NOTE_HZ = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880.0 };
var NOTE_COLOR = { C: '#FF595E', D: '#FF924C', E: '#FFCA3A', F: '#8AC926', G: '#4CC9F0', A: '#B388FF' };

// Melodia tradicional (domínio público). '|' = fim de frase.
var TWINKLE = 'C C G G A A G | F F E E D D C | G G F F E E D | G G F F E E D | C C G G A A G | F F E E D D C'
    .split(' ').filter(function (n) { return n !== '|'; });

var MusicBox = { pos: 0, last: 0 };

function MusicBoxKey(context) {
    BabyKey.call(this, context);
    // estrelinhas do fundo em posições fixas por tecla
    this.dots = [];
    for (var i = 0; i < 9; i++) this.dots.push([12 + Math.random() * 120, 12 + Math.random() * 120, 1 + Math.random() * 2]);
    this.refresh();
}
inherit(MusicBoxKey);

function allMusicBoxes() {
    return Object.keys(Baby.keys).map(function (k) { return Baby.keys[k]; })
        .filter(function (k) { return k instanceof MusicBoxKey; });
}

MusicBoxKey.prototype.sky = function () {
    var c = this.c;
    Draw.bg(c, '#1B1E4B');
    c.fillStyle = 'rgba(255,255,255,0.8)';
    this.dots.forEach(function (d) { c.beginPath(); c.arc(d[0], d[1], d[2], 0, Math.PI * 2); c.fill(); });
};

// estrela grande com carinha; p = progresso da música (0..1); pulse = brilho extra
MusicBoxKey.prototype.bigStar = function (scale, rot, color, happy) {
    var c = this.c;
    var p = MusicBox.pos / TWINKLE.length;
    var r = (30 + p * 18) * scale;

    // anel de progresso da música
    c.strokeStyle = 'rgba(255,255,255,0.18)';
    c.lineWidth = 6;
    c.beginPath(); c.arc(72, 72, 60, 0, Math.PI * 2); c.stroke();
    if (p > 0) {
        c.strokeStyle = '#FFD60A';
        c.lineCap = 'round';
        c.beginPath(); c.arc(72, 72, 60, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); c.stroke();
    }

    // brilho atrás da estrela
    var g = c.createRadialGradient(72, 72, r * 0.3, 72, 72, r * 1.6);
    g.addColorStop(0, 'rgba(255,230,120,0.55)');
    g.addColorStop(1, 'rgba(255,230,120,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(72, 72, r * 1.6, 0, Math.PI * 2); c.fill();

    Draw.star(c, 72, 74, r, color || '#FFD60A', rot || 0);

    // carinha
    var s = r / 40;
    c.fillStyle = '#5A3E00';
    if (happy) {
        c.strokeStyle = '#5A3E00'; c.lineWidth = 3 * s; c.lineCap = 'round';
        [-10, 10].forEach(function (dx) {
            c.beginPath(); c.arc(72 + dx * s, 72 * 1, 4 * s, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        });
    } else {
        c.beginPath(); c.arc(72 - 10 * s, 70, 3.5 * s, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(72 + 10 * s, 70, 3.5 * s, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = '#5A3E00'; c.lineWidth = 3 * s; c.lineCap = 'round';
    c.beginPath(); c.arc(72, 77 + 2 * s, 7 * s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
};

MusicBoxKey.prototype.drawIdle = function (w) {
    this.sky();
    this.bigStar(1 + Math.abs(w || 0) * 0.08, (w || 0) * 0.3);
};

MusicBoxKey.prototype.onPress = function () {
    var self = this;
    var now = Date.now();
    // ficou muito tempo parado? recomeça a música
    // (ou tocou no meio da festa final, quando a música já acabou)
    if (now - MusicBox.last > 20000 || MusicBox.pos >= TWINKLE.length) MusicBox.pos = 0;
    MusicBox.last = now;

    var name = TWINKLE[MusicBox.pos];
    Sound.bell(NOTE_HZ[name]);
    MusicBox.pos++;
    var color = NOTE_COLOR[name];
    var finished = MusicBox.pos >= TWINKLE.length;

    this.animate(9, 50, function (p) {
        self.sky();
        var pulse = 1 + Math.sin(Math.PI * p) * 0.3;
        self.bigStar(pulse, Math.sin(p * Math.PI) * 0.2, p < 0.7 ? color : '#FFD60A', true);
        Draw.emoji(self.c, '🎵', 110 + p * 10, 36 - p * 26, 26, Math.sin(p * 6) * 0.3);
    }, function () {
        if (finished) self.celebrate();
        else self.refresh();
    });
    // atualiza o anel de progresso nas outras caixinhas
    allMusicBoxes().forEach(function (k) { if (k !== self) k.refresh(); });
};

MusicBoxKey.prototype.celebrate = function () {
    var self = this;
    // arpejo final "tcharã" de sininhos
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { Sound.bell(f, { delay: i * 0.12, gain: 0.9 }); });
    allMusicBoxes().forEach(function (k) {
        k.animate(18, 60, function (p) {
            k.sky();
            Draw.burst(k.c, (p * 2) % 1, BRIGHT);
            k.bigStar(1.1 + Math.sin(p * Math.PI * 4) * 0.1, p * Math.PI * 2, BRIGHT[Math.floor(p * 12) % BRIGHT.length], true);
            Draw.label(k.c, { pt: 'Eba!', en: 'Yay!' }, 124, '#FFD60A');
        }, function () {
            MusicBox.pos = 0;
            k.refresh();
        });
    });
};
