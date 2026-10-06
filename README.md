# Motion & Video Intelligence Suite

This workspace and environment are equipped with an autonomous video production system orchestrated by the **`director`** master skill.

---

## 🎬 Master Orchestrator: `director`

[`director`](file:///C:/Users/vishw/.gemini/config/skills/director/SKILL.md) is the executive master skill that routes, designs, coordinates, and verifies all video and animation workflows across the entire toolchain:

| Video Category | Delegated Engine | Associated Skills | Output Format |
| :--- | :--- | :--- | :--- |
| **Launch Films & Feature Promos** | **OneTake** | `onetake` | Single-camera HTML/Canvas, 180° shutter blur, `probe.py` continuity oracle |
| **React Motion Graphics & Social Clips** | **Remotion** | `remotion-motion-graphics`, `remotion-markup`, `remotion-captions`, `remotion-render`, `remotion-studio` | React + TypeScript, Remotion Studio preview, WebM/MP4 |
| **GPU-Accelerated Programmatic Video** | **FFrames** | `fframes-video` | Rust + SVG, Skia GPU rendering, FFmpeg, 120 fps preview |
| **Math, Algorithms & Data Science** | **Manim** | `manim-video` | Python Manim (3Blue1Brown engine), geometric transforms, formula graphing |
| **UI Motion & Interactive Physics** | **Emil Kowalski Suite** | `animate`, `animate-expo`, `review-animations`, `animation-vocabulary`, `apple-design` | Springs, gesture physics, Framer Motion, Reanimated |
| **Photorealistic AI Footage & Avatars** | **Generative AI** | `ai-video-generation`, `ai-avatar-video`, `kling-3-0`, `wan-2-7`, `google-veo`, `seedance-v2` | Kling, Wan, Runway Gen-3, digital humans with lip-sync |
| **Audio Mastering & Video Assembly** | **FFmpeg Pipeline** | `ffmpeg`, `moviepy`, `video-editing`, `videodb` | Multi-track muxing, sidechain ducking, -14 LUFS loudness |
| **3D & Spatial WebGL** | **Three.js** | `threejs-animation`, `threejs-shaders`, `threejs-webgl-design` | Three.js splines, skeletal animation, WebGL shaders |

---

## The Director's 6-Phase Protocol

1. **Brief & Engine Selection**: Analyzes format (16:9, 9:16 vertical, square) and selects the best-suited engine.
2. **Audio-First Timeline**: Builds beat sheets where sound and narration set duration (never cut on a metronome; $\ge 4\times$ pacing variation).
3. **Carried Transitions**: Ensures visual elements survive every section boundary (no slide-show swaps).
4. **Deterministic Rendering**: Enforces strict frame-seek contracts (`renderFrame(t)`, `window.__seek(t)`, `useCurrentFrame()`).
5. **Quality Gate**: Renders contact sheets and runs automated continuity oracles (`probe.py`, `inspect`) before final video generation.
6. **Delivery**: Mastered FFmpeg encoding to H.264/AAC with -14 LUFS loudness compliance.

---

## Additional Capabilities

### PixelRAG (Visual Document RAG & Browsing)
- **Skills**: [`pixelrag`](file:///C:/Users/vishw/.gemini/config/skills/pixelrag/SKILL.md), [`pixelbrowse`](file:///C:/Users/vishw/.gemini/config/skills/pixelbrowse/SKILL.md)
- **Files**: [`pixelrag_client.py`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/pixelrag_client.py), [`quickstart.py`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/quickstart.py)
- Hosted 8.28M Wikipedia visual search and headless Chrome screenshot tile rendering.
