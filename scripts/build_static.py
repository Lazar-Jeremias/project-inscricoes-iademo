"""
scripts/build_static.py — Gera pacote estático limpo (_site/) para Netlify, Cloudflare Pages e GitHub Pages.

Coloca o Portal Público directamente na raiz (/) sem precisar de /frontend/ no URL,
e a Página do Administrador em /admin/, mantendo o URL 100% limpo e amigável!
"""

from __future__ import annotations
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_DIR = ROOT / "_site"


def build_static() -> None:
    if SITE_DIR.exists():
        shutil.rmtree(SITE_DIR)
    SITE_DIR.mkdir(parents=True, exist_ok=True)

    # Copiar módulos partilhados
    for folder in ["config", "utils", "controls", "manage_pdf", "frontend", "admin"]:
        shutil.copytree(ROOT / folder, SITE_DIR / folder)

    # Adaptar frontend/index.html para correr directamente na raiz (_site/index.html)
    # mantendo URLs limpos (ex.: https://app-iademo-formacao-teologica-inscricoes.netlify.app/)
    pub_html = (ROOT / "frontend" / "index.html").read_text(encoding="utf-8")
    pub_html_root = (
        pub_html.replace('href="./css/styles.css"', 'href="./frontend/css/styles.css"')
        .replace('src="./assets/logo.png"', 'src="./frontend/assets/logo.png"')
        .replace('src="./js/public-app.js"', 'src="./frontend/js/public-app.js"')
        .replace('src="../config/', 'src="./config/')
        .replace('src="../utils/', 'src="./utils/')
        .replace('src="../controls/', 'src="./controls/')
        .replace('src="../manage_pdf/', 'src="./manage_pdf/')
        .replace('href="../admin/"', 'href="./admin/"')
    )
    (SITE_DIR / "index.html").write_text(pub_html_root, encoding="utf-8")
    (SITE_DIR / ".nojekyll").write_text("", encoding="utf-8")

    print(f"=== Pacote estático gerado em {SITE_DIR} (URL raiz limpo /) ===")


if __name__ == "__main__":
    build_static()
