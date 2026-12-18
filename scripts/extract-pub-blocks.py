#!/usr/bin/env python3
"""Extrator tipográfico por coluna (2 e 3 colunas) para os compêndios T20.

Extrai linhas com metadados de fonte, tamanho, cor e caixa delimitadora em
ordem real de leitura para `catalogo/materiais/<ID>/tipografia.json.gz`,
preservando também trechos em destaque no início da linha (`lead`).

Adicionalmente, quando chamado com `--fix-layout`, atualiza
`extracao-layout.json.gz` de materiais com páginas de 3 colunas (como o
capítulo de magias de `PUB-GHANOR-RPG`) para eliminar intercalação.

Uso:
    python scripts/extract-pub-blocks.py --all [--fix-layout PUB-GHANOR-RPG]
    python scripts/extract-pub-blocks.py --material PUB-LIVRO-BASICO
"""

import gzip
import importlib
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CATALOGO_PATH = os.path.join(ROOT, "catalogo", "catalogo.json")

MATERIAIS_TIPOGRAFIA = [
    "PUB-LIVRO-BASICO",
    "PUB-HEROIS-DE-ARTON",
    "PUB-DEUSES-DE-ARTON",
    "PUB-AMEACAS-DE-ARTON",
    "PUB-GHANOR-RPG",
    "PUB-SKYFALL-RPG",
]


def _abrir(pdf):
    fitz = importlib.import_module("fitz")
    doc = fitz.open(pdf)
    if doc.needs_pass and not doc.authenticate(""):
        raise SystemExit(f"PDF protegido: {pdf}")
    return doc


def _extrair_linhas_pagina(page):
    """Coleta todas as linhas não vazias e não-watermark da página com spans agrupados por estilo."""
    w = float(page.rect.width)
    h = float(page.rect.height)
    d = page.get_text("dict")
    linhas = []

    for b in d.get("blocks", []):
        if "lines" not in b:
            continue
        for l in b["lines"]:
            spans_validos = []
            for s in l.get("spans", []):
                txt = s.get("text", "")
                t = txt.strip()
                if not t:
                    continue
                if "@" in txt or t.startswith("<image") or t.startswith("<img"):
                    continue
                spans_validos.append(s)
            if not spans_validos:
                continue

            texto_cheio = " ".join("".join(s["text"] for s in spans_validos).split())
            if not texto_cheio:
                continue

            x0 = min(s["bbox"][0] for s in spans_validos)
            y0 = min(s["bbox"][1] for s in spans_validos)
            x1 = max(s["bbox"][2] for s in spans_validos)
            y1 = max(s["bbox"][3] for s in spans_validos)

            # Descarta cabeçalho/rodapé de página isolado na borda inferior/superior
            if len(texto_cheio) <= 4 and texto_cheio.isdigit() and (y0 > h * 0.90 or y0 < h * 0.06):
                continue

            # Estilo dominante por contagem de caracteres
            pesos = {}
            for s in spans_validos:
                t = s["text"].strip()
                if not t:
                    continue
                st = (s["font"], round(float(s["size"]), 1), f"#{int(s['color']):06x}")
                pesos[st] = pesos.get(st, 0) + len(t)
            dom_font, dom_sz, dom_clr = max(pesos.items(), key=lambda kv: kv[1])[0]

            # Lead bold/accent no início da linha seguido por corpo distinto na mesma linha
            first = next((s for s in spans_validos if s["text"].strip()), None)
            first_st = (first["font"], round(float(first["size"]), 1), f"#{int(first['color']):06x}")
            lead = None
            if len(spans_validos) >= 2 and first_st != (dom_font, dom_sz, dom_clr):
                lead_parts = []
                rest_parts = []
                in_lead = True
                for s in spans_validos:
                    st = (s["font"], round(float(s["size"]), 1), f"#{int(s['color']):06x}")
                    if in_lead and (st == first_st or not s["text"].strip()):
                        lead_parts.append(s["text"])
                    else:
                        in_lead = False
                        rest_parts.append(s["text"])
                lead_txt = " ".join("".join(lead_parts).split())
                rest_txt = " ".join("".join(rest_parts).split())
                if lead_txt and rest_txt:
                    lead = {
                        "txt": lead_txt,
                        "f": first_st[0],
                        "sz": first_st[1],
                        "clr": first_st[2],
                        "rest": rest_txt,
                    }

            linhas.append({
                "x0": round(x0, 1),
                "y0": round(y0, 1),
                "x1": round(x1, 1),
                "y1": round(y1, 1),
                "f": dom_font,
                "sz": dom_sz,
                "clr": dom_clr,
                "txt": texto_cheio,
                **({"lead": lead} if lead else {}),
            })

    return w, h, linhas


def _detectar_num_colunas(linhas, w):
    """Detecta se a página usa 3 colunas, 2 colunas ou 1 coluna."""
    corpo = [l for l in linhas if l["sz"] >= 7.5 and len(l["txt"]) >= 4]
    if not corpo:
        return 1

    # Checa assinatura de 3 colunas (largura estreita e presença simultânea em col 0, 1 e 2)
    b0 = w * 0.36
    b1 = w * 0.64
    estreitas = [l for l in corpo if (l["x1"] - l["x0"]) <= w * 0.33]
    c0 = sum(1 for l in estreitas if l["x1"] <= b0 + 8)
    c1 = sum(1 for l in estreitas if l["x0"] >= w * 0.32 and l["x1"] <= b1 + 8)
    c2 = sum(1 for l in estreitas if l["x0"] >= b1 - 8)
    if c0 >= 6 and c1 >= 6 and c2 >= 6 and (c0 + c1 + c2) >= len(corpo) * 0.45:
        return 3

    # Checa 2 colunas
    mid = w * 0.5
    esq = sum(1 for l in corpo if l["x1"] <= mid + 14)
    dir_ = sum(1 for l in corpo if l["x0"] >= mid - 14)
    if esq >= 3 and dir_ >= 3:
        return 2
    return 1


def _atribuir_coluna(linha, w, ncols):
    if ncols == 1:
        return 0
    if ncols == 3:
        # Faixa larga atravessando múltiplas colunas
        if (linha["x1"] - linha["x0"]) > w * 0.40:
            return -1
        # Usa a borda esquerda (`x0`) antes do centro para não jogar palavras curtas
        # alinhadas à esquerda na col 2 (`x0 ~ 0.63W`) para a col 1.
        x0 = linha["x0"]
        if x0 < w * 0.33:
            return 0
        if x0 < w * 0.59:
            return 1
        return 2

    # ncols == 2
    mid = w * 0.5
    margem = 14.0
    if linha["x0"] < mid - margem and linha["x1"] > mid + margem:
        return -1
    return 0 if linha["x1"] <= mid + margem else 1


def _ordenar_linhas(linhas, w, ncols):
    """Ordena em bandas horizontais delimitadas por faixas (col == -1), depois coluna a coluna."""
    for l in linhas:
        l["col"] = _atribuir_coluna(l, w, ncols)

    # Junta fragmentos horizontais soltos na mesma altura y dentro da mesma coluna
    por_col = {}
    for l in sorted(linhas, key=lambda x: (x["col"], x["y0"], x["x0"])):
        col = l["col"]
        bucket = por_col.setdefault(col, [])
        if (
            bucket
            and abs(bucket[-1]["y0"] - l["y0"]) <= 2.2
            and l["x0"] > bucket[-1]["x1"] - 4
            and (col != -1 or abs(l["x0"] - bucket[-1]["x1"]) < w * 0.25)
            and l["f"] == bucket[-1]["f"]
            and l["sz"] == bucket[-1]["sz"]
            and l["clr"] == bucket[-1]["clr"]
            and "lead" not in bucket[-1]
            and "lead" not in l
        ):
            bucket[-1]["txt"] = (bucket[-1]["txt"] + " " + l["txt"]).strip()
            bucket[-1]["x1"] = max(bucket[-1]["x1"], l["x1"])
        else:
            bucket.append(l)

    juntas = [item for sub in por_col.values() for item in sub]
    juntas.sort(key=lambda x: x["y0"])

    # Divide em bandas delimitadas por col == -1 (exceto pequenas notas soltas de margem)
    bandas = []
    atuais = []
    for l in juntas:
        if l["col"] == -1:
            if atuais:
                bandas.append(("cols", atuais))
                atuais = []
            bandas.append(("span", [l]))
        else:
            atuais.append(l)
    if atuais:
        bandas.append(("cols", atuais))

    saida = []
    for tipo, items in bandas:
        if tipo == "span":
            saida.extend(items)
        else:
            for c in range(ncols):
                col_items = sorted([x for x in items if x["col"] == c], key=lambda x: (x["y0"], x["x0"]))
                saida.extend(col_items)
    return saida


def extrair_tipografia(pdf_path):
    doc = _abrir(pdf_path)
    paginas = []
    for idx, page in enumerate(doc):
        w, h, linhas = _extrair_linhas_pagina(page)
        ncols = _detectar_num_colunas(linhas, w)
        ordenadas = _ordenar_linhas(linhas, w, ncols)
        paginas.append({
            "pagina": idx + 1,
            "w": round(w, 1),
            "h": round(h, 1),
            "colunas": ncols,
            "linhas": ordenadas,
        })
    return {
        "file": os.path.basename(pdf_path),
        "path": pdf_path,
        "totalPages": len(paginas),
        "paginas": paginas,
    }


def _gravar_gz(destino, dados):
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    bruto = json.dumps(dados, ensure_ascii=False).encode("utf-8")
    tmp = destino + ".tmp"
    with gzip.open(tmp, "wb") as fh:
        fh.write(bruto)
    os.replace(tmp, destino)


def corrigir_layout_3colunas(mat_id, tipografia):
    layout_path = os.path.join(ROOT, "catalogo", "materiais", mat_id, "extracao-layout.json.gz")
    if not os.path.exists(layout_path):
        return 0
    with gzip.open(layout_path, "rb") as fh:
        layout_data = json.loads(fh.read().decode("utf-8"))

    by_pg = {p["pagina"]: p for p in tipografia["paginas"]}
    atualizadas = 0
    for pg in layout_data.get("paginas", []):
        tp = by_pg.get(pg["pagina"])
        if tp and tp["colunas"] == 3:
            pg["texto_layout"] = "\n".join(l["txt"] for l in tp["linhas"])
            pg["colunas"] = 3
            atualizadas += 1

    if atualizadas > 0:
        _gravar_gz(layout_path, layout_data)
    return atualizadas


def main():
    argv = sys.argv[1:]
    with open(CATALOGO_PATH, encoding="utf-8") as fh:
        catalogo = json.load(fh)["materiais"]

    fix_targets = set()
    if "--fix-layout" in argv:
        idx = argv.index("--fix-layout")
        if idx + 1 < len(argv):
            fix_targets.add(argv[idx + 1])

    if "--material" in argv:
        mat_id = argv[argv.index("--material") + 1]
        alvos = [mat_id]
    else:
        alvos = MATERIAIS_TIPOGRAFIA

    for mat_id in alvos:
        mat = catalogo.get(mat_id)
        if not mat:
            raise SystemExit(f"Material ausente no catálogo: {mat_id}")
        pdf = mat["arquivo_fonte"]
        if not os.path.exists(pdf):
            raise SystemExit(f"PDF ausente: {pdf}")
        dados = extrair_tipografia(pdf)
        destino = os.path.join(ROOT, "catalogo", "materiais", mat_id, "tipografia.json.gz")
        _gravar_gz(destino, {"material_id": mat_id, **dados})
        c3 = sum(1 for p in dados["paginas"] if p["colunas"] == 3)
        msg = f"ok {mat_id}: {dados['totalPages']} pgs ({c3} pgs 3-col) -> {os.path.relpath(destino, ROOT)}"
        if mat_id in fix_targets or "--fix-all-3col" in argv:
            n = corrigir_layout_3colunas(mat_id, dados)
            msg += f" | extracao-layout 3-col atualizadas: {n}"
        print(msg)


if __name__ == "__main__":
    main()
