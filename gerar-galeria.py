#!/usr/bin/env python3
"""
Gera galeria.json a partir de todos os arquivos compatíveis encontrados na pasta fotos.

Como usar:
  Windows: dê dois cliques em gerar-galeria.bat
  Ou execute: python gerar-galeria.py

Depois, publique novamente o projeto no Cloudflare Pages.
"""
from pathlib import Path
import json
import unicodedata

ROOT = Path(__file__).resolve().parent
PHOTO_DIR = ROOT / "fotos"
OUTPUT = ROOT / "galeria.json"
MUSIC_DIR = ROOT / "musicas"
PLAYLIST_OUTPUT = ROOT / "playlist.json"

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
VIDEO_EXTENSIONS = {".mp4", ".webm", ".ogv", ".mov", ".m4v"}
AUDIO_EXTENSIONS = {".mp3", ".m4a", ".ogg", ".wav", ".aac", ".flac"}

def natural_key(value: str):
    """Ordena nomes de forma natural: foto2 vem antes de foto10."""
    import re
    return [
        int(part) if part.isdigit() else part.casefold()
        for part in re.split(r"(\d+)", value)
    ]

def make_caption(filename: str) -> str:
    """Transforma 'viagem-para-praia-01.jpg' em 'Viagem para praia 01'."""
    name = Path(filename).stem
    name = name.replace("_", " ").replace("-", " ")
    name = " ".join(name.split())
    return name[:1].upper() + name[1:] if name else filename

def main():
    PHOTO_DIR.mkdir(exist_ok=True)
    items = []

    files = sorted(
        (p for p in PHOTO_DIR.iterdir() if p.is_file()),
        key=lambda p: natural_key(p.name)
    )

    for path in files:
        extension = path.suffix.lower()
        if extension in IMAGE_EXTENSIONS:
            media_type = "image"
        elif extension in VIDEO_EXTENSIONS:
            media_type = "video"
        else:
            continue

        items.append({
            "name": path.name,
            "src": f"fotos/{path.name}",
            "type": media_type,
            "caption": make_caption(path.name)
        })

    OUTPUT.write_text(
        json.dumps(items, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    MUSIC_DIR.mkdir(exist_ok=True)
    tracks = []
    music_files = sorted(
        (p for p in MUSIC_DIR.iterdir() if p.is_file() and p.suffix.lower() in AUDIO_EXTENSIONS),
        key=lambda p: natural_key(p.name)
    )
    for path in music_files:
        tracks.append({"name": path.name, "title": make_caption(path.name), "src": f"musicas/{path.name}"})

    PLAYLIST_OUTPUT.write_text(
        json.dumps(tracks, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    print(f"Galeria atualizada: {len(items)} arquivo(s) encontrado(s).")
    print(f"Playlist atualizada: {len(tracks)} música(s) encontrada(s).")
    print(f"Arquivo gerado: {OUTPUT.name}")
    if not items:
        print("Adicione fotos ou vídeos à pasta 'fotos' e execute novamente.")
    if not tracks:
        print("Adicione músicas à pasta 'musicas' e execute novamente.")

if __name__ == "__main__":
    main()
