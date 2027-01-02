#!/usr/bin/env python3
"""Extrator Universal de PDFs Tormenta20 ciente de layout (1, 2 ou 3 colunas).

Consolida em uma única passagem (PyMuPDF / fitz) o melhor de `extract-layout.py`,
`extract-pub-blocks.py` e `extract-statblocks.py` para QUALQUER livro, suplemento
ou revista (Dragão Brasil, Revista Tormenta 20, T20 JdA, Ghanor, Skyfall):

  1. Reconstrói bandas horizontais (títulos/faixas de largura total) e ordena cada
     banda em 1, 2 ou 3 colunas (esquerda -> direita, topo -> base).
  2. Filtra marcas d'água de compra (e-mail / nome de comprador) e números de página
     isolados no topo/rodapé, SEM apagar células numéricas dentro de tabelas.
  3. Preserva blocos estruturados (`col`, `bbox`, `sz`, `lead`, `txt`) para parsers
     downstream distinguirem cabeçalhos, negritos e corpo.
  4. Calcula relatório automático de completude e anomalias na extração:
       - `low_text_pages`: páginas < 80 chars (capas, mapas ou OCR pendente)
       - `swapped_col_pages`: páginas onde `For/Des/Con` vinha antes de `Defesa`
         no stream bruto (corrigidas por `texto_layout`)
       - `detected_statblocks`: páginas com `Defesa N` + `Pontos de Vida`
       - `detected_tables`: páginas com `Tabela X-Y` ou `Tabela N:`
       - `detected_items`: páginas com `T$`, `espaço`, `Preço:` ou `CD N para extrair`
       - `detected_sidebars`: páginas com `+N PM:`, `Efeitos em Jogo`, `teste estendido`, `perigo complexo`
       - `completeness_score`: 0..100

Uso:
  python scripts/extract-pdf-universal.py <pdf> --out <saida.json|saida.json.gz> [--material ID]
"""

import argparse
import gzip
import json
import os
import re
import sys

try:
    import fitz  # PyMuPDF
except ImportError:
    sys.exit("PyMuPDF (fitz) não está instalado: pip install pymupdf")

RE_EMAIL = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
RE_WATERMARK = re.compile(r"Felipe Sim[oõ]es de Almeida", re.I)
RE_FOR_DES_CON = re.compile(
    r"\bFor\s*[+\-−–—\d]+\s*,\s*Des\s*[+\-−–—\d]+\s*,\s*Con\s*[+\-−–—\d]+",
    re.I,
)
RE_DEFESA = re.compile(r"\bDefesa\s+\d+\s*[;,]\s*(?:Fort|For)\s*[+\-−–]?\d+", re.I)
RE_PV = re.compile(r"\b(?:Pontos\s+de\s+Vida|PV)\s*:?\s*[\d.]+", re.I)
RE_TABELA = re.compile(r"\bTabela\s+(?:\d+(?:-\d+)?|[A-D]-\d+)\s*[:\s]", re.I)
RE_ITEM_SIG = re.compile(r"(?:T\$\s*[\d.,]+|\bPre[çc]o\s*:|CD\s+\d+\s+para\s+extrair|\d+(?:,\d+)?\s+espa[çc]os?)", re.I)
RE_SIDEBAR = re.compile(r"(?:\+\d+\s*PM\s*:|Efeitos\s+em\s+Jogo|Em\s+termos\s+de\s+jogo|teste\s+estendido|perigo\s+complexo)", re.I)


def _is_watermark(line_txt: str) -> bool:
    t = line_txt.strip()
    if not t:
        return True
    if t.startswith("<image") or t.startswith("<img"):
        return True
    if RE_EMAIL.search(t) or RE_WATERMARK.search(t):
        return True
    return False


def _collect_lines(page):
    w = float(page.rect.width)
    h = float(page.rect.height)
    d = page.get_text("dict")
    linhas = []

    for b in d.get("blocks", []):
        if "lines" not in b:
            continue
        for l in b["lines"]:
            spans = []
            for s in l.get("spans", []):
                txt = s.get("text", "")
                if not txt.strip():
                    continue
                if _is_watermark(txt):
                    continue
                spans.append(s)
            if not spans:
                continue

            full_txt = " ".join("".join(s["text"] for s in spans).split())
            if not full_txt or _is_watermark(full_txt):
                continue

            x0 = min(s["bbox"][0] for s in spans)
            y0 = min(s["bbox"][1] for s in spans)
            x1 = max(s["bbox"][2] for s in spans)
            y1 = max(s["bbox"][3] for s in spans)

            # Descarta apenas número de página isolado na borda superior/inferior
            if len(full_txt) <= 4 and full_txt.isdigit() and (y0 > h * 0.90 or y0 < h * 0.06):
                continue

            weights = {}
            for s in spans:
                t = s["text"].strip()
                if not t:
                    continue
                st = (s["font"], round(float(s["size"]), 1), f"#{int(s['color']):06x}")
                weights[st] = weights.get(st, 0) + len(t)
            dom_font, dom_sz, dom_clr = max(weights.items(), key=lambda kv: kv[1])[0]

            first = next((s for s in spans if s["text"].strip()), None)
            first_st = (first["font"], round(float(first["size"]), 1), f"#{int(first['color']):06x}")
            lead = None
            if len(spans) >= 2 and first_st != (dom_font, dom_sz, dom_clr):
                l_parts, r_parts, in_lead = [], [], True
                for s in spans:
                    st = (s["font"], round(float(s["size"]), 1), f"#{int(s['color']):06x}")
                    if in_lead and (st == first_st or not s["text"].strip()):
                        l_parts.append(s["text"])
                    else:
                        in_lead = False
                        r_parts.append(s["text"])
                l_txt = " ".join("".join(l_parts).split())
                r_txt = " ".join("".join(r_parts).split())
                if l_txt and r_txt:
                    lead = {"txt": l_txt, "sz": first_st[1], "clr": first_st[2], "rest": r_txt}

            linhas.append({
                "x0": round(x0, 1),
                "y0": round(y0, 1),
                "x1": round(x1, 1),
                "y1": round(y1, 1),
                "sz": dom_sz,
                "clr": dom_clr,
                "txt": full_txt,
                **({"lead": lead} if lead else {}),
            })

    return w, h, linhas


def _detect_cols(linhas, w):
    corpo = [l for l in linhas if l["sz"] >= 7.0 and len(l["txt"]) >= 4]
    if not corpo:
        return 1

    b0, b1 = w * 0.36, w * 0.64
    estreitas = [l for l in corpo if (l["x1"] - l["x0"]) <= w * 0.33]
    c0 = sum(1 for l in estreitas if l["x1"] <= b0 + 8)
    c1 = sum(1 for l in estreitas if l["x0"] >= w * 0.32 and l["x1"] <= b1 + 8)
    c2 = sum(1 for l in estreitas if l["x0"] >= b1 - 8)
    if c0 >= 6 and c1 >= 6 and c2 >= 6 and (c0 + c1 + c2) >= len(corpo) * 0.45:
        return 3

    mid = w * 0.5
    esq = sum(1 for l in corpo if l["x1"] <= mid + 14)
    dir_ = sum(1 for l in corpo if l["x0"] >= mid - 14)
    if esq >= 3 and dir_ >= 3:
        return 2
    return 1


def _assign_col(linha, w, ncols):
    if ncols == 1:
        return 0
    span_w = linha["x1"] - linha["x0"]
    if ncols == 3:
        if span_w > w * 0.42:
            return -1
        cx = (linha["x0"] + linha["x1"]) / 2.0
        if cx < w * 0.34:
            return 0
        if cx < w * 0.66:
            return 1
        return 2
    mid = w * 0.5
    if linha["x0"] < mid - 12 and linha["x1"] > mid + 12:
        return -1
    return 0 if linha["x1"] <= mid + 14 else 1


def _order_lines(linhas, w, ncols):
    if not linhas:
        return []
    for l in linhas:
        l["col"] = _assign_col(l, w, ncols)

    # Agrupa bandas horizontais separadas por linhas de largura total (col == -1)
    bands = []
    cur = []
    for l in sorted(linhas, key=lambda x: (x["y0"], x["x0"])):
        if l["col"] == -1:
            if cur:
                bands.append(("body", cur))
                cur = []
            bands.append(("band", [l]))
        else:
            cur.append(l)
    if cur:
        bands.append(("body", cur))

    ordered = []
    for kind, items in bands:
        if kind == "band":
            ordered.extend(items)
            continue
        for c in range(ncols):
            col_items = sorted([x for x in items if x["col"] == c], key=lambda x: (x["y0"], x["x0"]))
            ordered.extend(col_items)
    return ordered


def _has_swapped_cols(text: str) -> bool:
    mf = RE_FOR_DES_CON.search(text or "")
    md = RE_DEFESA.search(text or "")
    return bool(mf and md and mf.start() < md.start())


def extract_pdf_universal(pdf_path: str, material_id: str = "", include_blocks: bool = True):
    doc = fitz.open(pdf_path)
    if doc.needs_pass and not doc.authenticate(""):
        raise SystemExit(f"PDF protegido por senha: {pdf_path}")

    paginas = []
    low_text_pages = []
    swapped_raw_pages = []
    swapped_layout_pages = []
    detected_statblocks = []
    detected_tables = []
    detected_items = []
    detected_sidebars = []

    for i, page in enumerate(doc):
        pnum = i + 1
        raw_txt = page.get_text("text") or ""
        raw_clean = "\n".join(ln for ln in raw_txt.splitlines() if not _is_watermark(ln))
        w, _h, linhas = _collect_lines(page)
        ncols = _detect_cols(linhas, w)
        ordered = _order_lines(linhas, w, ncols)
        layout_txt = "\n".join(l["txt"] for l in ordered)
        effective_txt = layout_txt if layout_txt.strip() else raw_clean
        chars = len(effective_txt.strip())

        tem_statblock = bool(RE_DEFESA.search(effective_txt) and RE_PV.search(effective_txt))
        tem_tabela = bool(RE_TABELA.search(effective_txt))
        tem_item = bool(RE_ITEM_SIG.search(effective_txt))
        tem_sidebar = bool(RE_SIDEBAR.search(effective_txt))
        raw_swap = _has_swapped_cols(raw_clean)
        lay_swap = _has_swapped_cols(effective_txt)

        if chars < 80:
            low_text_pages.append(pnum)
        if raw_swap:
            swapped_raw_pages.append(pnum)
        if lay_swap:
            swapped_layout_pages.append(pnum)
        if tem_statblock:
            detected_statblocks.append(pnum)
        if tem_tabela:
            detected_tables.append(pnum)
        if tem_item:
            detected_items.append(pnum)
        if tem_sidebar:
            detected_sidebars.append(pnum)

        page_obj = {
            "pagina": pnum,
            "colunas": ncols,
            "chars": chars,
            "texto": effective_txt,
            "texto_layout": effective_txt,
            "texto_bruto": raw_clean,
            "tem_statblock": tem_statblock,
            "tem_tabela": tem_tabela,
            "tem_item": tem_item,
            "tem_sidebar": tem_sidebar,
        }
        if include_blocks:
            page_obj["blocos"] = ordered
        paginas.append(page_obj)

    total = len(paginas)
    readable = total - len(low_text_pages)
    completeness_score = round((readable / total) * 100, 1) if total else 0.0

    return {
        "schema": "t20-extracao-universal/v1",
        "material_id": material_id or os.path.splitext(os.path.basename(pdf_path))[0],
        "arquivo": os.path.basename(pdf_path),
        "path": pdf_path,
        "total_paginas": total,
        "layout": True,
        "relatorio_extracao": {
            "completeness_score": completeness_score,
            "low_text_pages": low_text_pages,
            "swapped_raw_pages": swapped_raw_pages,
            "swapped_layout_pages": swapped_layout_pages,
            "detected_statblocks": detected_statblocks,
            "detected_tables": detected_tables,
            "detected_items": detected_items,
            "detected_sidebars": detected_sidebars,
            "col_counts": {
                "1": sum(1 for p in paginas if p["colunas"] == 1),
                "2": sum(1 for p in paginas if p["colunas"] == 2),
                "3": sum(1 for p in paginas if p["colunas"] == 3),
            },
        },
        "paginas": paginas,
    }


def _write_output(dados, out_path):
    if not out_path:
        json.dump(dados, sys.stdout, ensure_ascii=False)
        return
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    if out_path.endswith(".gz"):
        tmp = out_path + ".tmp"
        with gzip.open(tmp, "wt", encoding="utf-8") as fh:
            json.dump(dados, fh, ensure_ascii=False)
        os.replace(tmp, out_path)
    else:
        tmp = out_path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(dados, fh, ensure_ascii=False, indent=2)
        os.replace(tmp, out_path)


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    ap = argparse.ArgumentParser(description="Extrator universal ciente de colunas (1/2/3 col) para PDFs T20.")
    ap.add_argument("pdf", help="Caminho absoluto ou relativo do PDF")
    ap.add_argument("--material", default="", help="ID do material (ex.: PUB-BESTIARIO-DE-ARTON)")
    ap.add_argument("--out", default="", help="Arquivo de saída (.json ou .json.gz)")
    ap.add_argument("--no-blocks", action="store_true", help="Omitir array blocos[] para saída compacta")
    args = ap.parse_args()

    if not os.path.exists(args.pdf):
        sys.exit(f"Erro: PDF não encontrado: {args.pdf}")

    dados = extract_pdf_universal(args.pdf, material_id=args.material, include_blocks=not args.no_blocks)
    _write_output(dados, args.out)
    if args.out:
        rep = dados["relatorio_extracao"]
        print(
            f"ok {dados['material_id']}: {dados['total_paginas']} pp | "
            f"cols={rep['col_counts']} | score={rep['completeness_score']}% | "
            f"swapped raw={len(rep['swapped_raw_pages'])} -> layout={len(rep['swapped_layout_pages'])} | "
            f"statblocks={len(rep['detected_statblocks'])} | tabelas={len(rep['detected_tables'])} | "
            f"low_text={len(rep['low_text_pages'])} -> {args.out}",
            file=sys.stderr,
        )


if __name__ == "__main__":
    main()
