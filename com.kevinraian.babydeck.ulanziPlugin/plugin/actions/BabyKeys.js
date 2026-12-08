// Bebê Deck - lógica das teclas
// Filosofia: não existe erro nem tempo-limite. Todo toque gera cor, movimento e som.

var BRIGHT = ['#FF4D6D', '#FFD60A', '#4CC9F0', '#80ED99', '#B388FF', '#FF9F1C'];

var ANIMALS = [
    { e: '🐶', name: { pt: 'Au au!', en: 'Woof woof!' },   bg: '#FFD6E0', voice: VOICES.dog, id: 'dog' },
    { e: '🐱', name: { pt: 'Miau!', en: 'Meow!' },    bg: '#FFF1B8', voice: VOICES.cat, id: 'cat' },
    { e: '🐮', name: { pt: 'Muu!', en: 'Moo!' },     bg: '#D7F9D0', voice: VOICES.cow, id: 'cow' },
    { e: '🐤', name: { pt: 'Piu piu!', en: 'Peep peep!' }, bg: '#CDEBFF', voice: VOICES.chick, id: 'chick' },
    { e: '🐸', name: { pt: 'Croac!', en: 'Ribbit!' },   bg: '#E5D9FF', voice: VOICES.frog, id: 'frog' },
    { e: '🐷', name: { pt: 'Oinc!', en: 'Oink!' },    bg: '#FFE0CC', voice: VOICES.pig, id: 'pig' },
    { e: '🐑', name: { pt: 'Méé!', en: 'Baa!' },     bg: '#D6F5F5', voice: VOICES.sheep, id: 'sheep' },
    { e: '🦁', name: { pt: 'Roar!', en: 'Roar!' },    bg: '#FFE9A8', voice: VOICES.lion, id: 'lion' },
    { e: '🐘', name: { pt: 'Fuuu!', en: 'Toot!' },    bg: '#E2E2F0', voice: VOICES.elephant, id: 'elephant' },
    { e: '🐵', name: { pt: 'Uh uh!', en: 'Ooh ooh!' },   bg: '#F5E1C8', voice: VOICES.monkey, id: 'monkey' },
    { e: '🦆', name: { pt: 'Quá quá!', en: 'Quack!' }, bg: '#FFF6CC', voice: VOICES.duck, id: 'duck' }
];

// renderiza as vozes logo no início, para o 1º toque já sair na hora
setTimeout(function () { Sound.preload(ANIMALS.map(function (a) { return a.voice; })); }, 300);

// Faz o bicho "falar": gravação real (teclas "som real") ou voz sintetizada
function speak(animal, realSound) {
    if (realSound) Sound.realAnimal(animal.id, animal.voice);
    else Sound.animal(animal.voice);
}

// Estado global compartilhado por todas as teclas
var Baby = {
    keys: {},          // context -> instância
    lastPress: 0,
    attractTimer: null,
    noteCount: 0,
    animalCount: 0
};

// "Chamadinha": de tempos em tempos uma tecla mexe para chamar a atenção do bebê
function startAttract() {
    if (Baby.attractTimer) return;
    Baby.attractTimer = setInterval(function () {
        if (Date.now() - Baby.lastPress < 4000) return;
        var list = Object.keys(Baby.keys).map(function (k) { return Baby.keys[k]; })
            .filter(function (k) { return k.allowSend && !k.busy; });
        if (!list.length) return;
        list[Math.floor(Math.random() * list.length)].wiggle();
    }, 5000);
}

function easeOut(p) { return 1 - Math.pow(1 - p, 3); }

// ==========================================
// Base
// ==========================================
function BabyKey(context) {
    this.context = context;
    this.allowSend = true;
    this.busy = false;
    this.token = 0;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 144;
    this.canvas.height = 144;
    this.c = this.canvas.getContext('2d');
    Baby.keys[context] = this;
    startAttract();
}

BabyKey.prototype.send = function () {
    if (!this.allowSend) return;
    $UD.setBaseDataIcon(this.context, this.canvas.toDataURL('image/png'), '');
};

// Roda uma animação de n quadros; um toque novo cancela a anterior (token)
BabyKey.prototype.animate = function (n, ms, frameFn, done) {
    var self = this;
    var my = ++this.token;
    var i = 0;
    this.busy = true;
    (function step() {
        if (my !== self.token) return;
        frameFn(i / (n - 1), i);
        self.send();
        i++;
        if (i < n) setTimeout(step, ms);
        else {
            self.busy = false;
            if (done) done(my);
        }
    })();
};

BabyKey.prototype.later = function (ms, fn) {
    var self = this;
    var my = this.token;
    this.busy = true;
    setTimeout(function () {
        if (my !== self.token) return;
        self.busy = false;
        fn();
    }, ms);
};

BabyKey.prototype.press = function () {
    Baby.lastPress = Date.now();
    this.onPress();
};

BabyKey.prototype.wiggle = function () {
    var self = this;
    this.animate(10, 60, function (p) {
        self.drawIdle(Math.sin(p * Math.PI * 4) * (1 - p));
    });
};

BabyKey.prototype.setActive = function (active) {
    this.allowSend = (active && active.toString() === 'true');
    if (this.allowSend) {
        this.token++;
        this.busy = false;
        this.drawIdle(0);
        this.send();
    }
};

BabyKey.prototype.refresh = function () {
    if (this.busy) return;
    this.drawIdle(0);
    this.send();
};

BabyKey.prototype.destroy = function () {
    this.token++;
    delete Baby.keys[this.context];
};

function inherit(Child) {
    Child.prototype = Object.create(BabyKey.prototype);
    Child.prototype.constructor = Child;
}

// ==========================================
// 🐶 Bichinho - pula, faz o som e troca de bicho
// ==========================================
function AnimalKey(context) {
    BabyKey.call(this, context);
    // cada tecla começa num bicho diferente
    this.idx = (Baby.animalCount++ * 3) % ANIMALS.length;
    this.refresh();
}
inherit(AnimalKey);

AnimalKey.prototype.drawIdle = function (w) {
    var a = ANIMALS[this.idx];
    Draw.bg(this.c, a.bg);
    Draw.emoji(this.c, a.e, 72, 72 + Math.abs(w) * -6, 92, w * 0.25);
};

AnimalKey.prototype.onPress = function () {
    var self = this;
    // tocou de novo no meio da animação? já vai para o próximo bicho
    if (this.busy) this.idx = (this.idx + 1) % ANIMALS.length;
    var a = ANIMALS[this.idx];
    var flash = BRIGHT[Math.floor(Math.random() * BRIGHT.length)];
    speak(a, this.realSound);

    this.animate(14, 55, function (p) {
        var c = self.c;
        Draw.bg(c, flash);
        Draw.burst(c, easeOut(p), BRIGHT);
        var jump = Math.sin(Math.PI * Math.min(1, p * 1.4)) * 20;
        var size = 92 + Math.sin(Math.PI * p) * 16;
        Draw.emoji(c, a.e, 72, 64 - jump, size, Math.sin(p * Math.PI * 3) * 0.15);
        Draw.label(c, a.name, 124);
    }, function () {
        self.later(700, function () {
            self.idx = (self.idx + 1) % ANIMALS.length;
            self.refresh();
        });
    });
};

// ==========================================
// 🙈 Esconde-Esconde - "Cadê?" ... "Achou!"
// ==========================================
function PeekabooKey(context) {
    BabyKey.call(this, context);
    this.animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    this.open = false;
    this.refresh();
}
inherit(PeekabooKey);

PeekabooKey.prototype.drawScene = function (openP, w) {
    var c = this.c;
    Draw.bg(c, '#FFF3B0');
    Draw.emoji(c, this.animal.e, 72, 68, 92);

    // cortinas
    var off = easeOut(openP) * 68;
    c.save();
    Draw.roundRect(c, 4, 4, 136, 136, 26);
    c.clip();
    this.curtain(4 - off, w);
    this.curtain(72 + off, -w);
    // bandô em cima
    c.fillStyle = '#C9184A';
    c.fillRect(0, 0, 144, 18);
    for (var x = 8; x < 144; x += 16) {
        c.beginPath();
        c.arc(x, 18, 8, 0, Math.PI);
        c.fill();
    }
    c.restore();

    if (openP === 0) {
        Draw.emoji(c, '👀', 72 + w * 8, 64, 34);
        Draw.label(c, { pt: 'Cadê?', en: 'Peekaboo?' }, 120);
    }
};

PeekabooKey.prototype.curtain = function (x, w) {
    var c = this.c;
    c.fillStyle = '#FF5D8F';
    c.fillRect(x, 0, 68, 144);
    // dobras
    c.fillStyle = 'rgba(0,0,0,0.12)';
    for (var i = 0; i < 4; i++) c.fillRect(x + 6 + i * 16 + w * 2, 0, 6, 144);
    // bolinhas
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (var yy = 30; yy < 144; yy += 26) {
        for (var xx = 0; xx < 3; xx++) {
            c.beginPath();
            c.arc(x + 12 + xx * 22 + ((yy / 26) % 2) * 10, yy, 4, 0, Math.PI * 2);
            c.fill();
        }
    }
};

PeekabooKey.prototype.drawIdle = function (w) {
    this.drawScene(this.open ? 1 : 0, w || 0);
};

PeekabooKey.prototype.onPress = function () {
    var self = this;
    if (this.open) {
        // já aberto: comemora de novo
        speak(this.animal, this.realSound);
        return this.celebrate();
    }
    Sound.whoosh();
    this.animate(7, 45, function (p) {
        self.drawScene(p, 0);
    }, function () {
        self.open = true;
        Sound.tada();
        setTimeout(function () { speak(self.animal, self.realSound); }, 650);
        self.celebrate();
    });
};

PeekabooKey.prototype.celebrate = function () {
    var self = this;
    var a = this.animal;
    this.animate(16, 55, function (p) {
        var c = self.c;
        Draw.bg(c, '#FFF3B0');
        Draw.burst(c, easeOut(p), BRIGHT);
        Draw.emoji(c, a.e, 72, 62 - Math.sin(Math.PI * p) * 10, 88 + Math.sin(Math.PI * p) * 14);
        Draw.label(c, { pt: 'Achou!', en: 'Found you!' }, 124, '#FFD60A');
    }, function () {
        self.later(1500, function () { self.close(); });
    });
};

PeekabooKey.prototype.close = function () {
    var self = this;
    this.animate(7, 50, function (p) {
        self.drawScene(1 - p, 0);
    }, function () {
        self.open = false;
        // escolhe outro bichinho escondido
        var next;
        do { next = ANIMALS[Math.floor(Math.random() * ANIMALS.length)]; } while (next === self.animal);
        self.animal = next;
        self.refresh();
    });
};

// ==========================================
// 🎵 Notinha - cada tecla uma cor e uma nota (escala pentatônica)
// ==========================================
var NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
var NOTE_COLORS = ['#FF595E', '#FF924C', '#FFCA3A', '#8AC926', '#2EC4B6', '#1982C4', '#4361EE', '#9D4EDD'];

function NoteKey(context) {
    BabyKey.call(this, context);
    this.n = Baby.noteCount++ % NOTES.length;
    this.refresh();
}
inherit(NoteKey);

NoteKey.prototype.face = function (happy, dy, w) {
    var c = this.c;
    var y = 62 + (dy || 0);
    var ex = (w || 0) * 6;
    if (happy) {
        // olhinhos fechados ^ ^ e boca aberta
        c.strokeStyle = '#3A0CA3';
        c.lineWidth = 6;
        c.lineCap = 'round';
        [50, 94].forEach(function (x) {
            c.beginPath();
            c.moveTo(x - 10, y + 4); c.lineTo(x, y - 6); c.lineTo(x + 10, y + 4);
            c.stroke();
        });
        c.fillStyle = '#3A0CA3';
        c.beginPath();
        c.arc(72, y + 28, 16, 0, Math.PI);
        c.fill();
        c.fillStyle = '#FF8FAB';
        c.beginPath();
        c.arc(72, y + 36, 8, 0, Math.PI);
        c.fill();
    } else {
        [50, 94].forEach(function (x) {
            c.fillStyle = '#fff';
            c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#222';
            c.beginPath(); c.arc(x + 3 + ex, y + 2, 7, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#fff';
            c.beginPath(); c.arc(x + 5 + ex, y - 1, 2.5, 0, Math.PI * 2); c.fill();
        });
        c.strokeStyle = '#222';
        c.lineWidth = 5;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(72, y + 20, 16, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
    }
    // bochechas
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.arc(34, y + 24, 9, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(110, y + 24, 9, 0, Math.PI * 2); c.fill();
};

NoteKey.prototype.drawIdle = function (w) {
    Draw.bg(this.c, NOTE_COLORS[this.n]);
    this.face(false, Math.abs(w || 0) * -6, w);
};

NoteKey.prototype.onPress = function () {
    var self = this;
    var color = NOTE_COLORS[this.n];
    Sound.note(NOTES[this.n]);
    this.animate(12, 50, function (p) {
        var c = self.c;
        Draw.bg(c, p < 0.15 ? '#FFFFFF' : color);
        // ondas sonoras
        c.strokeStyle = 'rgba(255,255,255,' + (1 - p) + ')';
        c.lineWidth = 5;
        c.beginPath(); c.arc(72, 72, 20 + p * 60, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(72, 72, 5 + p * 40, 0, Math.PI * 2); c.stroke();
        self.face(true, -Math.sin(Math.PI * p) * 8);
        Draw.emoji(c, '🎵', 112, 34 - p * 24, 30, Math.sin(p * 8) * 0.3);
    }, function () {
        self.refresh();
    });
};

// ==========================================
// Versões "som real": mesmas teclas, mas tocam gravações de verdade
// ==========================================
function AnimalRealKey(context) {
    this.realSound = true;
    AnimalKey.call(this, context);
}
AnimalRealKey.prototype = Object.create(AnimalKey.prototype);
AnimalRealKey.prototype.constructor = AnimalRealKey;

function PeekabooRealKey(context) {
    this.realSound = true;
    PeekabooKey.call(this, context);
}
PeekabooRealKey.prototype = Object.create(PeekabooKey.prototype);
PeekabooRealKey.prototype.constructor = PeekabooRealKey;

// carrega as gravações já no início
setTimeout(function () { Sound.preloadReal(ANIMALS.map(function (a) { return a.id; })); }, 300);
