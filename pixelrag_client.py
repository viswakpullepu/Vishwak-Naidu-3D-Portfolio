"""
PixelRAG Client and Utilities
Integrates with PixelRAG's visual retrieval API and screenshot rendering.
"""

from __future__ import annotations
import json
import urllib.request
import urllib.error
from pathlib import Path
from typing import Any, Dict, List, Optional

try:
    from pixelrag_render import render_url as _render_url, render_pdf as _render_pdf
except ImportError:
    _render_url = None
    _render_pdf = None


class PixelRAGClient:
    """Client for PixelRAG visual search and screenshot rendering."""

    DEFAULT_API_URL = "https://api.pixelrag.ai/search"

    def __init__(self, endpoint_url: str = DEFAULT_API_URL):
        self.endpoint_url = endpoint_url

    def search(self, query: str, n_docs: int = 5) -> List[Dict[str, Any]]:
        """
        Search a visual index (default: hosted 8.28M Wikipedia index).

        Args:
            query: The search query text.
            n_docs: Number of top document hits to return.

        Returns:
            List of hit dicts containing article_id, score, url, tile_index, path, etc.
        """
        payload = {
            "queries": [{"text": query}],
            "n_docs": n_docs,
        }
        data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            self.endpoint_url,
            data=data,
            headers={"Content-Type": "application/json", "User-Agent": "PixelRAG-Client/1.0"},
        )

        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                results_list = result.get("results", [])
                if results_list:
                    return results_list[0].get("hits", [])
                return []
        except urllib.error.URLError as e:
            raise RuntimeError(f"PixelRAG search request failed: {e}") from e

    @staticmethod
    def render(
        target: str,
        output_dir: str = "./tiles",
        tile_height: int = 1568,
        viewport_width: int = 1280,
        wait_network_idle: bool = True,
    ) -> Any:
        """
        Render a web URL or PDF into tiled screenshot images.

        Args:
            target: Web URL (http/https) or local file path (.pdf, .html).
            output_dir: Directory where screenshot tiles are saved.
            tile_height: Height per screenshot tile in px (default 1568 for vision models).
            viewport_width: Width of browser viewport in px.
            wait_network_idle: Wait for dynamic SPA network requests to settle.
        """
        output_path = Path(output_dir)
        output_path.mkdir(parents=True, exist_ok=True)

        if target.lower().endswith(".pdf"):
            if _render_pdf is None:
                raise ImportError("pixelrag_render is not installed or available.")
            return _render_pdf(target, output_dir=str(output_path))
        else:
            if _render_url is None:
                raise ImportError("pixelrag_render is not installed or available.")
            return _render_url(
                target,
                output_dir=str(output_path),
                tile_height=tile_height,
                viewport_width=viewport_width,
                wait_network_idle=wait_network_idle,
            )


if __name__ == "__main__":
    client = PixelRAGClient()
    print("Testing PixelRAG hosted Wikipedia visual search...")
    hits = client.search("Leonardo da Vinci", n_docs=3)
    for i, hit in enumerate(hits, 1):
        print(f"[{i}] Score: {hit.get('score', 0):.4f} | URL: {hit.get('url')} | Tile: {hit.get('tile_index')}")
