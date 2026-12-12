#!/usr/bin/env python3
"""Extrai LINHAS COM COORDENADAS de páginas de um PDF, para tabelas de item.

O `extract-layout.py` entrega texto em ordem de leitura, mas achata a tabela: cada célula vira
uma linha (`Arma`, `Dano`, `Preço`…), e a linha do equipamento não é recuperável. Aqui cada
palavra é agrupada pela linha visual (`y`) e cada célula da linha guarda o `x` de origem, o que
permite reconstruir as colunas da tabela depois (script Node `extrair-itens.js`).

Saída:
    {"paginas": [{"pagina": n, "linhas": [{"y": 93, "celulas": [{"x": 195, "texto": "Preço"}]}]}]}

Uso:
    python scripts/extract-geometria.py <pdf> --paginas 220-226 > out.json
"""

import argparse
import json
import sys

try:
    import fitz  # PyMuPDF
except ImportError:  # pragma: no cover
    sys.exit("PyMuPDF (fitz) não está instalado: pip install pymupdf")

TOLERANCIA_Y = 3  # pontos: palavras na mesma linha visual


def parse_paginas(spec):
    """`220-226` ou `220,225` -> [220, 221, ..., 226] / [220, 225] (1-based)."""
    paginas = []
    for parte in str(spec or "").split(","):
        parte = parte.strip()
        if not parte:
            continue
        if "-" in parte:
            ini, fim = parte.split("-", 1)
            paginas.extend(range(int(ini), int(fim) + 1))
        else:
            paginas.append(int(parte))
    return sorted(set(paginas))


def linhas_da_pagina(page, numero):
    palavras = page.get_text("words")  # x0, y0, x1, y1, palavra, ...
    por_linha = {}
    for x0, y0, _x1, _y1, palavra, *_ in palavras:
        if not palavra.strip():
            continue
        chave = int(round(y0 / TOLERANCIA_Y))
        por_linha.setdefault(chave, []).append((x0, palavra))
    linhas = []
    for chave in sorted(por_linha):
        celulas = [{"x": int(round(x)), "texto": w} for x, w in sorted(por_linha[chave])]
        y = chave * TOLERANCIA_Y
        linhas.append({"y": y, "celulas": celulas})
    return {"pagina": numero, "linhas": linhas}


def main():
    # Windows: stdout em cp1252 corrompe acentos (Preço -> Pre?o). Força UTF-8.
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError:  # pragma: no cover
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--paginas", required=True, help="ex.: 220-226 ou 220,225 (1-based)")
    args = ap.parse_args()

    doc = fitz.open(args.pdf)
    saida = {"paginas": []}
    for numero in parse_paginas(args.paginas):
        if numero < 1 or numero > doc.page_count:
            continue
        saida["paginas"].append(linhas_da_pagina(doc[numero - 1], numero))
    json.dump(saida, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
