// ==========================================
// 🍌 Dá Comidinha - um bichinho de boca aberta pede comida.
// Cada toque: a fruta voa para a boca, "nham nham", ele vai ficando cheinho.
// Na 4ª fruta: risadinha, coraçõezinhos e... um arrotinho. Depois fica com fome de novo.
// ==========================================
var FOODS = ['🍌', '🍎', '🍓', '🍉', '🥕', '🍪', '🍇', '🧀'];
var FEED_COLORS = ['#7BC8F6', '#F7A1C4', '#A0E3A0', '#FFC56E', '#C3A6FF'];
var FULL = 4;

// ---------- sons ----------
// vozes curtinhas e agudas (motor de formantes de sound.js; vogais V em voices.js)
var FEED_VOICES = {
    // "nham-nham" fofinho: agudo, curto, com um tremidinho
    nham: [0.05, 0.27].map(function (t) {
        return { t: t, dur: 0.16, f0: [[0, 430], [1, 380]], formants: [[0, V.M], [0.3, V.A], [0.75, V.A], [1, V.M]],
            scale: 1.4, noise: 0.03, vib: [7, 10], env: [[0, 0], [0.12, 1], [0.8, 0.8], [1, 0]] };
    }),
    // risadinha "hihihihi" descendo
    giggle: [0, 1, 2, 3, 4].map(function (i) {
        return { t: i * 0.1, dur: 0.08, f0: [[0, 900 - i * 45], [1, 780 - i * 45]], formants: [[0, V.I], [1, V.E]],
            scale: 1.4, noise: 0.08, vib: [9, 20], env: [[0, 0], [0.2, 1], [0.7, 0.7], [1, 0]] };
    }),
    // arrotinho "bup" - curto e engraçado, nada nojento
    burp: [{ dur: 0.32, f0: [[0, 130], [0.4, 150], [1, 110]], formants: [[0, V.O], [1, V.U]], scale: 1.0,
        rough: [24, 0.5], noise: 0.12, env: [[0, 0], [0.08, 1], [0.6, 0.7], [1, 0]] }]
};
setTimeout(function () { Sound.preload([FEED_VOICES.nham, FEED_VOICES.giggle, FEED_VOICES.burp]); }, 500);

var LEVEL_BELLS = [1046.5, 1318.5, 1568, 2093]; // dó-mi-sol-dó: cada fruta sobe uma nota

var FeedSound = {
    // fruta voando: "fiuuu" suave
    launch: function () {
        Sound.play([{ f0: 500, f1: 1100, dur: 0.22, type: 'sine', vib: 10, vibRate: 12, gain: 0.12 }]);
    },
    // mordida "nhac": batidinha grave + estalinho crocante
    chomp: function () {
        Sound.play([{ f0: 180, f1: 70, dur: 0.07, type: 'sine', gain: 0.5 }]);
        Sound.noise(0.06, 1500, 0.35, { q: 1.2 });
    },
    // mastigando: três "munch" macios
    chew: function () {
        [0.16, 0.32, 0.48].forEach(function (d) {
            Sound.noise(0.05, 700, 0.22, { type: 'lowpass', delay: d });
            Sound.play([{ f0: 120, f1: 80, dur: 0.05, type: 'sine', gain: 0.18 }], d);
        });
    },
    // engolindo: "glup"
    gulp: function () {
        Sound.play([{ f0: 350, f1: 160, dur: 0.09, type: 'sine', gain: 0.3 },
                    { f0: 200, f1: 420, dur: 0.06, type: 'sine', gain: 0.18 }], 0.62);
    },
    // notinha de progresso (a música sobe conforme ele enche)
    level: function (n) {
        Sound.bell(LEVEL_BELLS[Math.min(n, LEVEL_BELLS.length) - 1], { delay: 0.75, gain: 0.35, len: 0.8 });
    },
    satisfied: function () {
        FeedSound.satisfied();
        LEVEL_BELLS.forEach(function (f, i) { Sound.bell(f, { delay: 0.1 + i * 0.09, gain: 0.3, len: 0.9 }); });
    },
    burp: function () {
        Sound.animal(FEED_VOICES.burp);
        Sound.bell(1568, { delay: 0.42, gain: 0.3, len: 0.6 }); // "plim!" depois do arroto
    }
};

function FeedKey(context) {
    BabyKey.call(this, context);
    this.color = FEED_COLORS[(Baby.feedCount = (Baby.feedCount || 0) + 1) % FEED_COLORS.length];
    this.level = 0;
    this.food = Math.floor(Math.random() * FOODS.length);
    this.refresh();
}
inherit(FeedKey);

function heart(c, x, y, s, color) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 6);
    c.bezierCurveTo(-12, -4, -6, -14, 0, -7);
    c.bezierCurveTo(6, -14, 12, -4, 0, 6);
    c.fill();
    c.restore();
}

// mouth: 'open' | 'chew' | 'smile' | 'o' ; look: deslocamento vertical das pupilas
FeedKey.prototype.creature = function (mouth, look, puff) {
    var c = this.c;
    var r = 44 + this.level * 3;      // vai ficando "redondinho"
    var cx = 72, cy = 84;
    Draw.bg(c, '#FFF8E7');
    // orelhinhas
    c.fillStyle = this.color;
    c.beginPath(); c.arc(cx - r * 0.7, cy - r * 0.75, 13, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + r * 0.7, cy - r * 0.75, 13, 0, Math.PI * 2); c.fill();
    // corpo
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    // barriguinha
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath(); c.ellipse(cx, cy + r * 0.45, r * 0.55, r * 0.4, 0, 0, Math.PI * 2); c.fill();
    // olhos
    [-1, 1].forEach(function (d) {
        var ex = cx + d * 16, ey = cy - 18;
        if (mouth === 'smile') {
            c.strokeStyle = '#2B2D42'; c.lineWidth = 4; c.lineCap = 'round';
            c.beginPath(); c.arc(ex, ey + 3, 7, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
        } else {
            c.fillStyle = '#fff';
            c.beginPath(); c.arc(ex, ey, 10, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#2B2D42';
            var lx = look ? 2 : 0;   // olhando para a fruta (em cima, à direita)
            c.beginPath(); c.arc(ex + lx, ey + (look || 0), 5.5, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#fff';
            c.beginPath(); c.arc(ex + lx + 2, ey + (look || 0) - 2, 2, 0, Math.PI * 2); c.fill();
        }
    });
    // bochechas (estufam quando mastiga)
    c.fillStyle = 'rgba(255,120,150,0.45)';
    var cr = puff ? 11 : 7;
    c.beginPath(); c.arc(cx - 30, cy + 4, cr, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 30, cy + 4, cr, 0, Math.PI * 2); c.fill();
    // boca
    var my = cy + 8;
    c.fillStyle = '#3D1F2B';
    c.strokeStyle = '#3D1F2B';
    c.lineWidth = 4; c.lineCap = 'round';
    if (mouth === 'open') {
        // boca aberta sorridente (formato "D" deitado) com linguinha
        c.beginPath(); c.moveTo(cx - 17, my); c.lineTo(cx + 17, my); c.arc(cx, my, 17, 0, Math.PI); c.closePath(); c.fill();
        c.save(); c.clip();
        c.fillStyle = '#FF7A9A';
        c.beginPath(); c.ellipse(cx, my + 15, 10, 6, 0, 0, Math.PI * 2); c.fill();
        c.restore();
    } else if (mouth === 'chew') {
        c.beginPath(); c.moveTo(cx - 12, my + 6);
        c.quadraticCurveTo(cx - 6, my + 2, cx, my + 6); c.quadraticCurveTo(cx + 6, my + 10, cx + 12, my + 6); c.stroke();
    } else if (mouth === 'o') {
        c.beginPath(); c.ellipse(cx, my + 6, 7, 8, 0, 0, Math.PI * 2); c.fill();
    } else {
        c.beginPath(); c.arc(cx, my, 13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
    // bolinhas de "cheio" (quantas frutas já comeu)
    for (var i = 0; i < FULL; i++) {
        c.fillStyle = i < this.level ? '#FF9F1C' : 'rgba(0,0,0,0.12)';
        c.beginPath(); c.arc(42 + i * 20, 20, 5, 0, Math.PI * 2); c.fill();
    }
};

FeedKey.prototype.drawIdle = function (w) {
    w = w || 0;
    this.creature('open', -3, false);
    // próxima fruta flutuando em cima (convite)
    Draw.emoji(this.c, FOODS[this.food], 112 + w * 4, 44 - Math.abs(w) * 6, 28, w * 0.3);
};

FeedKey.prototype.onPress = function () {
    if (this.busy) return; // mastigando: espera engolir
    var self = this;
    var food = FOODS[this.food];
    var startX = 112, startY = 44;

    FeedSound.launch();
    this.animate(14, 50, function (p, i) {
        if (i < 5) {
            // fruta voa até a boca
            var q = i / 4;
            self.creature('open', -4 + q * 8, false);
            Draw.emoji(self.c, food, startX + (72 - startX) * q, startY + (98 - startY) * q - Math.sin(Math.PI * q) * 20, 28 - q * 8);
        } else {
            if (i === 5) {
                self.level++;
                FeedSound.chomp();
                FeedSound.chew();
                Sound.animal(FEED_VOICES.nham);
                FeedSound.gulp();
                FeedSound.level(self.level);
            }
            self.creature('chew', 0, i % 2 === 0);
            Draw.label(self.c, { pt: 'Nham!', en: 'Yum!' }, 124);
        }
    }, function () {
        self.food = (self.food + 1) % FOODS.length;
        if (self.level >= FULL) self.satisfied();
        else self.refresh();
    });
};

FeedKey.prototype.satisfied = function () {
    var self = this;
    Sound.animal(FEED_VOICES.giggle);
    this.animate(16, 55, function (p) {
        self.creature('smile', 0, false);
        for (var k = 0; k < 4; k++) {
            var hp = (p + k * 0.25) % 1;
            heart(self.c, 30 + k * 28, 70 - hp * 60, 1 + hp * 0.6, BRIGHT[k % BRIGHT.length]);
        }
        Draw.label(self.c, { pt: 'Hmmm!', en: 'Mmm!' }, 124);
    }, function () {
        self.later(300, function () {
            FeedSound.burp();
            self.animate(10, 60, function (p) {
                self.creature('o', 0, p < 0.5);
                Draw.label(self.c, 'Burp!', 124, '#FFD60A');
            }, function () {
                self.later(1200, function () {
                    self.level = 0;
                    self.refresh();
                });
            });
        });
    });
};

FeedKey.prototype.setActive = function (active) {
    if (this.level >= FULL) this.level = 0;
    BabyKey.prototype.setActive.call(this, active);
};
