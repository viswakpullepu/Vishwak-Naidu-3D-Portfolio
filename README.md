# PixelRAG

**PixelRAG** is a visual Retrieval-Augmented Generation (RAG) framework developed by researchers at UC Berkeley Sky Computing Lab, BAIR, and Berkeley NLP.

Rather than stripping documents and web pages into plain text chunks—which discards visual layouts, tables, infographics, formulas, and charts—PixelRAG renders documents as screenshot tiles and performs retrieval directly over visual embeddings.

---

## What Was Added

1. **PixelRAG CLI & Libraries (`pixelrag` v0.4.0)**:
   - `pixelshot`: Fast headless browser renderer to capture URLs, PDFs, and HTML into high-fidelity tiled screenshots.
   - `pixelrag`: Pipeline tool for chunking, embedding, indexing, and serving visual search indexes.
   - Core libraries: `pixelrag`, `pixelrag_render`, `pixelrag_embed`, `pixelrag_index`, `pixelrag_serve`.
2. **Antigravity Skills**:
   - `pixelrag`: Located at `~/.gemini/config/skills/pixelrag/SKILL.md` (visual document retrieval, hosted search, index serving).
   - `pixelbrowse`: Located at `~/.gemini/config/skills/pixelbrowse/SKILL.md` (screenshot capture and visual browsing via `pixelshot`).
3. **Project Files**:
   - [`pixelrag_client.py`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/pixelrag_client.py): Reusable client for hosted Wikipedia search (`api.pixelrag.ai`) and screenshot tile rendering.
   - [`quickstart.py`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/quickstart.py): Demo script to test visual search and capture.
   - [`requirements.txt`](file:///c:/Users/vishw/Documents/antigravity/blissful-davinci/requirements.txt): Dependency manifest.

---

## Quick Usage

### 1. Test Hosted Visual Search (8.28M Wikipedia Articles)

Run the quickstart script:
```bash
python quickstart.py "Quantum computing quantum supremacy"
```

Or run via Python:
```python
from pixelrag_client import PixelRAGClient

client = PixelRAGClient()
hits = client.search("James Webb Space Telescope", n_docs=3)
for hit in hits:
    print(f"[{hit['score']:.3f}] {hit['url']} - Tile {hit['tile_index']}")
```

### 2. Render Webpages or Documents with `pixelshot`

Render any page into screenshot tiles:
```bash
# Capture web page (waits for dynamic JS to render)
pixelshot https://en.wikipedia.org/wiki/Python --output ./tiles --wait-network-idle

# Optimized for AI vision models (tile height 1568px, desktop viewport 1280px)
pixelshot https://news.ycombinator.com --output ./tiles --tile-height 1568 --viewport-width 1280 --wait-network-idle

# Render a local PDF
pixelshot document.pdf --output ./tiles
```

### 3. Pipeline CLI Commands

```bash
pixelrag chunk        # Chunk documents/tiles
pixelrag embed        # Embed screenshot images (Qwen-VL)
pixelrag build-index  # Build searchable vector index
pixelrag index        # End-to-end indexing pipeline
pixelrag serve        # Launch local visual search server
```

---

## References & Resources

- Paper: [PIXELRAG: Web Screenshots Beat Text for Retrieval-Augmented Generation](https://arxiv.org/abs/2606.28344)
- GitHub: [StarTrail-org/PixelRAG](https://github.com/StarTrail-org/PixelRAG)
- Live API: [https://api.pixelrag.ai/status](https://api.pixelrag.ai/status)
- Documentation: [https://pixelrag.ai](https://pixelrag.ai)
