#!/usr/bin/env python3
"""Extrator de blocos de ficha (ameaças) a partir do PDF, usando blocos com coordenadas.

Por que existe: a extração linear embaralha dois elementos que a ficha precisa —
(a) o par nome + linha de tipo/tamanho, que às vezes mora no MESMO bloco da Defesa
vizinha, e (b) a ordem de leitura de páginas de duas colunas. `scripts/lib/statblock-parser.js`
media 19 fichas em 275 páginas por isso. Aqui a ficha é recortada por BLOCOS:

  1. acha todo bloco que começa com `Defesa n, Fort +n, Ref +n, Von +n`;
  2. sobe até 8 blocos procurando a linha de tipo (`Monstro (lefeu) Grande`) e toma a
     linha imediatamente acima dela como nome;
  3. desce bloco a bloco até achar `ND n` (até 25 blocos);
  4. se o fluxo não achou o ND (na caixa de Ameaças ele fica no alto, ao lado do nome),
     procura o bloco `ND` mais próximo em Y do bloco do nome — nunca "o primeiro ND da
     página", que é do vizinho.

Nada é inferido: ficha sem nome, tipo, PV, atributos e ND é descartada e o motivo vai
para o JSON. A saída é matéria-prima de auditoria; não grava pack.

Uso:
  python scripts/extract-statblocks.py <arquivo.pdf> [--out saida.json] [--limite N]
  python scripts/extract-statblocks.py <arquivo.pdf> --debug-pagina 27
"""

import argparse
import json
import os
import re
import sys

try:
    import fitz  # PyMuPDF
except ImportError:  # pragma: no cover
    sys.exit('PyMuPDF ausente: pip install pymupdf')

# 'For' aparece no lugar de 'Fort' em alguns livros (Bestiario do Folclore):
# sem aceitar as duas formas, a ficha inteira do livro e ignorada.
RE_DEFESA = re.compile(r'Defesa\s+\d+\s*,\s*(?:Fort|For)\s*[+-]?\d+', re.I)
RE_PV = re.compile(r'(Pontos de Vida|PV)\s*:?\s*\d+', re.I)
RE_ND = re.compile(r'\bND\s+[\d/]+', re.I)
# O PDF imprime sinal negativo como U+2212 (−1), não como hífen. Sem aceitar os três traços,
# 453 fichas de Ameaças/Bestiário/Duelo/Guia/Deuses eram descartadas só por causa do sinal.
SINAL = r'[+\-−–—]?'
RE_ATRIBUTOS = re.compile(r'For\s*' + SINAL + r'\d+\s*,\s*Des\s*' + SINAL + r'\d+', re.I)
RE_TIPO = re.compile(
    r'^(Monstro|Humanoide|Animal|Construto|Esp[íi]rito|Morto-?[Vv]ivo|Drag[ãa]o|'
    r'Dem[ôo]nio|Elemental|Planta|Inseto|Aberra[çc][ãa]o|Gigante|Lefeu|Besta|'
    r'M[áa]quina|Necromante|Divindade|Avatar|Criatura|Bando|Enxame)\b',
    re.I,
)
RE_RUIDO = re.compile(
    r'\b(?:ND|Defesa|Pontos de Vida|Iniciativa|Deslocamento|Tesouro|Percep[çc][ãa]o|'
    r'Fort|Ref|Von|Corpo a Corpo|À Distância|Perícias|Equipamento|Magias)\b',
    re.I,
)


def limpa(texto):
    return re.sub(r'[ \t]+', ' ', (texto or '')).strip()


# A caixa de ficha de revista imprime o ND na MESMA linha do nome ("Varu Amaldicoada    ND 7").
# RE_RUIDO rejeita qualquer linha que contenha "ND", entao o nome era perdido e a linha de prosa
# acima dele acabava virando nome ("agredindo qualquer um proximo..."). Separar o rotulo antes
# de validar devolve o nome impresso - e o ND continua vindo do bloco, nao do palpite.
RE_NOME_COM_ND = re.compile(r'^(?P<nome>\S.*?)\s{2,}(?P<nd>ND\s+[\d/]+)\s*$', re.I)
RE_ND_NO_FIM = re.compile(r'^(?P<nome>.*?)\s*\bND\s+[\d/]+\s*$', re.I)


def nome_sem_nd(linha):
    """Devolve o nome sem o rotulo `ND x` que a diagramacao cola nele."""
    texto = limpa(linha)
    m = RE_NOME_COM_ND.match(texto) or RE_ND_NO_FIM.match(texto)
    if m:
        return limpa(m.group('nome'))
    return texto


def blocos(pagina):
    """Blocos de texto com coordenadas, em ordem de leitura aproximada."""
    saida = []
    for b in pagina.get_text('blocks'):
        texto = b[4] or ''
        if not texto.strip() or texto.lstrip().startswith('<image'):
            continue
        saida.append({'x0': b[0], 'y0': b[1], 'x1': b[2], 'y1': b[3], 'texto': texto})
    saida.sort(key=lambda b: (round(b['y0'] / 8), b['x0']))
    return saida


def sobrepoe(a, b):
    ini = max(a['x0'], b['x0'])
    fim = min(a['x1'], b['x1'])
    if fim <= ini:
        return 0.0
    menor = min(a['x1'] - a['x0'], b['x1'] - b['x0']) or 1
    return (fim - ini) / menor


def nome_e_tipo(bloco_texto):
    """Devolve (nome, linha_de_tipo) a partir das linhas de um bloco."""
    linhas = [limpa(l) for l in bloco_texto.splitlines() if limpa(l)]
    for i, linha in enumerate(linhas):
        if RE_TIPO.match(linha) and i >= 1:
            nome = nome_sem_nd(linhas[i - 1])
            # "(ND 1/2)" é rótulo, não nome de criatura.
            if re.match(r'^\(?\s*ND', nome, re.I):
                continue
            if 3 <= len(nome) <= 70 and not RE_RUIDO.search(nome):
                return nome, linha
    return None, None


def ordem_de_leitura(lista):
    """Blocos na ordem em que o leitor vê a página: coluna por coluna, de cima para baixo.

    `blocos()` ordena por faixa de Y e depois por X, o que serve para recortar a ficha mas NÃO é
    ordem de leitura em página de duas colunas. A diferença importa: em Ameaças de Arton p. 22 a
    linha de atributos do Bruxo (ND 6) fica na coluna da direita, ACIMA da `Defesa` do Arquibruxo
    (ND 14) — por proximidade ela iria para a criatura errada. Aqui as colunas são agrupadas por X
    e ordenadas da esquerda para a direita, cada uma de cima para baixo.
    """
    colunas = []
    for bloco in sorted(lista, key=lambda b: b['x0']):
        if colunas and bloco['x0'] - colunas[-1][0] <= 60:
            colunas[-1][1].append(bloco)
        else:
            colunas.append([bloco['x0'], [bloco]])
    ordem = []
    for _, blocos_da_coluna in colunas:
        ordem.extend(sorted(blocos_da_coluna, key=lambda b: b['y0']))
    return ordem


def bloco_de_atributos(bloco, ordem, usados):
    """Bloco de atributos da ficha, buscado na ordem de leitura em colunas.

    A linha `For 2, Des 3, ...` vive num bloco próprio e pode estar em outra coluna — sempre DEPOIS
    da `Defesa` da criatura e ANTES da `Defesa` da próxima. A busca respeita essa janela e consome
    cada bloco de atributos uma vez só.
    """
    try:
        inicio = next(i for i, b in enumerate(ordem) if b is bloco)
    except StopIteration:
        return None
    for outro in ordem[inicio + 1:]:
        achatado = re.sub(r'\s+', ' ', outro['texto'])
        if RE_DEFESA.search(achatado):
            return None
        if not RE_ATRIBUTOS.search(achatado):
            continue
        if id(outro) in usados:
            return None
        usados.add(id(outro))
        return outro['texto']
    return None


def fichas_da_pagina(numero, pagina):
    lista = blocos(pagina)
    ordem = ordem_de_leitura(lista)
    achadas = []
    usados_atributos = set()
    for i, bloco in enumerate(lista):
        achatado_bloco = re.sub(r'\s+', ' ', bloco['texto'])
        if not RE_DEFESA.search(achatado_bloco):
            continue
        nome = tipo = None
        # Monta o prefixo da ficha com as linhas dos blocos vizinhos acima da Defesa:
        # em alguns livros o nome, o "(ND x)" e a linha de tipo ficam em blocos
        # separados, então olhar um único bloco perde a ficha.
        prefixo = []
        for j in range(max(i - 3, 0), i):
            if sobrepoe(bloco, lista[j]) < 0.3:
                continue
            prefixo.extend([limpa(l) for l in lista[j]['texto'].splitlines() if limpa(l)])
        linhas = [limpa(l) for l in bloco['texto'].splitlines() if limpa(l)]
        pos_defesa = next((k for k, l in enumerate(linhas) if RE_DEFESA.search(l)), None)
        if pos_defesa is not None:
            prefixo.extend(linhas[:pos_defesa])
        for k, linha in enumerate(prefixo):
            if not RE_TIPO.match(linha) or k == 0:
                continue
            # Volta sobre rótulos "(ND 1/2)" até achar o nome de verdade.
            pos = k - 1
            while pos >= 0 and re.match(r'[(]? *ND', prefixo[pos], re.I):
                pos -= 1
            if pos < 0:
                continue
            candidato = nome_sem_nd(prefixo[pos])
            if 3 <= len(candidato) <= 70 and not RE_RUIDO.search(candidato):
                nome, tipo = candidato, linha
                break
        if not nome:
            # Fallback: o nome estava no rotulo "Nome    ND x" e a linha acima era prosa.
            linha_tipo = next((l for l in prefixo if RE_TIPO.match(l)), None)
            if linha_tipo:
                for item in reversed(prefixo):
                    if not RE_NOME_COM_ND.match(limpa(item)):
                        continue
                    candidato = nome_sem_nd(item)
                    if 3 <= len(candidato) <= 70 and not RE_RUIDO.search(candidato):
                        nome, tipo = candidato, linha_tipo
                        break
        if not nome:
            continue

        partes = [bloco['texto']]
        # Corpo da ficha: desce enquanto o bloco estiver logo abaixo da Defesa (mesma
        # coluna/faixa) e para em Equipamento/Tesouro, que fecham a caixa.
        limite_y = bloco['y1'] + 220
        for j in range(i + 1, min(i + 20, len(lista))):
            vizinho = lista[j]
            if vizinho['y0'] > limite_y:
                break
            if sobrepoe(bloco, vizinho) < 0.3:
                continue
            partes.append(vizinho['texto'])
            if re.match(r'^(Equipamento|Tesouro)\b', limpa(vizinho['texto']), re.I):
                break

        # ND: o rótulo da caixa fica na mesma faixa horizontal da criatura, à direita
        # do nome e próximo em Y da Defesa. Escolher por distância (e não "o primeiro
        # ND abaixo") evita herdar o ND da ficha vizinha na mesma página.
        nd = None
        melhor = None
        for outro in lista:
            casou = RE_ND.search(re.sub(r'\s+', ' ', outro['texto']))
            if not casou:
                continue
            distancia = abs(outro['y0'] - bloco['y0'])
            if distancia <= 150 and (melhor is None or distancia < melhor[0]):
                melhor = (distancia, outro)
        if melhor:
            nd = RE_ND.search(re.sub(r'\s+', ' ', melhor[1]['texto'])).group(0)
            if melhor[1]['texto'] not in partes:
                partes.append(melhor[1]['texto'])

        texto = '\n'.join(limpa(p) for p in partes)
        achatado = re.sub(r'\s+', ' ', texto)
        if not RE_ATRIBUTOS.search(achatado):
            por_caixa = bloco_de_atributos(bloco, ordem, usados_atributos)
            if por_caixa:
                partes.append(por_caixa)
                texto = '\n'.join(limpa(p) for p in partes)
                achatado = re.sub(r'\s+', ' ', texto)
        faltando = []
        if not nd:
            faltando.append('ND')
        if not RE_PV.search(achatado):
            faltando.append('PV')
        if not RE_ATRIBUTOS.search(achatado):
            faltando.append('atributos')
        achadas.append({
            'pagina': numero,
            'nome': nome,
            'tipo_linha': tipo,
            'nd': nd,
            'texto': texto,
            'faltando': faltando,
        })
    return achadas


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pdf')
    ap.add_argument('--out')
    ap.add_argument('--limite', type=int, default=0)
    ap.add_argument('--debug-pagina', type=int, default=0)
    args = ap.parse_args()

    doc = fitz.open(args.pdf)
    if args.debug_pagina:
        for ficha in fichas_da_pagina(args.debug_pagina, doc[args.debug_pagina - 1]):
            print(json.dumps(ficha, ensure_ascii=False)[:500])
        return

    fichas = []
    for numero, pagina in enumerate(doc, start=1):
        if args.limite and numero > args.limite:
            break
        fichas.extend(fichas_da_pagina(numero, pagina))
    doc.close()

    completas = [f for f in fichas if not f['faltando']]
    resumo = {
        'pdf': args.pdf,
        'fichas': len(fichas),
        'completas': len(completas),
        'incompletas': len(fichas) - len(completas),
        'paginas_com_ficha': len({f['pagina'] for f in fichas}),
    }
    print(json.dumps(resumo, ensure_ascii=False))
    if args.out:
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        with open(args.out, 'w', encoding='utf-8') as fh:
            json.dump({'resumo': resumo, 'fichas': fichas}, fh, ensure_ascii=False, indent=1)
        print('-> ' + args.out)
    else:
        for ficha in fichas[:5]:
            print(f"p.{ficha['pagina']} {ficha['nome']} | {ficha['tipo_linha']} | {ficha['nd']}")


if __name__ == '__main__':
    main()
