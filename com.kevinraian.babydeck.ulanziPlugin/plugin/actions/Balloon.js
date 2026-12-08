// ==========================================
// 🎈 Estoura-Balão - cada toque enche um pouco; no 3º toque: POP!
// ==========================================
var BALLOON_COLORS = ['#FF4D6D', '#FFB703', '#4CC9F0', '#80ED99', '#B388FF', '#FF7F51', '#F15BB5'];
var BALLOON_SCALES = [0.62, 0.8, 1.0]; // tamanhos em cada "sopro"
var SKY = '#D6EEFF';

function BalloonKey(context) {
    BabyKey.call(this, context);
    this.color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    this.level = 0;
    this.refresh();
}
inherit(BalloonKey);

BalloonKey.prototype.newColor = function () {
    var next;
    do { next = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)]; } while (next === this.color);
    this.color = next;
};

BalloonKey.prototype.sky = function () {
    var c = this.c;
    Draw.bg(c, SKY);
    // nuvenzinha
    c.fillStyle = 'rgba(255,255,255,0.9)';
    [[26, 30, 10], [38, 26, 13], [50, 31, 9]].forEach(function (p) {
        c.beginPath(); c.arc(p[0], p[1], p[2], 0, Math.PI * 2); c.fill();
    });
};

// Desenha o balão: (cx, cy) = centro, s = escala, sway = balanço do barbante
BalloonKey.prototype.balloon = function (cx, cy, s, sway) {
    var c = this.c;
    var rx = 40 * s, ry = 48 * s;
    var bottom = cy + ry;

    // barbante ondulado
    c.strokeStyle = '#666';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(cx, bottom + 6);
    c.bezierCurveTo(cx - 10 + sway * 8, bottom + 22, cx + 10 + sway * 8, bottom + 34, cx + sway * 6, 150);
    c.stroke();

    // nozinho
    c.fillStyle = this.color;
    c.beginPath();
    c.moveTo(cx, bottom - 2);
    c.lineTo(cx - 7, bottom + 8);
    c.lineTo(cx + 7, bottom + 8);
    c.closePath();
    c.fill();

    // corpo
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();

    // brilho
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath();
    c.ellipse(cx - rx * 0.4, cy - ry * 0.4, rx * 0.18, ry * 0.28, -0.5, 0, Math.PI * 2);
    c.fill();

    // carinha feliz (fica maior conforme o balão cresce)
    c.fillStyle = 'rgba(0,0,0,0.6)';
    c.beginPath(); c.arc(cx - rx * 0.3, cy - ry * 0.02, 4 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + rx * 0.3, cy - ry * 0.02, 4 * s, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.6)';
    c.lineWidth = 3 * s;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(cx, cy + ry * 0.15, rx * 0.28, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
};

BalloonKey.prototype.drawIdle = function (w) {
    w = w || 0;
    var s = BALLOON_SCALES[this.level];
    this.sky();
    this.balloon(72 + w * 6, 66 - Math.abs(w) * 6, s, w);
};

BalloonKey.prototype.onPress = function () {
    if (this.popping) return; // durante o POP ignora (a festa já está acontecendo)
    if (this.level < 2) this.blow();
    else this.pop();
};

BalloonKey.prototype.blow = function () {
    var self = this;
    var from = BALLOON_SCALES[this.level];
    Sound.inflate(this.level);
    this.level++;
    var to = BALLOON_SCALES[this.level];
    this.animate(8, 45, function (p) {
        // cresce com um "boing" (passa um pouco do tamanho e volta)
        var s = from + (to - from) * (easeOut(p) + Math.sin(Math.PI * p) * 0.25);
        self.sky();
        self.balloon(72, 66, s, Math.sin(p * Math.PI * 2) * 0.5);
    }, function () {
        self.refresh();
    });
};

BalloonKey.prototype.pop = function () {
    var self = this;
    var color = this.color;
    this.popping = true;
    Sound.pop();

    // confetes com direção e cor aleatórias
    var bits = [];
    for (var i = 0; i < 18; i++) {
        var a = Math.random() * Math.PI * 2;
        bits.push({ a: a, v: 30 + Math.random() * 45, r: Math.random() * 6,
            col: i % 3 === 0 ? color : BRIGHT[i % BRIGHT.length] });
    }

    this.animate(14, 50, function (p) {
        var c = self.c;
        Draw.bg(c, p < 0.12 ? '#FFFFFF' : SKY);
        bits.forEach(function (b) {
            var d = easeOut(p) * b.v;
            var x = 72 + Math.cos(b.a) * d;
            var y = 66 + Math.sin(b.a) * d + p * p * 30; // gravidade
            c.save();
            c.translate(x, y);
            c.rotate(b.r + p * 8);
            c.fillStyle = b.col;
            c.fillRect(-5, -3, 10, 6);
            c.restore();
        });
        if (p < 0.5) Draw.burst(c, p * 2, [color, '#FFD60A']);
        Draw.label(c, 'POP!', 72 + Math.sin(p * Math.PI) * -8, '#FFD60A');
    }, function () {
        self.later(500, function () { self.riseNew(); });
    });
};

BalloonKey.prototype.riseNew = function () {
    var self = this;
    this.newColor();
    this.level = 0;
    Sound.rise();
    this.animate(10, 50, function (p) {
        self.sky();
        self.balloon(72, 66 + (1 - easeOut(p)) * 110, BALLOON_SCALES[0], Math.sin(p * Math.PI * 3) * 0.6);
    }, function () {
        self.popping = false;
        self.refresh();
    });
};

BalloonKey.prototype.setActive = function (active) {
    // se a tecla sumiu no meio do POP, volta pronta para brincar
    this.popping = false;
    if (this.level > 2) this.level = 0;
    BabyKey.prototype.setActive.call(this, active);
};
