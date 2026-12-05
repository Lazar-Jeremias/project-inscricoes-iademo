"""
scripts/build_gas.py — Empacotador Clean Architecture -> Google Apps Script (dist/gas/)

Compila os módulos limpos de:
  - config/, utils/, controls/, manage_pdf/, frontend/, admin/, backend/
num pacote pronto para Google Apps Script em dist/gas/:
  - appsscript.json
  - Code.gs, Config.gs, Utils.gs, Security.gs, Database.gs, PDF.gs, Email.gs, WhatsApp.gs, Registration.gs, Admin.gs, LogoData.gs
  - IndexView.html (Portal Público auto-contido com CSS + JS + Logotipo Base64 embutidos)
  - AdminView.html (Painel do Administrador auto-contido com CSS + JS + Logotipo Base64 embutidos)
"""

from __future__ import annotations
import os
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST_GAS = ROOT / "dist" / "gas"


def read_utf8(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def inline_assets(html_path: Path) -> str:
    html = read_utf8(html_path)
    base_dir = html_path.parent

    # 1. Substituir <link rel="stylesheet" href="./css/..."> ou "../frontend/css/..."
    def replace_css(match: re.Match) -> str:
        href = match.group(1)
        if href.startswith("http://") or href.startswith("https://"):
            return match.group(0)
        css_file = (base_dir / href).resolve()
        css_content = read_utf8(css_file)
        return f"<style>\n{css_content}\n</style>"

    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>',
        replace_css,
        html,
    )

    # 2. Substituir <script src="./..."> ou "../..." locais por blocos <script> inline
    def replace_js(match: re.Match) -> str:
        src = match.group(1)
        if src.startswith("http://") or src.startswith("https://"):
            return match.group(0)
        js_file = (base_dir / src).resolve()
        js_content = read_utf8(js_file)
        rel_label = js_file.relative_to(ROOT).as_posix()
        return f"<!-- Módulo: {rel_label} -->\n<script>\n{js_content}\n</script>"

    html = re.sub(
        r'<script\s+src="([^"]+)"></script>',
        replace_js,
        html,
    )

    return html


def build() -> None:
    if DIST_GAS.exists():
        shutil.rmtree(DIST_GAS)
    DIST_GAS.mkdir(parents=True, exist_ok=True)

    # Copiar todos os ficheiros .gs e appsscript.json de backend/
    backend_dir = ROOT / "backend"
    copied_gs = []
    for item in sorted(backend_dir.iterdir()):
        if item.suffix in (".gs", ".json"):
            shutil.copy2(item, DIST_GAS / item.name)
            copied_gs.append(item.name)

    # Gerar IndexView.html e AdminView.html auto-contidos (nomes distintos de Admin.gs na API GAS)
    index_bundled = inline_assets(ROOT / "frontend" / "index.html")
    (DIST_GAS / "IndexView.html").write_text(index_bundled, encoding="utf-8")

    admin_bundled = inline_assets(ROOT / "admin" / "index.html")
    (DIST_GAS / "AdminView.html").write_text(admin_bundled, encoding="utf-8")

    print("=== Build Google Apps Script concluído com sucesso ===")
    print(f"Destino: {DIST_GAS}")
    print(f"Módulos Backend ({len(copied_gs)}): {', '.join(copied_gs)}")
    print("Vistas HTML compiladas: IndexView.html, AdminView.html")


if __name__ == "__main__":
    build()
