# 👶 BabyDeck

**Gentle games for babies and toddlers on the Ulanzi Deck.**
No losing, no timers, no scores: every tap brings color, motion and sound.

🇧🇷 [Leia em Português](README.pt-BR.md)

![BabyDeck running on a deck](docs/preview.png)

---

## 💛 Made for Katherine

BabyDeck was born at my desk.

While I worked, my daughter **Katherine** never took her eyes off my Ulanzi Deck. The glowing keys, the colors changing, the little lights: she was always reaching for them, trying to press the buttons and make something happen.

So I made something just for her. BabyDeck turns the deck into a toy she can play with. Every key is safe to press, every tap answers back with a friendly animal, a melody or a bubble to pop, and nothing she does can go "wrong".

If you have a little one who is just as curious about your desk, I hope it brings the same smiles to your home. 🙂

---

## ✨ What's included

11 actions, designed around what babies love at each stage:

| Action | Ages | What happens |
|---|---|---|
| 🐶 **Animals** | 6m+ | The animal jumps, makes its sound ("Woof!", "Moo!", "Quack!"…) and turns into another one. 11 animals. |
| 🙈 **Peekaboo** | 6m+ | A curtain asks "Peekaboo?" → it opens, "Found you!" + fanfare, then closes with a new animal hidden. |
| 🎵 **Little Notes** | 6m+ | A smiling colored key that plays a note. Put several side by side for a xylophone. It uses a pentatonic scale, so **any** sequence sounds nice. |
| 🎶 **Music Box** | 6m+ | Every tap plays the **next note** of *Twinkle, Twinkle, Little Star*. However the baby taps, the whole song comes out, with a party at the end. All Music Box keys share the same song. |
| 🚗 **Vehicles** | 6m+ | Car, train, ambulance, plane, tractor, bike, ship and fire truck, each with a **gentle real sound**. Tap and it drives away, then the next one arrives. |
| 🫧 **Soap Bubbles** | 6m+ | Bubbles grow out of a wand and float up across the keys. Tap to pop them; tap an empty key to blow new ones. |
| 🎈 **Pop the Balloon** | 12m+ | Each tap inflates the balloon (the sound rises in pitch). The third tap: **POP!** Confetti, and a new balloon floats up. |
| 🌟 **Catch the Firefly** | 12m+ | A firefly wanders slowly between keys. Tap it for sparkles and chimes. Tap elsewhere and it glows brighter to show where it is. *(Use several keys.)* |
| 🍌 **Feed Me** | 12m+ | A hungry little creature: each tap feeds it a fruit ("chomp", "yum", rising notes). On the fourth: giggles, hearts… and a tiny burp. |
| 🔊 **Animals (real sounds)** | 6m+ | Same as Animals, with real recordings of the animals. |
| 🔊 **Peekaboo (real sounds)** | 6m+ | Same as Peekaboo, with real animal recordings. |

**Extras**
- 👀 **Attention calls:** when nobody has played for a few seconds, a random key gives a little wiggle to invite a tap.
- 🌎 **Bilingual:** names, tooltips and the words on the keys follow Ulanzi Studio's language (English or Portuguese: "Woof!" ↔ "Au au!").
- 🔇 **Gentle by design:** low volume, a compressor to avoid loud peaks when many keys are tapped at once, and softened real recordings (short clips, muffled harsh highs, slow fades).
- 📴 **Works offline:** no internet, no accounts, no data collected.

## 📦 Installation

1. Download this repository (**Code → Download ZIP**) and extract it.
2. Copy the folder **`com.kevinraian.babydeck.ulanziPlugin`** to the plugins folder:
   - **Windows:** `%APPDATA%\Ulanzi\UlanziDeck\Plugins\`
   - **macOS:** `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/`
3. **Fully restart** Ulanzi Studio. The actions show up under the **BabyDeck** category.

On Windows, from the extracted folder:

```powershell
Copy-Item -Path ".\com.kevinraian.babydeck.ulanziPlugin" -Destination "$env:APPDATA\Ulanzi\UlanziDeck\Plugins\" -Recurse -Force
```

> Developed and tested on **Windows**. macOS should work (same plugin format), but it hasn't been tested there yet.

## 💡 Tips for parents

- **Create a page (or profile) just for the baby**, with every key filled with BabyDeck actions. That way no tap can trigger a real shortcut on your computer.
- **Catch the Firefly** and **Music Box** shine when you place several of them on the same page.
- A row of **Pop the Balloon** keys is a guaranteed hit.
- Always keep an eye on the volume and on screen time. BabyDeck is meant for short moments of play together.

## 🛠️ How it works

- Each key is a 144×144 `<canvas>`. Animations are frames sent to the deck with `setBaseDataIcon`.
- Most sounds are **synthesized live** with the Web Audio API: notes, bells, pops, and animal "voices" made with **formant synthesis** (a buzzing source shaped by vocal-tract-like resonances).
- Real recordings (animals and vehicles) are short WAV clips from Wikimedia Commons. If a file is missing, the key falls back to the synthesized sound.
- Shared games (Music Box, Firefly, Bubbles) keep a global state, so several keys work together as one toy.

### Customizing

| What | Where |
|---|---|
| Overall volume | `VOLUME` in `plugin/actions/sound.js` |
| Real-recording volume | `REAL_VOLUME` (animals) in `sound.js`, `VEHICLE_REAL_VOL` in `Vehicles.js` |
| Animals and their synthesized voices | `ANIMALS` in `BabyKeys.js`, recipes in `voices.js` |
| Attention-call interval | `startAttract()` in `BabyKeys.js` (default 5 s) |

## 🧪 Development

The `tools/` folder has a browser **simulator** (no deck needed) and the asset pipelines:

```powershell
node tools/server.js
```

Then open:
- `http://localhost:8766/tools/preview.html`: the simulator, with every game on a virtual deck. Add `?lang=pt` for Portuguese.
- `tools/icon.html?type=<action>`: renders action icons (used with headless Edge/Chrome `--screenshot`).
- `tools/process.html`: trims, softens and normalizes the real recordings listed in `tools/sounds.json`. The original files are not included; their sources are listed in [`sounds/CREDITS.md`](com.kevinraian.babydeck.ulanziPlugin/sounds/CREDITS.md). Put them in `downloads/raw/`.

```
BabyDeck/
├─ com.kevinraian.babydeck.ulanziPlugin/   ← the plugin (copy this folder)
│  ├─ manifest.json, en.json, pt_BR.json
│  ├─ plugin/app.html, app.js
│  ├─ plugin/actions/                     ← one file per game + sound/draw engines
│  ├─ assets/icons/
│  ├─ sounds/                             ← real recordings + CREDITS.md
│  └─ libs/js/                            ← Ulanzi plugin SDK (Apache-2.0)
├─ tools/                                 ← simulator, icon and sound tools
└─ docs/
```

## 📜 Credits and licenses

- **Code:** [MIT](LICENSE) © Kevin Raian.
- **Real recordings:** from Wikimedia Commons, each under its own license (CC0, public domain, CC BY, CC BY-SA). Authors and links are in [`sounds/CREDITS.md`](com.kevinraian.babydeck.ulanziPlugin/sounds/CREDITS.md).
- **Ulanzi plugin SDK** (`libs/js`): © Ulanzi, [Apache-2.0](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK). See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
- **Emoji** are drawn with your operating system's emoji font (Segoe UI Emoji on Windows) and are not bundled.
- *Twinkle, Twinkle, Little Star* is a traditional melody in the public domain.

BabyDeck is an independent, unofficial project and is not affiliated with Ulanzi.
