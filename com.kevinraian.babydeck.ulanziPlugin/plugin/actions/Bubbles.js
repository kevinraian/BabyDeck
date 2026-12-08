// ==========================================
// 🫧 Bolhas de Sabão - bolhas sobem devagar pelas teclas.
// Tocar numa bolha: "plop!" e respingos. Tocar numa tecla vazia: saem bolhas novas.
// Um ticker global anima só as teclas que têm bolhas (economiza envio de imagens).
// ==========================================
var Bubbles = {
    ticker: null,
    spawner: null,
    TICK: 90,          // ms por quadro
    MAX_GLOBAL: 4      // no máximo 4 bolhas no deck ao mesmo tempo (fica calmo)
};

function allBubbleKeys() {
    return Object.keys(Baby.keys).map(function (k) { return Baby.keys[k]; })
        .filter(function (k) { return k instanceof BubbleKey && k.allowSend; });
}

// Os timers só existem enquanto há tecla de bolhas visível, e NUNCA tocam som:
// som só sai de um toque da criança (senão "vaza" quando a página do deck muda).
function startBubbles() {
    if (Bubbles.ticker) return;
    Bubbles.ticker = setInterval(function () {
        var keys = allBubbleKeys();
        if (!keys.length) { stopBubbles(); return; }
        keys.forEach(function (k) { k.tick(); });
    }, Bubbles.TICK);
    // de tempos em tempos uma bolha nasce (em silêncio) numa tecla aleatória
    Bubbles.spawner = setInterval(function () {
        var keys = allBubbleKeys();
        if (!keys.length) { stopBubbles(); return; }
        var total = keys.reduce(function (n, k) { return n + k.bubbles.length; }, 0);
        if (total >= Bubbles.MAX_GLOBAL) return;
        keys[Math.floor(Math.random() * keys.length)].spawn(true);
    }, 1700);
}

function stopBubbles() {
    clearInterval(Bubbles.ticker); clearInterval(Bubbles.spawner);
    Bubbles.ticker = Bubbles.spawner = null;
}

var BUBBLE_HUES = [190, 280, 330, 50, 140];
var WAND_Y = 98; // centro do aro da varinha

function BubbleKey(context) {
    BabyKey.call(this, context);
    this.bubbles = [];
    this.drops = [];
    this.dirty = true;
    startBubbles();
    this.refresh();
}
inherit(BubbleKey);

BubbleKey.prototype.spawn = function (quiet) {
    // nasce no aro da varinha, pequenininha, e cresce enquanto sobe
    this.bubbles.push({
        x: 72 + (Math.random() - 0.5) * 16, y: WAND_Y, r: 4, rMax: 18 + Math.random() * 14,
        vy: 4.5 + Math.random() * 2.5, ph: Math.random() * 6, hue: BUBBLE_HUES[Math.floor(Math.random() * BUBBLE_HUES.length)]
    });
    this.busy = true;
    if (!quiet) Sound.play([{ f0: 300, f1: 650, dur: 0.09, type: 'sine', gain: 0.18 }]);
};

BubbleKey.prototype.tick = function () {
    if (!this.bubbles.length && !this.drops.length) {
        if (this.dirty) { this.dirty = false; this.busy = false; this.drawIdle(0); this.send(); }
        return;
    }
    this.bubbles.forEach(function (b) {
        if (b.r < b.rMax) { b.r = Math.min(b.rMax, b.r + 4); b.y -= 1; }  // enchendo no aro
        else b.y -= b.vy;
        b.ph += 0.25;
    });
    this.bubbles = this.bubbles.filter(function (b) { return b.y + b.r > -4; });
    this.drops.forEach(function (d) { d.x += d.vx; d.y += d.vy; d.vy += 0.8; d.life--; });
    this.drops = this.drops.filter(function (d) { return d.life > 0; });
    this.dirty = true;
    this.draw();
    this.send();
};

BubbleKey.prototype.background = function () {
    var c = this.c;
    Draw.bg(c, '#E3F6FF');
    // gramadinho
    c.fillStyle = '#A7E8A0';
    c.beginPath(); c.ellipse(72, 150, 90, 26, 0, 0, Math.PI * 2); c.fill();
};

BubbleKey.prototype.bubble = function (b) {
    var c = this.c;
    var x = b.x + Math.sin(b.ph) * 6;
    var g = c.createRadialGradient(x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, x, b.y, b.r);
    g.addColorStop(0, 'rgba(255,255,255,0.15)');
    g.addColorStop(0.75, 'hsla(' + b.hue + ',90%,75%,0.25)');
    g.addColorStop(1, 'hsla(' + (b.hue + 60) + ',90%,60%,0.7)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, b.y, b.r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'hsla(' + b.hue + ',80%,55%,0.8)';
    c.lineWidth = 2;
    c.stroke();
    // reflexo
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(x, b.y, b.r * 0.7, Math.PI * 1.15, Math.PI * 1.45); c.stroke();
};

BubbleKey.prototype.wand = function (w) {
    var c = this.c;
    c.save();
    c.translate(72, WAND_Y);
    c.rotate((w || 0) * 0.25);
    // cabinho reto para baixo
    c.strokeStyle = '#9D4EDD'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 48); c.stroke();
    // película de sabão furta-cor dentro do aro
    var g = c.createLinearGradient(-20, -20, 20, 20);
    g.addColorStop(0, 'rgba(255,160,220,0.55)');
    g.addColorStop(0.5, 'rgba(160,220,255,0.55)');
    g.addColorStop(1, 'rgba(200,255,170,0.55)');
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fill();
    // aro
    c.lineWidth = 6;
    c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.stroke();
    c.restore();
};

BubbleKey.prototype.draw = function (w) {
    var c = this.c, self = this;
    this.background();
    this.wand(w);
    this.bubbles.forEach(function (b) { self.bubble(b); });
    this.drops.forEach(function (d) {
        c.fillStyle = 'hsla(' + d.hue + ',85%,65%,' + Math.min(1, d.life / 4) + ')';
        c.beginPath(); c.arc(d.x, d.y, 4, 0, Math.PI * 2); c.fill();
    });
};

// sem bolhas: varinha + duas bolhinhas paradas (convite para tocar)
BubbleKey.prototype.drawIdle = function (w) {
    this.draw(w);
    if (this.bubbles.length || this.drops.length) return;
    var self = this;
    [{ x: 104, y: 52, r: 11, ph: 0, hue: 300 }, { x: 40, y: 40, r: 8, ph: 1.5, hue: 190 }].forEach(function (b) {
        b.y -= Math.abs(w || 0) * 6;
        self.bubble(b);
    });
};

BubbleKey.prototype.onPress = function () {
    startBubbles();
    if (!this.bubbles.length) {
        // tecla vazia: sopra duas bolhas novas, "blub blub"
        this.spawn();
        var self = this;
        setTimeout(function () { self.spawn(); }, 180);
        return;
    }
    // estoura a bolha mais visível (a mais baixa) com "plop!"
    var b = this.bubbles.reduce(function (a, x) { return x.y > a.y ? x : a; });
    this.bubbles.splice(this.bubbles.indexOf(b), 1);
    var x = b.x + Math.sin(b.ph) * 6;
    for (var i = 0; i < 8; i++) {
        var a = (Math.PI * 2 / 8) * i;
        this.drops.push({ x: x, y: b.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5 - 2, life: 7, hue: b.hue });
    }
    Sound.play([{ f0: 1100, f1: 350, dur: 0.07, type: 'sine', gain: 0.45 }]);
    Sound.noise(0.05, 3000, 0.25);
    this.busy = true;
};

// "chamadinha": em vez de mexer, solta uma bolha em silêncio
BubbleKey.prototype.wiggle = function () { this.spawn(true); };

BubbleKey.prototype.setActive = function (active) {
    BabyKey.prototype.setActive.call(this, active);
    if (!this.allowSend) { this.bubbles = []; this.drops = []; }  // saiu da tela: esvazia
    else startBubbles();
    this.busy = this.bubbles.length > 0;
    this.dirty = true;
};

BubbleKey.prototype.destroy = function () {
    BabyKey.prototype.destroy.call(this);
    if (!allBubbleKeys().length) stopBubbles();
};
