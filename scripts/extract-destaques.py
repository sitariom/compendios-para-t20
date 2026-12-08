#!/usr/bin/env python3
"""Extrator de DESTAQUES tipográficos (nome de item, título de caixa, cabeçalho de seção).

O nome de um item de catálogo não é identificável pelo texto: `Pingente da Sereia Adormecida` é
uma linha como qualquer outra. O que o distingue é a FONTE — no Coração de Rubi o nome sai em
`IowanOldStyle-Black` e o corpo em `IowanOldStyle-Roman`. Este extrator compara cada linha com a
fonte dominante da página (a que responde pela maior parte dos caracteres) e guarda as linhas que
usam outra fonte de destaque (`Bold`, `Black`, `Heavy`, `Semibold`, `Demi`, `SC700`).

Saída por página:

    {"pagina": n, "corpo": <fonte dominante>, "destaques": [{"texto", "fonte", "tamanho", "y"}]}

Uso:
    python scripts/extract-destaques.py <pdf> [--limite N] > saida.json
    python scripts/extract-destaques.py --lote materiais.json   # [{"id","arquivo"}] -> grava .gz
"""

import gzip
import importlib
import json
import os
import sys
from collections import Counter

# Fonte de destaque: display com peso alto. `-SC700` é versalete bold do Source Sans.
RE_DESTAQUE = ("bold", "black", "heavy", "semibold", "demi", "sc700", "-bd", "extrabold")
# Ruído que nunca é destaque de conteúdo.
RE_IGNORAR = ("@", "<image", "<img")


def _abrir(pdf):
    fitz = importlib.import_module("fitz")
    doc = fitz.open(pdf)
    if doc.needs_pass and not doc.authenticate(""):
        raise SystemExit("PDF protegido: senha do dono não vazia")
    return doc


def _linhas_da_pagina(page):
    """Linhas legíveis com a fonte de cada span, na ordem de leitura do PyMuPDF."""
    linhas = []
    for bloco in page.get_text("dict")["blocks"]:
        for linha in bloco.get("lines", []):
            spans = [s for s in linha["spans"] if (s.get("text") or "").strip()]
            if not spans:
                continue
            texto = "".join(s["text"] for s in spans).strip()
            if not texto:
                continue
            fontes = Counter()
            for s in spans:
                fontes[s["font"]] += len(s["text"])
            linhas.append(
                {
                    "texto": " ".join(texto.split()),
                    "fontes": fontes,
                    "fonte": fontes.most_common(1)[0][0],
                    "tamanho": round(max(s["size"] for s in spans), 1),
                    "y": round(linha["bbox"][1], 1),
                }
            )
    return linhas


def destaques_da_pagina(page):
    linhas = _linhas_da_pagina(page)
    if not linhas:
        return {"pagina": page.number + 1, "corpo": None, "destaques": []}
    corpo_chars = Counter()
    for linha in linhas:
        for fonte, n in linha["fontes"].items():
            corpo_chars[fonte] += n
    corpo = corpo_chars.most_common(1)[0][0] if corpo_chars else None
    destaques = []
    for linha in linhas:
        texto = linha["texto"]
        if any(marca in texto for marca in RE_IGNORAR):
            continue
        if texto.isdigit() and len(texto) <= 4:
            continue
        # Só é destaque quando NENHUM span usa a fonte do corpo: mistura é ênfase dentro de prosa
        # (`ganâncIa Quando...`), não título.
        if linha["fonte"] == corpo:
            continue
        fontes = {f.lower(): n for f, n in linha["fontes"].items()}
        if not any(any(marca in f for marca in RE_DESTAQUE) for f in fontes):
            continue
        destaques.append({"texto": texto, "fonte": linha["fonte"], "tamanho": linha["tamanho"], "y": linha["y"]})
    return {"pagina": page.number + 1, "corpo": corpo, "destaques": destaques}


def extrair(pdf, limite=None):
    doc = _abrir(pdf)
    paginas = []
    for i, page in enumerate(doc):
        if limite and i >= limite:
            break
        paginas.append(destaques_da_pagina(page))
    return {"file": os.path.basename(pdf), "path": pdf, "totalPages": len(paginas), "paginas": paginas}


def _gravar_gz(destino, dados):
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    bruto = json.dumps(dados, ensure_ascii=False).encode("utf-8")
    tmp = destino + ".tmp"
    with gzip.open(tmp, "wb") as fh:
        fh.write(bruto)
    os.replace(tmp, destino)


def lote(lista_path):
    with open(lista_path, encoding="utf-8") as fh:
        itens = json.load(fh)
    for item in itens:
        mat_id = item["id"]
        pdf = item["arquivo"]
        if not os.path.exists(pdf):
            print(f"!! {mat_id}: PDF ausente ({pdf})", file=sys.stderr)
            continue
        dados = extrair(pdf)
        destino = os.path.join("catalogo", "materiais", mat_id, "destaques.json.gz")
        _gravar_gz(destino, {"material_id": mat_id, "destaques": True, **dados})
        total = sum(len(p["destaques"]) for p in dados["paginas"])
        print(f"ok {mat_id}: {dados['totalPages']} páginas, {total} destaque(s) -> {destino}", file=sys.stderr)


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    if len(sys.argv) < 2:
        print(__doc__)
        raise SystemExit(0)
    if sys.argv[1] == "--lote":
        lote(sys.argv[2])
        raise SystemExit(0)
    limite = None
    if "--limite" in sys.argv:
        limite = int(sys.argv[sys.argv.index("--limite") + 1])
    print(json.dumps(extrair(sys.argv[1], limite), ensure_ascii=False))
