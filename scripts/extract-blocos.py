#!/usr/bin/env python3
"""Extrator de BLOCOS por página, em ordem de leitura.

`extract-layout.py` junta os blocos numa sequência de linhas e perde a fronteira entre eles. Em
tabela de revista cada linha é um bloco (`1\\nVê arbustos se mexendo`), e é essa fronteira que diz
onde termina uma célula — sem ela, não dá para separar linha de tabela de linha de prosa.

Ordem de leitura igual à do layout: banda que atravessa o meio da página vem primeiro, depois
coluna esquerda e direita, de cima para baixo.

Saída por página:

    {"pagina": n, "blocos": [{"x0", "x1", "y0", "coluna", "linhas": [...]}]}

Uso:
    python scripts/extract-blocos.py <pdf> [--limite N] > saida.json
    python scripts/extract-blocos.py --lote materiais.json    # [{"id","arquivo"}] -> grava .gz
"""

import gzip
import importlib
import json
import os
import sys

MARGEM_MEIO = 12


def _abrir(pdf):
    fitz = importlib.import_module("fitz")
    doc = fitz.open(pdf)
    if doc.needs_pass and not doc.authenticate(""):
        raise SystemExit("PDF protegido: senha do dono não vazia")
    return doc


def _linhas(texto):
    saida = []
    for linha in (texto or "").splitlines():
        t = " ".join(linha.split())
        if not t:
            continue
        if "@" in t or t.startswith("<image") or t.startswith("<img"):
            continue
        saida.append(t)
    return saida


def blocos_da_pagina(page):
    mid = page.rect.width / 2.0
    brutos = []
    for b in page.get_text("blocks"):
        x0, y0, x1, y1, texto = b[0], b[1], b[2], b[3], b[4]
        linhas = _linhas(texto)
        if not linhas:
            continue
        # Número de página solto: bloco inteiro é um número curto.
        if len(linhas) == 1 and linhas[0].isdigit() and len(linhas[0]) <= 4:
            continue
        atravessa = x0 < mid - MARGEM_MEIO and x1 > mid + MARGEM_MEIO
        coluna = -1 if atravessa else (0 if x1 <= mid + MARGEM_MEIO else 1)
        brutos.append({"x0": x0, "x1": x1, "y0": y0, "coluna": coluna, "linhas": linhas})

    # Bandas: bloco que atravessa o meio separa as faixas de colunas.
    ordenados = []
    faixa = []
    for b in sorted(brutos, key=lambda x: x["y0"]):
        if b["coluna"] == -1:
            if faixa:
                ordenados.extend(faixa)
                faixa = []
            ordenados.append(b)
        else:
            faixa.append(b)
    if faixa:
        ordenados.extend(faixa)

    # Dentro de cada faixa, esquerda antes de direita e de cima para baixo.
    saida = []
    bloco_faixa = []
    for b in ordenados + [{"coluna": -1, "x0": 0, "x1": 0, "y0": 1e9, "linhas": []}]:
        if b["coluna"] == -1:
            if bloco_faixa:
                for coluna in (0, 1):
                    for item in sorted([x for x in bloco_faixa if x["coluna"] == coluna], key=lambda x: x["y0"]):
                        saida.append(item)
                bloco_faixa = []
            if b["linhas"]:
                saida.append(b)
        else:
            bloco_faixa.append(b)
    return saida


def extrair(pdf, limite=None):
    doc = _abrir(pdf)
    paginas = []
    for i, page in enumerate(doc):
        if limite and i >= limite:
            break
        paginas.append({"pagina": i + 1, "blocos": blocos_da_pagina(page)})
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
        destino = os.path.join("catalogo", "materiais", mat_id, "blocos.json.gz")
        _gravar_gz(destino, {"material_id": mat_id, "blocos": True, **dados})
        total = sum(len(p["blocos"]) for p in dados["paginas"])
        print(f"ok {mat_id}: {dados['totalPages']} páginas, {total} bloco(s) -> {destino}", file=sys.stderr)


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
