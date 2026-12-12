#!/usr/bin/env python3
"""Mapeia cada ator de "Duelo de Dragões" para a edição da Revista Tormenta 20 onde a ficha aparece.

Entrada: `scripts/data/duelo-atores-valores.json` (nome, _id, pv) gerado do pack.
Saída:   `scripts/data/duelo-edicoes-bruto.json` — uma linha por (ator, edição, página) com
         `forte` = o PV impresso na página bate com o PV do ator.

Detalhe que já custou uma rodada: o livro imprime "Pontos De vIDa" em versalete, então a busca
tem de ser case-insensitive — comparar com "Pontos de Vida" literal descarta a página inteira e
o ator fica sem edição.

Uso: python scripts/mapa-duelo-edicoes.py
"""

import glob
import json
import re
import unicodedata

CAMINHO_PASTA = 'C:/Users/simoe/OneDrive/Documentos/t20/T20/Duelo_de_dragoes'
ENTRADA = 'scripts/data/duelo-atores-valores.json'
SAIDA = 'scripts/data/duelo-edicoes-bruto.json'

RE_PV = re.compile(r'pontos de vida\s+([\d.]+)', re.I)


def norm(texto):
    """Minúsculas sem acento e sem pontuação: o PDF quebra palavra e troca hífen por espaço."""
    s = unicodedata.normalize('NFD', str(texto or ''))
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r'[^a-z0-9]+', ' ', s.lower())
    return s.strip()


def para_int(bruto):
    return int(str(bruto).replace('.', '').replace(',', ''))


def main():
    atores = json.load(open(ENTRADA, encoding='utf-8'))
    por_nome = {}
    for ator in atores:
        por_nome.setdefault(norm(ator['nome']), []).append(ator)

    linhas = []
    for caminho in sorted(glob.glob(CAMINHO_PASTA + '/*.pdf')):
        edicao = int(re.search(r'(\d+)\.pdf$', caminho).group(1))
        doc = __import__('fitz').open(caminho)
        for numero, pagina in enumerate(doc, start=1):
            texto = pagina.get_text()
            if not RE_PV.search(texto):
                continue
            plano = re.sub(r'\s+', ' ', texto)
            plano_norm = norm(plano)
            pvs = [para_int(x) for x in RE_PV.findall(plano)]
            for chave, lista in por_nome.items():
                if not chave or chave not in plano_norm:
                    continue
                for ator in lista:
                    linhas.append({
                        'edicao': edicao,
                        'pagina': numero,
                        'nome': ator['nome'],
                        '_id': ator['_id'],
                        'pv': ator.get('pv'),
                        'forte': ator.get('pv') in pvs,
                    })
        doc.close()

    json.dump(linhas, open(SAIDA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    com_ocorrencia = len({l['_id'] for l in linhas})
    com_pv = len({l['_id'] for l in linhas if l['forte']})
    print(json.dumps({
        'ocorrencias': len(linhas),
        'atores_com_ocorrencia': com_ocorrencia,
        'atores_com_pv_batendo': com_pv,
        'atores_sem_ocorrencia': len(atores) - com_ocorrencia,
    }, ensure_ascii=False))


if __name__ == '__main__':
    main()
