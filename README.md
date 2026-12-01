# Vortex Kanji

> Kyoto editorial minimalist focus timer, zero-dependency procedural Web Audio ambient soundscape mixer, and local-first task OS.

**Live Demo:** [https://harmfuldz-netizen.github.io/vortex-kanji/](https://harmfuldz-netizen.github.io/vortex-kanji/)

---

## Overview

**Vortex Kanji** blends warm Japanese editorial print aesthetics — deep sumi ink (`#111110`), warm washi ivory (`#efeae0`), and hanko vermilion (`#d9381e`) — with precision horological UI craft (`Cormorant Garamond`, `Plus Jakarta Sans`, and `JetBrains Mono`). Built with zero external audio files, zero frameworks, and zero build steps.

## Core Capabilities

### 01 · Precision Circular SVG Focus Timer
- **Three Ritual Modes** — `25m Focus` (`集中`), `50m Deep Work` (`深淵`), and `5m Rest` (`休息`).
- **Horological SVG Dial** — 60 radial minute tick marks, smooth Hanko Vermilion progress arc, live orbital tracking bead, and a serene synthesized temple singing-bowl chime on completion.
- **Live Browser Tab Countdown** — Streams remaining time and active mode directly in `document.title` while running.
- **Daily Focus Session Tally** — Automatically persists daily completed focus sessions and cumulative focus minutes per calendar date in `localStorage`.

### 02 · Procedural Web Audio Ambient Soundscape Mixer
100% synthesized in real time via the Web Audio API — no MP3 loops or network fetches:
- **Warm Rain (`雨`)** — Paul Kellet pink-noise synthesis sculpted through warm dual-stage lowpass & bandpass filters with gentle LFO rainfall modulation.
- **Brown Noise (`響`)** — True integrated Brownian noise filtered to a deep, grounding acoustic hum.
- **Midnight Drone (`夜`)** — Soft detuned harmonic sine chord (`D2 / A2 / E3 / F♯3`) breathing gently through a slow lowpass LFO.
- Includes one-click Kyoto mix presets (`Kyoto Rain`, `Deep Sumi`, `Midnight Shrine`, `Silence`) and persistent slider levels.

### 03 · Local-First Focus Tasks OS
- Clean `localStorage`-persisted task ledger with completion checkboxes and priority badges (`High`, `Normal`, `Low`).
- Click any task to pin it as your **Active Focus Intent** directly beneath the timer dial.
- Filter by `All`, `Active`, or `Done`, and clear completed items with one click.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Begin / Pause timer |
| `R` | Reset active timer |
| `1` / `2` / `3` | Switch between Focus, Deep Work, and Rest |
| `M` | Toggle master ambient soundscape mute |

## Run Locally

Zero build step required. Open `index.html` directly or serve statically:

```bash
git clone https://github.com/harmfuldz-netizen/vortex-kanji.git
cd vortex-kanji
npx serve .
```

## File Architecture

```text
vortex-kanji/
├── index.html   # Editorial two-column Kyoto sanctuary layout
├── styles.css   # Sumi ink, washi ivory, hanko vermilion & typography system
├── app.js       # SVG focus timer, Web Audio procedural synth engine & Task OS
├── README.md    # Documentation
└── LICENSE      # MIT License
```

## License

MIT © 2026 [POSTYZX / harmfuldz-netizen](https://github.com/harmfuldz-netizen)
