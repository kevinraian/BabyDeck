// ==========================================
// 🚗 Veículos - aperta, o veículo faz o barulho dele, sai andando e chega outro
// ==========================================

// motores "falados" pelo motor de formantes (ver sound.js / voices.js)
var VEHICLE_VOICES = {
    tractor: [{ dur: 1.0, f0: [[0, 55], [0.4, 68], [1, 55]], formants: [[0, [300, 800, 2000]], [1, [300, 800, 2000]]],
        rough: [11, 0.95, 'square'], noise: 0.35, env: [[0, 0], [0.08, 1], [0.85, 0.9], [1, 0]] }],
    ship: [{ dur: 1.25, f0: [[0, 110], [1, 104]], formants: [[0, [420, 900, 2400]], [1, [420, 900, 2400]]], scale: 0.8,
        noise: 0.08, env: [[0, 0], [0.1, 1], [0.85, 1], [1, 0]] }]
};

var VEHICLE_SOUNDS = {
    // buzina de dois tons, duas vezes: "bi-bi!"
    car: function () {
        [415, 523].forEach(function (f) {
            Sound.play([{ f0: f, dur: 0.15, type: 'square', lp: 1800, gain: 0.18, gap: 0.08 },
                        { f0: f, dur: 0.22, type: 'square', lp: 1800, gain: 0.18 }]);
        });
    },
    // apito a vapor (acorde de 3 notas + sopro): "piu-íí!"
    train: function () {
        [700, 880, 1050].forEach(function (f) {
            Sound.play([{ f0: f, dur: 0.22, type: 'sine', gain: 0.22, gap: 0.08 },
                        { f0: f, f1: f * 1.04, dur: 0.6, type: 'sine', vib: 6, vibRate: 6, gain: 0.22 }]);
        });
        Sound.noise(0.25, 2500, 0.2, { decay: false });
        Sound.noise(0.6, 2500, 0.2, { decay: false, delay: 0.3 });
    },
    // sirene subindo e descendo: "uiu uiu"
    siren: function () {
        Sound.play([{ f0: 650, f1: 1250, dur: 0.4, type: 'triangle', gain: 0.3 },
                    { f0: 1250, f1: 650, dur: 0.4, type: 'triangle', gain: 0.3 },
                    { f0: 650, f1: 1250, dur: 0.4, type: 'triangle', gain: 0.3 },
                    { f0: 1250, f1: 650, dur: 0.4, type: 'triangle', gain: 0.3 }]);
    },
    // avião: turbina (ruído grave que vai abrindo) + ronco subindo
    plane: function () {
        Sound.noise(1.3, 300, 0.9, { type: 'lowpass', f1: 3000, q: 1.5, decay: false });
        Sound.play([{ f0: 90, f1: 170, dur: 1.2, type: 'sawtooth', lp: 500, gain: 0.25 }]);
    },
    tractor: function () { Sound.animal(VEHICLE_VOICES.tractor); },
    // campainha de bicicleta: "trim trim!"
    bike: function () {
        var ring = [[1, 0.4, 0.5], [2.76, 0.2, 0.3], [5.4, 0.08, 0.15]];
        [0, 0.09, 0.4, 0.49].forEach(function (d) { Sound.bell(2100, { delay: d, ratios: ring }); });
    },
    ship: function () { Sound.animal(VEHICLE_VOICES.ship); },
    // sino do caminhão de bombeiro: "blém blém blém"
    firetruck: function () {
        var clang = [[1, 0.45, 1.0], [2.4, 0.25, 0.5], [3.9, 0.12, 0.3], [6.1, 0.05, 0.15]];
        [0, 0.28, 0.56].forEach(function (d) { Sound.bell(950, { delay: d, ratios: clang }); });
    }
};

// Sons REAIS (sounds/v<nome>.wav, suavizados: corte curto, agudos abafados, compressão leve).
// Volume mais baixo que o dos bichos; sirene/navio/apito ainda mais baixos.
var VEHICLE_REAL_VOL = { car: 0.3, train: 0.22, siren: 0.2, plane: 0.32, tractor: 0.35, bike: 0.28, ship: 0.22, firetruck: 0.25 };

function vehicleSound(snd) {
    Sound.realPlay('v' + snd, VEHICLE_SOUNDS[snd], VEHICLE_REAL_VOL[snd]);
}

var VEHICLES = [
    { e: '🚗', name: { pt: 'Bi-bi!', en: 'Beep beep!' },     bg: '#CDEBFF', snd: 'car' },
    { e: '🚂', name: { pt: 'Piuí!', en: 'Choo choo!' },      bg: '#FFE0CC', snd: 'train' },
    { e: '🚑', name: { pt: 'Uiu uiu!', en: 'Wee-woo!' },   bg: '#FFD6E0', snd: 'siren' },
    { e: '✈️', name: { pt: 'Vruuum!', en: 'Vroom!' },    bg: '#D6EEFF', snd: 'plane' },
    { e: '🚜', name: { pt: 'Brum brum!', en: 'Chug chug!' }, bg: '#D7F9D0', snd: 'tractor' },
    { e: '🚲', name: { pt: 'Trim trim!', en: 'Ring ring!' }, bg: '#FFF1B8', snd: 'bike' },
    { e: '🚢', name: { pt: 'Fóóón!', en: 'Hoooonk!' },     bg: '#E5D9FF', snd: 'ship' },
    { e: '🚒', name: { pt: 'Blém blém!', en: 'Ding ding!' }, bg: '#FFE9A8', snd: 'firetruck' }
];

// pré-renderiza os motores "falados"
setTimeout(function () {
    Sound.preload([VEHICLE_VOICES.tractor, VEHICLE_VOICES.ship]);   // reserva (se faltar arquivo)
    Sound.preloadReal(VEHICLES.map(function (v) { return 'v' + v.snd; }));
}, 400);

function VehicleKey(context) {
    BabyKey.call(this, context);
    this.idx = (Baby.vehicleCount = (Baby.vehicleCount || 0) + 1) * 3 % VEHICLES.length;
    this.refresh();
}
inherit(VehicleKey);

VehicleKey.prototype.scene = function (v) {
    var c = this.c;
    Draw.bg(c, v.bg);
    // estradinha
    c.fillStyle = '#9AA5B1';
    c.fillRect(4, 104, 136, 24);
    c.fillStyle = '#fff';
    for (var x = 10; x < 140; x += 28) c.fillRect(x, 114, 14, 4);
};

VehicleKey.prototype.drawIdle = function (w) {
    var v = VEHICLES[this.idx];
    this.scene(v);
    Draw.emoji(this.c, v.e, 72 + (w || 0) * 4, 74 - Math.abs(w || 0) * 5, 80, (w || 0) * 0.1);
};

VehicleKey.prototype.onPress = function () {
    var self = this;
    if (this.busy) this.idx = (this.idx + 1) % VEHICLES.length;
    var v = VEHICLES[this.idx];
    vehicleSound(v.snd);

    // 1) treme no lugar (ligando o motor)  2) sai andando para a esquerda soltando fumacinha
    this.animate(18, 55, function (p, i) {
        var c = self.c;
        self.scene(v);
        var x = 72, y = 74;
        if (i < 5) { x += (i % 2 ? 3 : -3); y += (i % 2 ? -2 : 1); }
        else {
            var q = (i - 5) / 12;
            x = 72 - q * q * 150;
            // fumacinha
            c.fillStyle = 'rgba(255,255,255,0.85)';
            for (var k = 0; k < 3; k++) {
                var px = x + 46 + k * 16, r = 5 + k * 3 + q * 4;
                c.beginPath(); c.arc(px, 92 - k * 4 - q * 6, r, 0, Math.PI * 2); c.fill();
            }
            // linhas de velocidade
            c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; c.lineCap = 'round';
            [56, 72, 88].forEach(function (yy, k) {
                c.beginPath(); c.moveTo(x + 50 + k * 6, yy); c.lineTo(x + 74 + k * 10, yy); c.stroke();
            });
        }
        Draw.emoji(c, v.e, x, y, 80);
        Draw.label(c, v.name, 24);
    }, function () {
        self.later(250, function () { self.arrive(); });
    });
};

// o próximo veículo chega pela direita
VehicleKey.prototype.arrive = function () {
    var self = this;
    this.idx = (this.idx + 1) % VEHICLES.length;
    var v = VEHICLES[this.idx];
    this.animate(8, 50, function (p) {
        self.scene(v);
        Draw.emoji(self.c, v.e, 72 + (1 - easeOut(p)) * 120, 74, 80);
    }, function () { self.refresh(); });
};
