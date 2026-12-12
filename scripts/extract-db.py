#!/usr/bin/env python3
import importlib
import json
import os
import shutil
import subprocess
import sys

ACERVO_BASE = os.environ.get(
    "DB_ACERVO_PATH",
    r"C:\Users\simoe\OneDrive\Documentos\t20\T20\DB_Acervo_Completo"
)


def _extract_with_fitz(full_path):
    """PyMuPDF abre PDFs com criptografia AES (owner password) sem dependências extras."""
    try:
        fitz = importlib.import_module("fitz")
    except ImportError:
        return None
    try:
        doc = fitz.open(full_path)
        if doc.needs_pass and not doc.authenticate(""):
            return None
        pages = [
            {"page": i + 1, "text": page.get_text("text") or ""}
            for i, page in enumerate(doc)
        ]
        return pages if pages else None
    except Exception:
        return None


def _extract_with_python_pdf(full_path):
    for mod_name in ("pypdf", "PyPDF2"):
        try:
            mod = importlib.import_module(mod_name)
        except ImportError:
            continue
        try:
            reader = mod.PdfReader(full_path)
            if getattr(reader, "is_encrypted", False):
                try:
                    reader.decrypt("")
                except Exception:
                    return None
            return [
                {"page": i + 1, "text": p.extract_text() or ""}
                for i, p in enumerate(reader.pages)
            ]
        except Exception:
            # PyCryptodome ausente, PDF corrompido, etc. — tenta o próximo extrator.
            return None
    return None


def _extract_with_pdftotext(full_path):
    exe = shutil.which("pdftotext")
    if not exe:
        return None
    try:
        proc = subprocess.run(
            [exe, "-enc", "UTF-8", full_path, "-"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=True,
        )
    except Exception:
        return None
    raw_pages = proc.stdout.split("\x0c")
    if raw_pages and raw_pages[-1] == "":
        raw_pages.pop()
    return [{"page": i + 1, "text": txt} for i, txt in enumerate(raw_pages)]


TESSERACT_PADRAO = os.environ.get(
    "TESSERACT_PATH", r"C:\Program Files\Tesseract-OCR	esseract.exe"
)


def _extract_with_ocr(full_path, lang="por", dpi=200, min_chars=100):
    """Fallback de OCR: renderiza a página com PyMuPDF e transcreve com o tesseract.

    Usado quando o PDF não tem camada de texto (páginas escaneadas). Grava em
    diretório temporário e não altera o PDF original.
    """
    import shutil as _shutil
    import tempfile

    try:
        fitz = importlib.import_module("fitz")
    except ImportError:
        return None

    exe = _shutil.which("tesseract") or (TESSERACT_PADRAO if os.path.exists(TESSERACT_PADRAO) else None)
    if not exe:
        return None

    try:
        doc = fitz.open(full_path)
        paginas = []
        with tempfile.TemporaryDirectory(prefix="ocr-") as tmp:
            for i, page in enumerate(doc):
                atual = page.get_text("text") or ""
                if len(atual.strip()) >= min_chars:
                    paginas.append({"page": i + 1, "text": atual})
                    continue
                img = os.path.join(tmp, f"p{i + 1}.png")
                pix = page.get_pixmap(dpi=dpi)
                pix.save(img)
                proc = subprocess.run(
                    [exe, img, "-", "-l", lang, "--psm", "3"],
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                )
                paginas.append({"page": i + 1, "text": proc.stdout or atual})
        return paginas if paginas else None
    except Exception:
        return None


def extract_pdf(rel_path):
    full_path = rel_path if os.path.isabs(rel_path) else os.path.join(ACERVO_BASE, rel_path)
    if not os.path.exists(full_path):
        print(f"Erro: arquivo não encontrado: {full_path}", file=sys.stderr)
        sys.exit(1)

    usar_ocr = "--ocr" in sys.argv

    # Ordem: PyMuPDF (AES/owner-password) → pdftotext → pypdf (fallback puro Python).
    pages = _extract_with_fitz(full_path)
    if pages is None:
        pages = _extract_with_pdftotext(full_path)
    if pages is None:
        pages = _extract_with_python_pdf(full_path)

    # Camada de texto ausente/insuficiente → OCR opcional (tesseract).
    if pages is not None:
        uteis = sum(1 for p in pages if len((p.get("text") or "").strip()) >= 100)
        cobertura = uteis / len(pages) if pages else 1
        if usar_ocr and cobertura < 0.6:
            ocr_pages = _extract_with_ocr(full_path)
            if ocr_pages:
                pages = ocr_pages
    if pages is None:
        print("Erro: nenhum extrator PDF disponível (pypdf, PyPDF2, fitz ou pdftotext).", file=sys.stderr)
        sys.exit(1)

    return {
        "file": os.path.basename(full_path),
        "path": full_path,
        "totalPages": len(pages),
        "pages": pages
    }

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python3 scripts/extract-db.py <caminho_relativo_ou_absoluto_do_pdf> [--ocr]")
        sys.exit(0)

    target = sys.argv[1]
    data = extract_pdf(target)
    # O PDF é lido como texto latino/cp1252 pelo extrator; gravar o JSON em UTF-8
    # evita mojibake ("Bárbaro" -> "B�rbaro") e preserva a acentuação para os gates de
    # verbatim (validate:conformance) e para a rastreabilidade PDF.
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    print(json.dumps(data, ensure_ascii=False, indent=2))
