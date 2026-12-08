// Bebê Deck - "receitas" de voz dos bichos (síntese de formantes, ver sound.js)
// Formantes [F1, F2, F3] das vogais (Hz). Bicho pequeno: scale > 1; grande: < 1.
var V = {
    A: [800, 1250, 2600],
    E: [500, 1800, 2500],
    I: [300, 2300, 3000],
    O: [500, 850, 2500],
    U: [330, 750, 2400],
    M: [250, 1100, 2400]   // som nasal ("mmm")
};

function shift(calls, dt) { // repete chamadas com atraso
    return calls.map(function (c) { var n = {}; for (var k in c) n[k] = c[k]; n.t = (c.t || 0) + dt; return n; });
}

var VOICES = {};

// 🐶 "Au au": dois latidos curtos, ataque forte e bastante ar
VOICES.dog = (function () {
    var bark = { dur: 0.17, f0: [[0, 380], [0.25, 540], [1, 290]],
        formants: [[0, V.A], [0.5, V.A], [1, V.U]], scale: 1.05,
        noise: 0.35, rough: [45, 0.3], env: [[0, 0], [0.05, 1], [0.5, 0.8], [1, 0]] };
    var bark2 = Object.assign({}, bark, { t: 0.3, f0: [[0, 360], [0.25, 500], [1, 270]] });
    return [bark, bark2];
})();

// 🐱 "Miau": começa nasal (m), abre em "i-a" e fecha em "u", com sobe-e-desce de tom
VOICES.cat = [{ dur: 0.8, f0: [[0, 430], [0.3, 720], [0.6, 660], [1, 380]],
    formants: [[0, V.M], [0.15, V.I], [0.45, V.A], [0.8, V.U], [1, V.U]], scale: 1.35,
    noise: 0.08, vib: [6, 12], env: [[0, 0], [0.12, 0.45], [0.3, 1], [0.75, 0.8], [1, 0]] }];

// 🐮 "Muuu": grave, longo, nasal no começo, com leve aspereza
VOICES.cow = [{ dur: 1.3, f0: [[0, 120], [0.15, 150], [0.7, 140], [1, 95]],
    formants: [[0, V.M], [0.25, V.U], [0.6, V.O], [1, V.U]], scale: 0.75,
    noise: 0.12, vib: [4, 3], rough: [11, 0.15],
    env: [[0, 0], [0.15, 0.6], [0.3, 1], [0.8, 0.85], [1, 0]] }];

// 🐤 "Piu piu piu": pios agudos quase puros, que sobem e caem rápido
VOICES.chick = (function () {
    var peep = { dur: 0.13, wave: 'triangle', f0: [[0, 2900], [0.3, 3700], [1, 2600]],
        formants: null, env: [[0, 0], [0.15, 1], [0.7, 0.7], [1, 0]] };
    return [peep].concat(shift([peep], 0.2), shift([peep], 0.4));
})();

// 🐸 "Croac": tom grave picotado (pulsos) - modulação quadrada quase total
VOICES.frog = [
    { dur: 0.32, f0: [[0, 95], [1, 85]], formants: [[0, [400, 1100, 2400]], [1, [300, 900, 2300]]],
      noise: 0.2, rough: [28, 0.95, 'square'], env: [[0, 0], [0.1, 1], [0.8, 0.8], [1, 0]] },
    { t: 0.42, dur: 0.22, f0: [[0, 100], [1, 88]], formants: [[0, V.O], [1, V.A]],
      noise: 0.2, rough: [32, 0.95, 'square'], env: [[0, 0], [0.1, 1], [0.8, 0.8], [1, 0]] }
];

// 🐷 "Oinc oinc": grunhido nasal com muita aspereza
VOICES.pig = (function () {
    var oink = { dur: 0.28, f0: [[0, 240], [0.3, 260], [1, 180]],
        formants: [[0, V.M], [0.4, V.O], [1, [300, 1900, 2600]]], scale: 1.1,
        noise: 0.35, rough: [38, 0.7], env: [[0, 0], [0.1, 1], [0.7, 0.8], [1, 0]] };
    return [oink].concat(shift([oink], 0.38));
})();

// 🐑 "Mééé": balido com tremolo forte (o "tremido" típico da ovelha)
VOICES.sheep = [{ dur: 0.9, f0: [[0, 330], [0.2, 360], [1, 300]],
    formants: [[0, V.M], [0.12, V.E], [0.6, [650, 1500, 2600]], [1, V.A]], scale: 1.15,
    noise: 0.12, vib: [9.5, 25], rough: [9.5, 0.5],
    env: [[0, 0], [0.1, 1], [0.8, 0.8], [1, 0]] }];

// 🦁 Rugido: grave, longo, muito ar e aspereza, "a" que fecha em "o"
VOICES.lion = [{ dur: 1.3, f0: [[0, 90], [0.3, 170], [0.6, 150], [1, 70]],
    formants: [[0, V.O], [0.3, V.A], [0.7, V.A], [1, V.O]], scale: 0.7,
    noise: 0.55, rough: [23, 0.6], env: [[0, 0], [0.2, 1], [0.6, 0.9], [1, 0]] }];

// 🐘 Trombeta: agudo e metálico, com vibrato
VOICES.elephant = [{ dur: 0.95, f0: [[0, 380], [0.2, 560], [0.7, 600], [1, 480]],
    formants: [[0, [900, 2000, 3200]], [1, [1000, 2200, 3300]]],
    noise: 0.25, vib: [7, 15], rough: [60, 0.25], env: [[0, 0], [0.08, 1], [0.8, 0.9], [1, 0]] }];

// 🐵 "Uh uh ah ah": quatro "hoots" subindo de tom
VOICES.monkey = [350, 420, 500, 600].map(function (f, i) {
    var vow = i < 2 ? V.U : V.A;
    return { t: i * 0.2, dur: 0.14, f0: [[0, f], [0.5, f * 1.35], [1, f * 1.1]],
        formants: [[0, V.U], [1, vow]], scale: 1.2, noise: 0.1,
        env: [[0, 0], [0.15, 1], [0.7, 0.8], [1, 0]] };
});

// 🦆 "Quá quá": anasalado e "zumbido" (aspereza rápida)
VOICES.duck = (function () {
    var quack = { dur: 0.2, f0: [[0, 300], [0.3, 320], [1, 250]],
        formants: [[0, [600, 1500, 2700]], [0.5, [700, 1300, 2600]], [1, [500, 1200, 2500]]],
        noise: 0.3, rough: [70, 0.8], env: [[0, 0], [0.06, 1], [0.7, 0.8], [1, 0]] };
    return [quack].concat(shift([quack], 0.28));
})();
