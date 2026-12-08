# 👶 BabyDeck

**Jogos suaves para bebês no Ulanzi Deck.**
Sem perder, sem pressa, sem placar: todo toque gera cor, movimento e som.

🇺🇸 [Read in English](README.md)

![BabyDeck rodando num deck](docs/preview.png)

---

## 💛 Feito para a Katherine

O BabyDeck nasceu na minha mesa de trabalho.

Enquanto eu trabalhava, minha filha **Katherine** não tirava os olhos do meu Ulanzi Deck. As teclas acesas, as cores mudando, as luzinhas: ela sempre esticava a mão, tentando apertar os botões e fazer alguma coisa acontecer.

Então criei algo só para ela. O BabyDeck transforma o deck num brinquedo que ela pode usar de verdade. Toda tecla pode ser apertada, todo toque responde com um bichinho, uma melodia ou uma bolha para estourar, e nada do que ela faz dá "errado".

Se você também tem um pequeno curioso de olho na sua mesa, espero que ele leve os mesmos sorrisos para a sua casa. 🙂

---

## ✨ O que vem incluso

11 ações, pensadas no que os bebês mais gostam em cada fase:

| Ação | Idade | O que acontece |
|---|---|---|
| 🐶 **Bichinho** | 6m+ | O bicho pula, faz o som dele ("Au au!", "Muu!", "Quá quá!"…) e vira outro. São 11 bichinhos. |
| 🙈 **Esconde-Esconde** | 6m+ | Uma cortina pergunta "Cadê?" → abre com "Achou!" e um tcharã, e fecha de novo com outro bicho escondido. |
| 🎵 **Notinha** | 6m+ | Uma tecla colorida e sorridente que toca uma nota. Coloque várias lado a lado e vira um xilofone. Usa a escala pentatônica, então **qualquer** sequência soa bonita. |
| 🎶 **Caixinha de Música** | 6m+ | Cada toque toca a **próxima nota** de *Brilha, brilha, estrelinha*. Não importa como o bebê aperte, a música sai inteira, com festa no final. Todas as caixinhas tocam a mesma música juntas. |
| 🚗 **Veículos** | 6m+ | Carro, trem, ambulância, avião, trator, bicicleta, navio e bombeiros, cada um com seu **som real e suave**. Aperte e ele sai andando, e logo chega o próximo. |
| 🫧 **Bolhas de Sabão** | 6m+ | Bolhas saem da varinha e sobem pelas teclas. Toque para estourar; numa tecla vazia, sopra bolhas novas. |
| 🎈 **Estoura-Balão** | 12m+ | Cada toque enche o balão (o som vai ficando mais agudo). No terceiro: **POP!** Confetes, e um balão novo sobe. |
| 🌟 **Pega o Vaga-lume** | 12m+ | Um vaga-lume passeia devagar entre as teclas. Tocar nele dá brilho e sininhos. Tocar em outra tecla faz ele piscar mais forte para mostrar onde está. *(Use várias teclas.)* |
| 🍌 **Dá Comidinha** | 12m+ | Um bichinho faminto: cada toque dá uma fruta ("nhac", "nham-nham", notinhas subindo). Na quarta: risadinha, coraçõezinhos… e um arrotinho. |
| 🔊 **Bichinho (som real)** | 6m+ | Igual ao Bichinho, com gravações reais dos animais. |
| 🔊 **Esconde-Esconde (som real)** | 6m+ | Igual ao Esconde-Esconde, com gravações reais. |

**Extras**
- 👀 **Chamadinha:** se ninguém brincar por alguns segundos, uma tecla aleatória dá uma mexidinha para convidar o toque.
- 🌎 **Bilíngue:** nomes, dicas e as palavras nas teclas seguem o idioma do Ulanzi Studio (português ou inglês: "Au au!" ↔ "Woof!").
- 🔇 **Suave de propósito:** volume baixo, um compressor que evita picos quando várias teclas são apertadas juntas, e gravações reais suavizadas (trechos curtos, agudos estridentes abafados, entrada e saída lentas).
- 📴 **Funciona offline:** sem internet, sem conta, sem coleta de dados.

## 📦 Instalação

1. Baixe este repositório (**Code → Download ZIP**) e extraia.
2. Copie a pasta **`com.kevinraian.babydeck.ulanziPlugin`** para a pasta de plugins:
   - **Windows:** `%APPDATA%\Ulanzi\UlanziDeck\Plugins\`
   - **macOS:** `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/`
3. **Reinicie completamente** o Ulanzi Studio. As ações aparecem na categoria **BabyDeck**.

No Windows, a partir da pasta extraída:

```powershell
Copy-Item -Path ".\com.kevinraian.babydeck.ulanziPlugin" -Destination "$env:APPDATA\Ulanzi\UlanziDeck\Plugins\" -Recurse -Force
```

> Desenvolvido e testado no **Windows**. No macOS deve funcionar (o formato do plugin é o mesmo), mas ainda não foi testado.

## 💡 Dicas para pais e mães

- **Crie uma página (ou perfil) só para o bebê**, com todas as teclas preenchidas com ações do BabyDeck. Assim nenhum toque dispara um atalho de verdade no computador.
- **Pega o Vaga-lume** e **Caixinha de Música** ficam melhores com várias teclas na mesma página.
- Uma fileira de **Estoura-Balão** é sucesso garantido.
- Fique de olho no volume e no tempo de tela. O BabyDeck é para momentos curtos de brincadeira juntos.

## 🛠️ Como funciona

- Cada tecla é um `<canvas>` de 144×144. As animações são quadros enviados ao deck com `setBaseDataIcon`.
- A maioria dos sons é **sintetizada na hora** com a Web Audio API: notas, sinos, estalos e as "vozes" dos bichos, feitas com **síntese de formantes** (um tom vibrante moldado por ressonâncias que imitam a garganta).
- As gravações reais (bichos e veículos) são trechos curtos em WAV do Wikimedia Commons. Se faltar um arquivo, a tecla usa o som sintetizado.
- Os jogos compartilhados (Caixinha, Vaga-lume, Bolhas) têm um estado global, então várias teclas funcionam juntas como um único brinquedo.

### Personalizando

| O quê | Onde |
|---|---|
| Volume geral | `VOLUME` em `plugin/actions/sound.js` |
| Volume das gravações reais | `REAL_VOLUME` (bichos) em `sound.js`, `VEHICLE_REAL_VOL` em `Vehicles.js` |
| Bichos e vozes sintetizadas | `ANIMALS` em `BabyKeys.js`, receitas em `voices.js` |
| Intervalo da chamadinha | `startAttract()` em `BabyKeys.js` (padrão 5 s) |

## 🧪 Desenvolvimento

A pasta `tools/` tem um **simulador** no navegador (não precisa do deck) e as ferramentas de arte e som:

```powershell
node tools/server.js
```

Depois abra:
- `http://localhost:8766/tools/preview.html`: o simulador, com todos os jogos num deck virtual. Acrescente `?lang=pt` para ver em português.
- `tools/icon.html?type=<ação>`: gera os ícones das ações (usado com Edge/Chrome headless `--screenshot`).
- `tools/process.html`: corta, suaviza e normaliza as gravações reais listadas em `tools/sounds.json`. Os arquivos originais não vêm junto; as fontes estão em [`sounds/CREDITS.md`](com.kevinraian.babydeck.ulanziPlugin/sounds/CREDITS.md). Coloque-os em `downloads/raw/`.

```
BabyDeck/
├─ com.kevinraian.babydeck.ulanziPlugin/   ← o plugin (copie esta pasta)
│  ├─ manifest.json, en.json, pt_BR.json
│  ├─ plugin/app.html, app.js
│  ├─ plugin/actions/                     ← um arquivo por jogo + motores de som e desenho
│  ├─ assets/icons/
│  ├─ sounds/                             ← gravações reais + CREDITS.md
│  └─ libs/js/                            ← SDK de plugins da Ulanzi (Apache-2.0)
├─ tools/                                 ← simulador, ícones e sons
└─ docs/
```

## 📜 Créditos e licenças

- **Código:** [MIT](LICENSE) © Kevin Raian.
- **Gravações reais:** do Wikimedia Commons, cada uma com sua licença (CC0, domínio público, CC BY, CC BY-SA). Autores e links em [`sounds/CREDITS.md`](com.kevinraian.babydeck.ulanziPlugin/sounds/CREDITS.md).
- **SDK de plugins da Ulanzi** (`libs/js`): © Ulanzi, [Apache-2.0](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK). Veja [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
- Os **emojis** são desenhados com a fonte de emoji do seu sistema (Segoe UI Emoji no Windows) e não vêm no pacote.
- *Brilha, brilha, estrelinha* é uma melodia tradicional, em domínio público.

O BabyDeck é um projeto independente e não oficial, sem vínculo com a Ulanzi.
