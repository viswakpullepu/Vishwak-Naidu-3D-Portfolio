"""
PixelRAG Quickstart Demo
Demonstrates visual retrieval-augmented generation:
1. Search the hosted visual Wikipedia index
2. Capture screenshot tiles from a URL using pixelshot / pixelrag_render
"""

import sys
from pixelrag_client import PixelRAGClient


def main():
    print("=" * 60)
    print(" PixelRAG — Visual Retrieval-Augmented Generation Demo")
    print("=" * 60)

    client = PixelRAGClient()

    query = sys.argv[1] if len(sys.argv) > 1 else "James Webb Space Telescope discoveries"
    print(f"\n1. Querying hosted 8.28M Wikipedia visual index for: '{query}'")
    hits = client.search(query, n_docs=3)

    if not hits:
        print("   No hits returned.")
    else:
        for i, hit in enumerate(hits, 1):
            print(f"   [{i}] Score: {hit.get('score', 0):.4f}")
            print(f"       Article/URL: {hit.get('url')}")
            print(f"       Tile: {hit.get('tile_index')} | Chunk: {hit.get('chunk_index')} | Offset: {hit.get('y_offset')}px")
            print(f"       Path: {hit.get('path')}")

    print("\n2. Screenshot capture capability (`pixelshot`):")
    print("   Run in terminal:")
    print("     pixelshot https://en.wikipedia.org/wiki/Python --output ./tiles --wait-network-idle")
    print("\n   Or using the client in Python:")
    print("     from pixelrag_client import PixelRAGClient")
    print("     PixelRAGClient.render('https://news.ycombinator.com', output_dir='./tiles')")
    print("=" * 60)


if __name__ == "__main__":
    main()
