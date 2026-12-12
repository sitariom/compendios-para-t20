#!/usr/bin/env python3
"""Extrator com ORDEM DE LEITURA (layout) para o catálogo T20.

O extrator original (`extract-db.py`) usa `page.get_text("text")`, que devolve os blocos na
ordem interna do PDF — em página de duas colunas isso intercala as colunas e destrói a
adjacência entre o nome da ameaça e a linha de `Defesa`. Este script reconstrói a ordem
visual a partir das caixas dos blocos:

1. Blocos que atravessam o meio da página (título, faixa, capitular) viram "bandas".
2. Cada banda é lida coluna a coluna (esquerda → direita) e, dentro da coluna, de cima
   para baixo.
3. Número de página solto e marca d'água de compra são descartados.

Saída por página:
    {"pagina": n, "texto": <texto cru do extrator original>,
     "texto_layout": <ordem de leitura>, "colunas": 1|2}

Uso:
    python scripts/extract-layout.py <pdf> [--limite N] > saida.json
    python scripts/extract-layout.py --lote materiais.json      # [{"id","arquivo"}] -> grava .gz
"""

import gzip
import importlib
import json
import os
import sys

MARGEM_MEIO = 12  # pontos de tolerância para considerar que o bloco "atravessa" o meio


def _abrir(pdf):
    fitz = importlib.import_module("fitz")
    doc = fitz.open(pdf)
    if doc.needs_pass and not doc.authenticate(""):
        raise SystemExit("PDF protegido: senha do dono não vazia")
    return doc


def _limpar(texto):
    linhas = []
    for linha in (texto or "").splitlines():
        t = " ".join(linha.split())
        if not t:
            continue
        # Número de página solto NÃO é filtrado aqui: em bloco de tabela a célula `2` da coluna
        # Espaços é conteúdo. O filtro é aplicado por BLOCO, em `_blocos_pagina`.
        if "@" in t:
            continue
        # Placeholder de imagem do PyMuPDF não é texto do livro.
        if t.startswith("<image") or t.startswith("<img"):
            continue
        linhas.append(t)
    return linhas


def _blocos_pagina(page):
    mid = page.rect.width / 2.0
    blocos = []
    for b in page.get_text("blocks"):
        x0, y0, x1, y1, texto = b[0], b[1], b[2], b[3], b[4]
        linhas = _limpar(texto)
        if not linhas:
            continue
        # Número de página solto: o bloco INTEIRO é um número curto (`140`). Filtrar por linha
        # apagava célula numérica de tabela — a coluna Espaços de "Itens das Caçadoras" perdia
        # 2/1/1 e o item entrava com zero espaço.
        if len(linhas) == 1 and linhas[0].isdigit() and len(linhas[0]) <= 4:
            continue
        atravessa = x0 < mid - MARGEM_MEIO and x1 > mid + MARGEM_MEIO
        coluna = -1 if atravessa else (0 if x1 <= mid + MARGEM_MEIO else 1)
        blocos.append({"x0": x0, "y0": y0, "x1": x1, "y1": y1, "coluna": coluna, "linhas": linhas})
    return blocos


def ordem_de_leitura(page):
    """Devolve (texto em ordem de leitura, número de colunas detectado)."""
    blocos = _blocos_pagina(page)
    if not blocos:
        return "", 1

    colunas_detectadas = 2 if any(b["coluna"] == 1 for b in blocos) and any(b["coluna"] == 0 for b in blocos) else 1

    # Bandas horizontais delimitadas pelos blocos que atravessam o meio.
    bandas = []
    atuais = []
    for b in sorted(blocos, key=lambda x: x["y0"]):
        if b["coluna"] == -1:
            if atuais:
                bandas.append({"tipo": "corpo", "blocos": atuais})
                atuais = []
            bandas.append({"tipo": "faixa", "blocos": [b]})
        else:
            atuais.append(b)
    if atuais:
        bandas.append({"tipo": "corpo", "blocos": atuais})

    saida = []
    for banda in bandas:
        if banda["tipo"] == "faixa":
            saida.extend(banda["blocos"][0]["linhas"])
            continue
        esquerda = sorted([b for b in banda["blocos"] if b["coluna"] == 0], key=lambda x: x["y0"])
        direita = sorted([b for b in banda["blocos"] if b["coluna"] == 1], key=lambda x: x["y0"])
        for coluna in (esquerda, direita):
            for b in coluna:
                saida.extend(b["linhas"])
    return "\n".join(saida), colunas_detectadas


def extrair(pdf, limite=None):
    doc = _abrir(pdf)
    paginas = []
    for i, page in enumerate(doc):
        if limite and i >= limite:
            break
        cru = page.get_text("text") or ""
        layout, colunas = ordem_de_leitura(page)
        paginas.append(
            {
                "pagina": i + 1,
                "texto": cru,
                "texto_layout": layout if layout.strip() else cru,
                "colunas": colunas,
            }
        )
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
        atualizado = extrair(pdf)
        destino = os.path.join("catalogo", "materiais", mat_id, "extracao-layout.json.gz")
        _gravar_gz(destino, {"material_id": mat_id, "layout": True, **atualizado})
        print(f"ok {mat_id}: {atualizado['totalPages']} páginas -> {destino}", file=sys.stderr)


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
