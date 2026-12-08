// Bebê Deck - sintetizador simples com Web Audio (sem arquivos de áudio)
var Sound = (function () {
    var ac = null;
    var master = null;
    var VOLUME = 0.35; // volume geral (0..1) - baixo de propósito, ouvidos de bebê!

    function ctx() {
        if (!ac) {
            var AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            ac = new AC();
            master = ac.createGain();
            master.gain.value = VOLUME;
            // compressor evita picos altos quando o bebê aperta tudo ao mesmo tempo
            var comp = ac.createDynamicsCompressor();
            master.connect(comp);
            comp.connect(ac.destination);
        }
        if (ac.state === 'suspended') ac.resume();
        return ac;
    }

    /**
     * Toca uma sequência de segmentos.
     * seg: { f0, f1, dur, type, vib, vibRate, gap, gain, lp }
     * delay: atraso opcional em segundos (para acordes e ritmos)
     */
    function play(segs, delay) {
        var a = ctx();
        if (!a) return;
        var t = a.currentTime + 0.01 + (delay || 0);
        for (var i = 0; i < segs.length; i++) {
            var s = segs[i];
            var dur = s.dur || 0.15;
            var osc = a.createOscillator();
            var g = a.createGain();
            osc.type = s.type || 'sine';
            osc.frequency.setValueAtTime(s.f0, t);
            if (s.f1) osc.frequency.exponentialRampToValueAtTime(s.f1, t + dur);

            var out = g;
            if (s.lp) {
                var lp = a.createBiquadFilter();
                lp.type = 'lowpass';
                lp.frequency.value = s.lp;
                g.connect(lp);
                out = lp;
            }
            out.connect(master);

            if (s.vib) {
                var lfo = a.createOscillator();
                var lg = a.createGain();
                lfo.frequency.value = s.vibRate || 7;
                lg.gain.value = s.vib;
                lfo.connect(lg);
                lg.connect(osc.frequency);
                lfo.start(t);
                lfo.stop(t + dur + 0.05);
            }

            var peak = s.gain || 0.6;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(peak, t + 0.015);
            g.gain.setValueAtTime(peak, t + dur * 0.6);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

            osc.connect(g);
            osc.start(t);
            osc.stop(t + dur + 0.05);
            t += dur + (s.gap || 0);
        }
    }

    // Nota tipo xilofone/marimba
    function note(freq) {
        var a = ctx();
        if (!a) return;
        var t = a.currentTime + 0.01;
        [[1, 'sine', 0.7], [4, 'sine', 0.12], [2, 'triangle', 0.15]].forEach(function (h) {
            var o = a.createOscillator();
            var g = a.createGain();
            o.type = h[1];
            o.frequency.value = freq * h[0];
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(h[2], t + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, t + (h[0] === 1 ? 1.1 : 0.35));
            o.connect(g);
            g.connect(master);
            o.start(t);
            o.stop(t + 1.2);
        });
    }

    // "Tcharã!" + risadinha
    function tada() {
        play([
            { f0: 523, dur: 0.09, type: 'triangle' },
            { f0: 659, dur: 0.09, type: 'triangle' },
            { f0: 784, dur: 0.09, type: 'triangle' },
            { f0: 1047, dur: 0.3, type: 'triangle', vib: 12, vibRate: 6 },
            { f0: 1400, f1: 1700, dur: 0.06, gap: 0.03, gain: 0.25 },
            { f0: 1400, f1: 1700, dur: 0.06, gap: 0.03, gain: 0.25 },
            { f0: 1400, f1: 1800, dur: 0.08, gain: 0.25 }
        ]);
    }

    function whoosh() {
        play([{ f0: 300, f1: 900, dur: 0.18, type: 'sine', gain: 0.2 }]);
    }

    // Ruído branco filtrado (base do "POP", motores, vento...)
    // opts: { type: 'bandpass'|'lowpass'|'highpass', f1: freq final (varredura), q, delay, decay: false = volume constante }
    function noise(dur, freq, gain, opts) {
        var a = ctx();
        if (!a) return;
        opts = opts || {};
        var len = Math.floor(a.sampleRate * dur);
        var buf = a.createBuffer(1, len, a.sampleRate);
        var d = buf.getChannelData(0);
        var decay = opts.decay !== false;
        for (var i = 0; i < len; i++) {
            var env = decay ? Math.pow(1 - i / len, 3) : Math.min(1, i / (len * 0.1), (len - i) / (len * 0.2));
            d[i] = (Math.random() * 2 - 1) * env;
        }
        var t = a.currentTime + 0.01 + (opts.delay || 0);
        var src = a.createBufferSource();
        src.buffer = buf;
        var fl = a.createBiquadFilter();
        fl.type = opts.type || 'bandpass';
        fl.frequency.setValueAtTime(freq, t);
        if (opts.f1) fl.frequency.exponentialRampToValueAtTime(opts.f1, t + dur);
        fl.Q.value = opts.q || 0.8;
        var g = a.createGain();
        g.gain.value = gain;
        src.connect(fl);
        fl.connect(g);
        g.connect(master);
        src.start(t);
    }

    // Sino / caixinha de música: parciais com decaimento longo (ratios inarmônicos = sino de metal)
    // opts: { delay, gain, len, ratios: [[razão, ganho, duração], ...] }
    function bell(freq, opts) {
        var a = ctx();
        if (!a) return;
        opts = opts || {};
        var t = a.currentTime + 0.01 + (opts.delay || 0);
        var vol = opts.gain || 1;
        var len = opts.len || 1.6;
        var parts = opts.ratios || [[1, 0.55, len], [2, 0.18, len * 0.4], [4.07, 0.07, len * 0.15]];
        parts.forEach(function (p) {
            var o = a.createOscillator();
            var g = a.createGain();
            o.type = 'sine';
            o.frequency.value = freq * p[0];
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(p[1] * vol, t + 0.003);
            g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
            o.connect(g);
            g.connect(master);
            o.start(t);
            o.stop(t + p[2] + 0.05);
        });
    }

    // Enchendo o balão: "fuuu" que sobe de tom a cada sopro (step 0..2)
    function inflate(step) {
        play([{ f0: 220 + step * 140, f1: 380 + step * 220, dur: 0.32, type: 'sawtooth', lp: 900 + step * 400, vib: 10, vibRate: 14, gain: 0.25 }]);
        noise(0.3, 1200 + step * 500, 0.25);
    }

    // POP! + "ê!" comemorativo
    function pop() {
        noise(0.18, 1800, 1.4);
        play([{ f0: 900, f1: 200, dur: 0.08, type: 'square', lp: 2000, gain: 0.3, gap: 0.12 },
              { f0: 784, dur: 0.1, type: 'triangle', gain: 0.4 },
              { f0: 1047, dur: 0.22, type: 'triangle', vib: 14, vibRate: 7, gain: 0.4 }]);
    }

    // Balão novo subindo: assobio "fiuuu"
    function rise() {
        play([{ f0: 500, f1: 1300, dur: 0.45, type: 'sine', vib: 18, vibRate: 9, gain: 0.25 }]);
    }

    // ==========================================================
    // Vozes de bichos: síntese de formantes
    //   fonte (tom "glótico" + sopro) -> filtros de ressonância (formantes)
    //   Cada voz é renderizada uma vez num OfflineAudioContext, normalizada
    //   e guardada em cache (3 variações de tom, para não soar repetido).
    // ==========================================================
    var SR = 44100;
    var DEFAULT_ENV = [[0, 0], [0.1, 1], [0.75, 0.85], [1, 0]];
    var FORMANT_Q = [6, 10, 14];
    var FORMANT_GAIN = [3, 1.7, 0.9];
    var VARIANTS = [0.94, 1.0, 1.06];
    var cache = [];

    // aplica uma curva de pontos [[t 0..1, valor], ...] num AudioParam
    function curve(param, pts, t0, dur) {
        param.setValueAtTime(pts[0][1], t0 + pts[0][0] * dur);
        for (var i = 1; i < pts.length; i++) {
            param.linearRampToValueAtTime(pts[i][1], t0 + pts[i][0] * dur);
        }
    }

    function lfo(oc, rate, depth, param, t0, dur, type) {
        var o = oc.createOscillator();
        var g = oc.createGain();
        o.type = type || 'sine';
        o.frequency.value = rate;
        g.gain.value = depth;
        o.connect(g);
        g.connect(param);
        o.start(t0);
        o.stop(t0 + dur + 0.02);
    }

    function noiseBuffer(oc, dur) {
        var len = Math.ceil(SR * dur) + 1;
        var b = oc.createBuffer(1, len, SR);
        var d = b.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        return b;
    }

    /**
     * Uma "chamada" (um latido, um miado...):
     *  t, dur    início e duração (s)
     *  f0        curva de altura [[t, Hz]]
     *  formants  curva de formantes [[t, [F1, F2, F3]]] (null = tom puro)
     *  scale     multiplica formantes (bicho pequeno > 1, grande < 1)
     *  noise     quantidade de sopro/ruído (0..1)
     *  rough     [Hz, profundidade, forma] modulação de amplitude (rosnado, grunhido, coaxar)
     *  vib       [Hz, profundidade em Hz] vibrato
     *  env       curva de volume [[t, 0..1]]
     *  wave      forma de onda da fonte (padrão sawtooth = rica em harmônicos, como a voz)
     */
    function voiceCall(oc, dest, v, pf) {
        var t0 = v.t || 0, dur = v.dur, sc = v.scale || 1;
        var avg = v.f0[0][1] * pf;

        var osc = oc.createOscillator();
        osc.type = v.wave || 'sawtooth';
        curve(osc.frequency, v.f0.map(function (p) { return [p[0], p[1] * pf]; }), t0, dur);
        if (v.vib) lfo(oc, v.vib[0], v.vib[1] * pf, osc.frequency, t0, dur);
        // tremor natural (nenhuma voz de verdade é perfeitamente estável)
        lfo(oc, 5.3, avg * 0.012, osc.frequency, t0, dur);
        lfo(oc, 13.7, avg * 0.008, osc.frequency, t0, dur);

        var amp = oc.createGain();
        osc.connect(amp);
        if (v.rough) {
            amp.gain.value = 1 - v.rough[1] / 2;
            lfo(oc, v.rough[0], v.rough[1] / 2, amp.gain, t0, dur, v.rough[2]);
        }
        if (v.noise) {
            var ns = oc.createBufferSource();
            ns.buffer = noiseBuffer(oc, dur);
            var ng = oc.createGain();
            ng.gain.value = v.noise * 1.5;
            ns.connect(ng);
            ng.connect(amp);
            ns.start(t0);
            ns.stop(t0 + dur);
        }

        var env = oc.createGain();
        env.gain.value = 0;
        curve(env.gain, v.env || DEFAULT_ENV, t0, dur);
        env.connect(dest);

        if (v.formants) {
            for (var i = 0; i < 3; i++) {
                var bp = oc.createBiquadFilter();
                bp.type = 'bandpass';
                bp.Q.value = FORMANT_Q[i];
                curve(bp.frequency, v.formants.map(function (p) { return [p[0], p[1][i] * sc]; }), t0, dur);
                var g = oc.createGain();
                g.gain.value = FORMANT_GAIN[i];
                amp.connect(bp);
                bp.connect(g);
                g.connect(env);
            }
            // "corpo": mantém um pouco da fundamental (som mais cheio)
            var lp = oc.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = 600;
            var lg = oc.createGain();
            lg.gain.value = 0.25;
            amp.connect(lp);
            lp.connect(lg);
            lg.connect(env);
        } else {
            amp.connect(env);
        }
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
    }

    function renderVoice(calls, pf) {
        var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (!OAC) return Promise.resolve(null);
        var total = 0.1;
        calls.forEach(function (c) { total = Math.max(total, (c.t || 0) + c.dur + 0.1); });
        var oc = new OAC(1, Math.ceil(SR * total), SR);
        calls.forEach(function (c) { voiceCall(oc, oc.destination, c, pf); });
        return oc.startRendering().then(function (buf) {
            // normaliza: todos os bichos com o mesmo volume de pico
            var d = buf.getChannelData(0), peak = 0, i;
            for (i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
            if (peak > 0) for (i = 0; i < d.length; i++) d[i] = d[i] / peak * 0.9;
            return buf;
        });
    }

    function entryFor(calls) {
        for (var i = 0; i < cache.length; i++) if (cache[i].calls === calls) return cache[i];
        var e = { calls: calls, bufs: [] };
        e.ready = Promise.all(VARIANTS.map(function (pf) {
            return renderVoice(calls, pf).then(function (b) { if (b) e.bufs.push(b); });
        }));
        cache.push(e);
        return e;
    }

    // pré-renderiza as vozes (não precisa de AudioContext ativo)
    function preload(list) {
        list.forEach(function (calls) { entryFor(calls); });
    }

    function animal(calls) {
        var a = ctx();
        if (!a) return;
        var e = entryFor(calls);
        e.ready.then(function () {
            if (!e.bufs.length) return;
            var src = a.createBufferSource();
            src.buffer = e.bufs[Math.floor(Math.random() * e.bufs.length)];
            var g = a.createGain();
            g.gain.value = 0.9;
            src.connect(g);
            g.connect(master);
            src.start();
        });
    }

    // ==========================================================
    // Som REAL: gravações em sounds/<id>.wav (ver sounds/CREDITS.md)
    // Usa <audio> (funciona tanto em file:// quanto http://).
    // Se o arquivo não existir/falhar, cai na voz sintetizada.
    // ==========================================================
    var REAL_VOLUME = 0.5;
    var real = {}; // id -> { el, ok }

    function realEntry(id) {
        if (!real[id]) {
            var el = new Audio((window.SOUND_BASE || '../sounds/') + id + '.wav');
            var e = { el: el, ok: null };
            el.preload = 'auto';
            el.addEventListener('canplaythrough', function () { e.ok = true; });
            el.addEventListener('error', function () { e.ok = false; });
            el.load();
            real[id] = e;
        }
        return real[id];
    }

    function preloadReal(ids) {
        ids.forEach(realEntry);
    }

    // toca sounds/<id>.wav; se não der, chama fallback() (som sintetizado)
    function realPlay(id, fallback, vol) {
        var e = realEntry(id);
        if (e.ok === false) return fallback();
        var el = e.el;
        el.volume = vol == null ? REAL_VOLUME : vol;
        try { el.currentTime = 0; } catch (err) { }
        var p = el.play();
        if (p && p.catch) p.catch(function () { e.ok = false; fallback(); });
    }

    function realAnimal(id, fallbackVoice) {
        realPlay(id, function () { animal(fallbackVoice); });
    }

    return { play: play, note: note, tada: tada, whoosh: whoosh, inflate: inflate, pop: pop, rise: rise,
             animal: animal, preload: preload, renderVoice: renderVoice,
             realAnimal: realAnimal, realPlay: realPlay, preloadReal: preloadReal, noise: noise, bell: bell };
})();
