# Motion & Visual Intelligence Toolkit

This workspace and environment are equipped with tools and skills for visual intelligence, retrieval, and programmatic motion design.

---

## 1. PixelRAG (Visual Document RAG & Browsing)

**PixelRAG** is a visual Retrieval-Augmented Generation framework from UC Berkeley Sky Computing Lab / StarTrail. Rather than stripping HTML and documents into plain text, it renders documents into screenshot tiles and retrieves directly over visual embeddings.

- **Skills**:
  - [`pixelrag`](file:///C:/Users/vishw/.gemini/config/skills/pixelrag/SKILL.md): Visual document retrieval, hosted 8.28M Wikipedia search, index building and serving.
  - [`pixelbrowse`](file:///C:/Users/vishw/.gemini/config/skills/pixelbrowse/SKILL.md): Visual webpage capture and reading with `pixelshot`.
- **CLI Commands**:
  ```bash
  pixelshot https://en.wikipedia.org/wiki/Python --output ./tiles --wait-network-idle
  python quickstart.py "Quantum computing"
  ```
- **Files**:
  - [`pixelrag_client.py`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/pixelrag_client.py)
  - [`quickstart.py`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/quickstart.py)
  - [`requirements.txt`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/requirements.txt)

---

## 2. fframes (High-Performance Rust Programmatic Video)

**fframes** is an open-source, GPU-accelerated video framework that builds video compositions in Rust and SVG with FFmpeg encoding and Skia GPU rendering.

- **Skill**:
  - [`fframes-video`](file:///C:/Users/vishw/.gemini/config/skills/fframes-video/SKILL.md): Creating, animating, previewing, and rendering code-defined videos.
- **Reference Docs**:
  - [`references/api.md`](file:///C:/Users/vishw/.gemini/config/skills/fframes-video/references/api.md): Rust API, `svgr!`, timeline macros, shaders.
  - [`references/design.md`](file:///C:/Users/vishw/.gemini/config/skills/fframes-video/references/design.md): Motion design principles, spring physics, and typographic rules.
  - [`references/audio.md`](file:///C:/Users/vishw/.gemini/config/skills/fframes-video/references/audio.md): Sound placement, volume staging, and LUFS mastering.
- **Usage**:
  ```bash
  cargo fframes new my-video --format landscape --fps 30 --yes
  cargo run --release -- preview
  ```

---

## 3. onetake (Continuous "One-Take" Product Launch Films)

**onetake** by `feitangyuan` is an agent skill for creating continuous, single-camera launch clips (10–30s) and narrated feature demos (~60s). It eliminates the "slideshow problem" with pure-function-of-time HTML compositions, a measured move library (`lib/motion.js`), 180° shutter blur, synthesized audio, and an oracle (`probe.py`) that scores transition continuity.

- **Skill**:
  - [`onetake`](file:///C:/Users/vishw/.gemini/config/skills/onetake/SKILL.md): Complete protocol for concepting, beat sheeting, motion composition, probe verification, and multi-threaded rendering.
- **Tools & Scripts**:
  - `probe.py`: Automated oracle measuring continuity and cadence.
  - `render.py`: Multi-threaded headless Chromium renderer with real shutter motion blur.
  - `lib/motion.js`: 39 mathematically measured moves (springs, eases, zoomThrough, iris, ribbon, ripple, camera).
  - `sfx_palette.py` / `sfx_score.example.py`: Synthesized spatial sound effects and ducking.
  - `looks/`: Preset palettes and font subsets (Archivo, Geist, Instrument Sans, Fraunces).
- **Core Workflow**:
  ```bash
  # 1. Analyze reference video
  python <skill>/scripts/analyze_ref.py ref.mp4 --out ana/

  # 2. Check composition continuity and timing with the oracle
  python <skill>/scripts/probe.py comp.html

  # 3. Render draft or final 4K video with shutter blur and sound
  python <skill>/scripts/render.py comp.html --out draft.mp4 --sfx sfx.wav
  ```
