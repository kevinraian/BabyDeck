// Bebê Deck - helpers de desenho (canvas 144x144)
// ---- Idioma: segue o idioma do Ulanzi Studio ($UD.language, ex.: "pt_BR" ou "en")
function isPT() {
    var l = (window.$UD && $UD.language) || navigator.language || 'en';
    return /^pt/i.test(l);
}
// Texto bilíngue: T({ pt: 'Oi', en: 'Hi' }) -> conforme o idioma; string simples passa direto
function T(s) {
    return (s && typeof s === 'object') ? (isPT() ? s.pt : s.en) : s;
}

var Draw = (function () {
    var EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

    function bg(c, color) {
        c.fillStyle = '#000';
        c.fillRect(0, 0, 144, 144);
        roundRect(c, 4, 4, 136, 136, 26);
        c.fillStyle = color;
        c.fill();
    }

    function roundRect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
    }

    function emoji(c, ch, x, y, size, angle) {
        c.save();
        c.translate(x, y);
        if (angle) c.rotate(angle);
        // emoji colorido também herda o alfa do fillStyle: garante 100% opaco
        c.fillStyle = '#000';
        c.font = size + 'px ' + EMOJI_FONT;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(ch, 0, size * 0.06);
        c.restore();
    }

    function label(c, text, y, color) {
        text = T(text);
        c.font = 'bold 24px "Arial Rounded MT Bold",Arial,sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.lineWidth = 6;
        c.strokeStyle = 'rgba(0,0,0,0.55)';
        c.strokeText(text, 72, y);
        c.fillStyle = color || '#fff';
        c.fillText(text, 72, y);
    }

    function star(c, x, y, r, color, rot) {
        c.save();
        c.translate(x, y);
        c.rotate(rot || 0);
        c.beginPath();
        for (var i = 0; i < 10; i++) {
            var rad = i % 2 === 0 ? r : r * 0.45;
            var a = (Math.PI / 5) * i - Math.PI / 2;
            c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        c.closePath();
        c.fillStyle = color;
        c.fill();
        c.restore();
    }

    // estrelinhas que explodem do centro (p = progresso 0..1)
    function burst(c, p, colors) {
        var n = 8;
        for (var i = 0; i < n; i++) {
            var a = (Math.PI * 2 / n) * i + 0.3;
            var d = 20 + p * 52;
            var r = 9 * (1 - p * 0.6);
            star(c, 72 + Math.cos(a) * d, 72 + Math.sin(a) * d, r, colors[i % colors.length], p * 3);
        }
    }

    return { bg: bg, roundRect: roundRect, emoji: emoji, label: label, star: star, burst: burst };
})();
