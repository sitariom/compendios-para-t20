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
# A caixa de ficha separa a Defesa das resistências com `;` nas Breves Jornadas
# (`Defesa 15; Fort +4, Ref +8, Von +1`) e com `,` nos livros. Exigir vírgula apagava a ficha
# inteira daquele formato: nenhuma página casava e o material ficava "sem ator" sem prova.
RE_DEFESA = re.compile(r'Defesa\s+\d+\s*[;,]?\s*(?:Fort|For)\s*[+-]?\d+', re.I)
RE_PV = re.compile(r'(Pontos de Vida|PV)\s*:?\s*\d+', re.I)
RE_ND = re.compile(r'\bND\s+[\d/\u00bd\u2153\u2154]+', re.I)
# O PDF imprime sinal negativo como U+2212 (−1), não como hífen. Sem aceitar os três traços,
# 453 fichas de Ameaças/Bestiário/Duelo/Guia/Deuses eram descartadas só por causa do sinal.
SINAL = r'[+\-−–—]?'
# `Int —` é o valor IMPRESSO de quem não tem o atributo (construto, colosso). Exigir dígito
# derrubava a linha dos seis atributos e a ficha nascia incompleta mesmo com tudo impresso.
VALOR = r'(?:' + SINAL + r'\d+|—|–|-)'
RE_ATRIBUTOS = re.compile(r'For\s*' + VALOR + r'\s*,\s*Des\s*' + VALOR, re.I)
# Ficha completa imprime os SEIS atributos na mesma linha. A checagem frouxa (só `For n, Des n`)
# aceitava prosa que cita atributos de outra criatura — "Os mortos-vivos têm For 2, Des 2 ..." —
# como ficha completa, e o ator nascia sem atributo nenhum.
RE_ATRIBUTOS_LINHA = re.compile(
    r'For\s*' + VALOR + r'\s*,\s*Des\s*' + VALOR + r'\s*,\s*Con\s*' + VALOR +
    r'\s*,\s*Int\s*' + VALOR + r'\s*,\s*Sab\s*' + VALOR + r'\s*,\s*Car\s*' + VALOR,
    re.I,
)
RE_TIPO = re.compile(
    r'^(Monstro|Humanoide|Animal|Construto|Esp[íi]rito|Morto-?[Vv]ivo|Drag[ãa]o|'
    r'Dem[ôo]nio|Elemental|Planta|Inseto|Aberra[çc][ãa]o|Gigante|Lefeu|Besta|'
    r'M[áa]quina|Necromante|Divindade|Avatar|Criatura|Bando|Enxame)\b',
    re.I,
)
# A ficha de revista (Dragon Brasil) imprime a linha de tipo no formato `raça nível, tamanho`
# — "Humano 4, Médio", "Anão 10, Médio" — que não é nenhuma das palavras de RE_TIPO. Sem aceitar
# essa forma, o recorte acha a `Defesa` mas nunca o tipo, e a ficha inteira é descartada.
RE_TIPO_AMPLO = re.compile(
    r'^[A-ZÀ-Ú][\wÀ-ú\'’-]+(?:\s*\([^)]{2,40}\))?\s+\d{1,2}\s*,\s*'
    r'(?:Min[úu]sculo|Pequeno|M[ée]dio|Grande|Enorme|Colossal|Imenso)\b'
)
# Terceira forma, de DB-0178: `raça tamanho` sem nível e sem vírgula — "Minotauro Médio",
# "Elfo Médio". Exigir a LINHA INTEIRA (e o tamanho no fim) é o que impede prosa e nome de
# perícia ("Escudo Leve") de virarem tipo.
RE_TIPO_RACA_SIMPLES = re.compile(
    r"^[A-ZÀ-Ú][\wÀ-ú'’-]+(?:\s*\([^)]{2,40}\))?\s+"
    r'(?:Min[úu]sculo|Pequeno|M[ée]dio|Grande|Enorme|Colossal|Imenso)\s*$',
    re.I,
)
RE_RUIDO = re.compile(
    r'(?:\bND\s*[\d/]|\b(?:ND|Defesa|Pontos de Vida|Iniciativa|Deslocamento|Tesouro|'
    r'Percep[çc][ãa]o|Fort|Ref|Von|Corpo a Corpo|À Distância|Perícias|Equipamento|Magias)\b)',
    re.I,
)
# Rótulo de sistema impresso como título da caixa (`Tormenta20    ND 7`): o nome da criatura
# está no título do artigo, não no bloco — aceitar o rótulo criaria ator chamado "Tormenta20".
RE_SISTEMA = re.compile(
    r'^(?:Tormenta\s*20|T20|TRPG|3D&T|Savage Worlds|Mutantes\s*&?\s*Malfeitores|M&M|'
    r'Dragon Age|D&D|D20|Pathfinder|Starfinder|The Expanse|Ordem Paranormal|'
    r'Dungeons\s*&\s*Dragons|Call of Cthulhu|GURPS)\b',
    re.I,
)


def eh_linha_de_tipo(linha):
    """Linha de tipo/tamanho da ficha, nas três formas que os livros usam."""
    return bool(RE_TIPO.match(linha) or RE_TIPO_AMPLO.match(linha) or RE_TIPO_RACA_SIMPLES.match(linha))


VALOR_CHARS = r'[+\-−–—]?\d'

RE_TAMANHO = re.compile(r'\b(?:Min[úu]sculo|Pequeno|M[ée]dio|Grande|Enorme|Colossal|Imenso)\b', re.I)


def eh_criatura_nova(texto_bloco):
    """O bloco ABRE outra criatura? Usado para não herdar o corpo/atributos do vizinho.

    `eh_linha_de_tipo` sozinho não serve: RE_TIPO casa por prefixo e uma habilidade de raça
    ("Criatura das Profundezas. Você recebe visão no escuro…") virava linha de tipo, cortando o
    bloco de atributos de verdade. Linha de tipo de ficha sempre traz o tamanho ao lado.
    """
    primeira = limpa(texto_bloco).splitlines()[0] if limpa(texto_bloco) else ''
    return eh_linha_de_tipo(primeira) and bool(RE_TAMANHO.search(primeira))



def limpa(texto):
    # A revista fecha a linha de tipo com espaço não separável (`Monstro 2, Minúsculo\xa0`). Sem
    # tratá-lo a linha não casa com o padrão de tipo e a ficha perde nome e tipo.
    return re.sub(r'[ \u00a0\t]+', ' ', (texto or '')).strip()


# A caixa de ficha de revista imprime o ND na MESMA linha do nome ("Varu Amaldicoada    ND 7").
# RE_RUIDO rejeita qualquer linha que contenha "ND", entao o nome era perdido e a linha de prosa
# acima dele acabava virando nome ("agredindo qualquer um proximo..."). Separar o rotulo antes
# de validar devolve o nome impresso - e o ND continua vindo do bloco, nao do palpite.
RE_NOME_COM_ND = re.compile(r'^(?P<nome>\S.*?)\s{2,}(?P<nd>\(?\s*ND\s+[\d/]+\s*\)?)\s*$', re.I)
RE_ND_NO_FIM = re.compile(r'^(?P<nome>.*?)\s*\(?\bND\s+[\d/]+\)?\s*$', re.I)


def nome_sem_nd(linha):
    """Devolve o nome sem o rotulo `ND x` que a diagramacao cola nele."""
    texto = limpa(linha)
    m = RE_NOME_COM_ND.match(texto) or RE_ND_NO_FIM.match(texto)
    if m:
        return limpa(m.group('nome'))
    return texto


def normalizar_versalete(nome):
    """Normaliza títulos em versalete misto do PDF (ex.: 'aranha GIGanTe' -> 'Aranha Gigante')."""
    if not nome:
        return nome
    tem_versalete = nome[0].islower() or len(re.findall(r'[a-zà-ú][A-ZÀ-Ú]', nome)) >= 2
    if not tem_versalete:
        return nome
    preps = {'de', 'do', 'da', 'dos', 'das', 'e', 'em', 'o', 'a', 'os', 'as', 'com', 'para', 'sob'}
    palavras = nome.split()
    saida = []
    for idx, p in enumerate(palavras):
        low = p.lower()
        if idx > 0 and low in preps:
            saida.append(low)
        else:
            saida.append(low[:1].upper() + low[1:])
    return ' '.join(saida)


def nome_valido(nome):
    """Um nome de criatura aceito por todos os caminhos do recorte.

    Antes cada caminho repetia `3 <= len <= 70 and not RE_RUIDO`, e uma linha de PROSA que
    terminava em `ND 2` (ou que estava logo acima da linha de tipo) entrava como nome — o ator
    nascia chamado "ainda não foi corroborada.". Nome de ficha é título: curto, começa em
    maiúscula (ou versalete misto com maiúsculas internas), não termina em pontuação de frase e
    não é rótulo de sistema.
    """
    nome = limpa(nome)
    if not (3 <= len(nome) <= 70) or len(nome.split()) > 6:
        return False
    if nome[-1] in '.,;:!?':
        return False
    if RE_RUIDO.search(nome) or RE_SISTEMA.match(nome):
        return False
    if re.match(r'^(?:de|do|da|dos|das|e|ou|em|para|com|que|um|uma|os|as)\b', nome, re.I):
        return False
    tem_versalete_misto = any(c.isupper() for c in nome) and nome[0].islower()
    if not (nome[0].isupper() or nome[0].isdigit() or tem_versalete_misto):
        return False
    return True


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
        # Linha de tipo de ficha SEMPRE traz o tamanho ao lado ("Monstro (dragão) Colossal").
        # RE_TIPO casa por prefixo e por isso aceitava PROSA ("dragão capaz de enfrentá-la.") como
        # tipo — a DB #207 p. 44 perdia o Vhagar e nascia com nome de fragmento de frase.
        if eh_linha_de_tipo(linha) and RE_TAMANHO.search(linha) and i >= 1:
            nome = nome_sem_nd(linhas[i - 1])
            # "(ND 1/2)" é rótulo, não nome de criatura.
            if re.match(r'^\(?\s*ND', nome, re.I):
                continue
            if nome_valido(nome):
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
        if RE_SO_NUMERO.match(achatado.strip()):
            continue  # rodapé do caderno no meio da ordem de leitura
        # Linha de tipo completa = começou outra criatura: os atributos dela não são desta.
        if eh_criatura_nova(outro['texto']):
            return None
        if not RE_ATRIBUTOS.search(achatado):
            continue
        if id(outro) in usados:
            return None
        usados.add(id(outro))
        return outro['texto']
    return None


RE_ROTULO_ND = re.compile(r'^\s*ND\s+[\d/\u00bd\u2153\u2154]+\s*$', re.I)
# Rodapé do caderno: o número da página impressa chega como bloco próprio ("66   67", uma
# página dupla por arquivo). Não é corpo de ficha e não pode entrar no texto do ator.
RE_SO_NUMERO = re.compile(r'^\d{1,3}(?:\s+\d{1,3})?$')
FRACOES = {'\u00bd': '1/2', '\u2153': '1/3', '\u2154': '2/3', '\u00bc': '1/4', '\u00be': '3/4'}


def nd_normalizado(rotulo):
    """`ND ½` → `ND 1/2`: o ND é lido por expressão que espera dígitos e barra."""
    texto = limpa(rotulo).strip('() ')
    for chave, valor in FRACOES.items():
        texto = texto.replace(chave, valor)
    m = re.match(r'^ND\s*([\d/]+)\s*$', texto, re.I)
    return 'ND ' + m.group(1) if m else texto



def cabecalho_com_nd(texto):
    """Título de ficha de revista: 1–2 linhas curtas com o nome e a última linha só `ND n`.

    Em Dragon Brasil o título é diagramado em versalete e o extrator o cola no FIM do bloco de
    prosa anterior:

        '...grupo de mercenários.\\nSoldado \\nMercenário \\nND 1'

    Devolve `(nome, rótulo_nd)` ou `None`. O nome só é aceito se cada linha for um pedaço de
    título (curta, sem pontuação de fim de frase): prosa que termina sem ponto não vira nome.
    """
    linhas = [limpa(l) for l in (texto or '').splitlines() if limpa(l)]
    if not linhas:
        return None
    # Forma de DB-0178: o nome e o ND vêm na MESMA linha, colados no bloco de seção —
    # `'NPCs & Criaturas\nSoldado Minotauro        ND 1/3'`. O separador é ESPAÇAMENTO LARGO, e
    # `limpa()` o colapsa para um espaço: a checagem tem de ser na linha crua, senão o padrão
    # `\s{2,}` nunca casa e 3 páginas com marcador de ator ficam sem ficha.
    bruta = next((l for l in reversed((texto or '').splitlines()) if l.strip()), '')
    m_colado = RE_NOME_COM_ND.match(bruta.strip('\n')) or RE_NOME_COM_ND.match(limpa(bruta))
    if m_colado:
        candidato = nome_sem_nd(bruta)
        if nome_valido(candidato):
            return candidato, nd_normalizado(m_colado.group('nd'))
        return None
    if len(linhas) < 2 or not RE_ROTULO_ND.match(linhas[-1]):
        return None
    nomes = []
    for linha in reversed(linhas[:-1]):
        if len(linha) > 34 or len(linha.split()) > 3 or linha[-1] in '.,;:!?':
            break
        nomes.insert(0, linha)
        if len(nomes) == 2:
            break
    if not nomes:
        return None
    nome = nome_sem_nd(' '.join(nomes))
    if not nome_valido(nome):
        return None
    return nome, limpa(linhas[-1])


def cabecalho_pendente(pagina):
    """Título impresso no fim de uma coluna/página cuja caixa (`Defesa`…) continua na página seguinte.

    Em Dragon Brasil a ficha do Capitão Mercenário (ND 8) tem o título no fim da p. 43 e a caixa
    inteira na p. 44; em Ghanor (`PUB-GHANOR-RPG` p. 247) o título fica na coluna direita enquanto
    a coluna esquerda já teve `Defesa`. Só é pendente o título sem `Defesa` abaixo dele na mesma
    coluna da página.
    """
    lista = blocos(pagina)
    defesas = [b for b in lista if RE_DEFESA.search(re.sub(r'\s+', ' ', b['texto']))]
    candidatos = []
    for b in lista:
        tem_defesa_abaixo_na_coluna = any(
            sobrepoe(b, d) >= 0.3 and d['y0'] > b['y0'] for d in defesas
        )
        if tem_defesa_abaixo_na_coluna:
            continue
        titulo = cabecalho_com_nd(b['texto'])
        if titulo:
            candidatos.append((b['x0'], b['y0'], titulo))
    if not candidatos:
        return None
    candidatos.sort(key=lambda c: (c[0], c[1]))
    return candidatos[-1][2]


RE_CORPO_A_CORPO = re.compile(r'[Cc]or[Pp]o a [Cc]or[Pp]o\s+[A-ZÀ-Ú]')

# Campos que a caixa imprime em coluna separada do cabeçalho. A ordem é a da ficha.
RE_TESOURO_LINHA = re.compile(r'[Tt]esouro\s+\S')

CAMPOS_DA_CAIXA = (
    ('PV', RE_PV),
    ('ataque', RE_CORPO_A_CORPO),
    ('atributos', RE_ATRIBUTOS_LINHA),
    ('tesouro', RE_TESOURO_LINHA),
)


def costurar_campos_da_caixa(bloco, lista, partes, achatado):
    """Junta o corpo da ficha que a diagramação colocou na coluna vizinha da caixa.

    A ficha de revista é uma caixa com duas colunas internas: o cabeçalho (tipo, Iniciativa,
    Defesa) numa e o corpo (PV, ataques, atributos, tesouro) na outra. O corpo pode começar bem
    ACIMA do cabeçalho no eixo Y — em DB-0207 p. 45 o Vermax tem a `Defesa` em y 595 e o
    `Corpo a Corpo` em y 68; em DB-0201 p. 38 o Haku tem o PV 220pt acima da `Defesa`.

    Regra: só procura o que FALTA e numa coluna vizinha (100..700pt de distância horizontal: a MESMA
    coluna fica de fora, senão a costura pega o tesouro da ficha vizinha). A coluna vizinha pode estar
    dos dois lados — o Vaghar tem o cabeçalho na direita e o tesouro na esquerda (DB-0207 p. 44).
    dentro de uma janela vertical folgada. Bloco que traz `Defesa` é outra criatura e fica fora.
    """
    def achatado_de(b):
        return re.sub(r'\s+', ' ', b['texto'])

    usados = {id(p) for p in partes}
    for _, rx in CAMPOS_DA_CAIXA:
        if rx.search(achatado):
            continue
        candidatos = [
            b for b in lista
            if b is not bloco
            and id(b['texto']) not in usados
            and rx.search(achatado_de(b))
            and not RE_DEFESA.search(achatado_de(b))
            and 100 <= abs(b['x0'] - bloco['x0']) <= 700
            and bloco['y0'] - 600 <= b['y0'] <= bloco['y1'] + 80
        ]
        if not candidatos:
            continue
        candidatos.sort(key=lambda b: abs(b['y0'] - bloco['y0']))
        partes = partes + [candidatos[0]['texto']]
        achatado = re.sub(r'\s+', ' ', '\n'.join(limpa(p) for p in partes))
    return partes


def fichas_da_pagina(numero, pagina, pendente=None):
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
        # Os três blocos mais próximos ACIMA **na mesma coluna**. A janela por índice (i-3..i-1)
        # pegava blocos de colunas vizinhas quando elas se intercalavam na ordem de `blocos()` e
        # deixava de fora o título que estava logo acima: em DB-0218 p. 67 o nome ("Pirata") fica
        # no fim do bloco de seção e o tipo abre o bloco seguinte, e a janela trazia a coluna 2.
        acima = [b for b in lista if b['y0'] < bloco['y0'] and sobrepoe(bloco, b) >= 0.3]
        acima.sort(key=lambda b: b['y0'])
        for vizinho in acima[-3:]:
            prefixo.extend([limpa(l) for l in vizinho['texto'].splitlines() if limpa(l)])
        linhas = [limpa(l) for l in bloco['texto'].splitlines() if limpa(l)]
        pos_defesa = next((k for k, l in enumerate(linhas) if RE_DEFESA.search(l)), None)
        if pos_defesa is not None:
            prefixo.extend(linhas[:pos_defesa])
        nd = None
        cabecalho = None
        for k, linha in enumerate(prefixo):
            # O tamanho é obrigatório aqui também: sem ele a PROSA da caixa anterior entrava
            # como tipo — em DB-0207 p. 44 "dragão capaz de enfrentá-la." casava `Drag[ãa]o` e
            # o Vhagar nascia com o nome `Aemond, talvez não haja nenhum outro`.
            if not RE_TIPO.match(linha) or not RE_TAMANHO.search(linha) or k == 0:
                continue
            # Volta sobre rótulos "(ND 1/2)" até achar o nome de verdade.
            pos = k - 1
            while pos >= 0 and re.match(r'[(]? *ND', prefixo[pos], re.I):
                if nd is None:
                    m_nd = RE_ND.search(prefixo[pos])
                    if m_nd:
                        nd = nd_normalizado(m_nd.group(0))
                pos -= 1
            if pos < 0:
                continue
            candidato = nome_sem_nd(prefixo[pos])
            if nome_valido(candidato):
                nome, tipo = candidato, linha
                if nd is None:
                    m_nd = RE_ND.search(prefixo[pos])
                    if m_nd:
                        nd = nd_normalizado(m_nd.group(0))
                break
        if not nome:
            # Fallback: o nome estava no rotulo "Nome    ND x" e a linha acima era prosa.
            linha_tipo = next((l for l in prefixo if RE_TIPO.match(l)), None)
            if linha_tipo:
                for item in reversed(prefixo):
                    if not RE_NOME_COM_ND.match(limpa(item)):
                        continue
                    candidato = nome_sem_nd(item)
                    if nome_valido(candidato):
                        nome, tipo = candidato, linha_tipo
                        break
        if not nome:
            # Título de ficha de revista: nome + `ND n` no fim do bloco de prosa acima, e a linha
            # de tipo abrindo o bloco da `Defesa`. Só vale o título mais próximo ACIMA na mesma
            # coluna — herdar o título de outra coluna criaria ficha com nome do vizinho.
            candidatos = []
            for vizinho in lista:
                if vizinho is bloco or vizinho['y0'] >= bloco['y0']:
                    continue
                if sobrepoe(bloco, vizinho) < 0.3:
                    continue
                titulo = cabecalho_com_nd(vizinho['texto'])
                if titulo:
                    candidatos.append((vizinho['y0'], titulo, vizinho))
            if candidatos:
                candidatos.sort(key=lambda c: c[0])
                _, (nome_titulo, rotulo_nd), bloco_titulo = candidatos[-1]
                linha_tipo = next((l for l in linhas if eh_linha_de_tipo(l)), None)
                if not linha_tipo:
                    # Breves Jornadas (DB-0191/0218/0225): a linha de tipo abre um bloco próprio
                    # ACIMA da `Defesa` — "Monstro 2, Minúsculo" separado por um espaço de bloco.
                    # Olhar só o bloco da Defesa descartava a ficha inteira.
                    linha_tipo = next((l for l in prefixo if eh_linha_de_tipo(l)), None)
                if linha_tipo:
                    nome, tipo = nome_titulo, linha_tipo
                    nd = nd_normalizado(rotulo_nd)
                    cabecalho = bloco_titulo['texto']
        if not nome and pendente:
            # Título da página anterior: só vale para a PRIMEIRA caixa da página (em ordem de leitura),
            # que é a continuação dele.
            defesas = [b for b in ordem if RE_DEFESA.search(re.sub(r'\s+', ' ', b['texto']))]
            if defesas and defesas[0] is bloco:
                linha_tipo = next((l for l in linhas if eh_linha_de_tipo(l)), None)
                if not linha_tipo:
                    linha_tipo = next((l for l in prefixo if eh_linha_de_tipo(l)), None)
                if linha_tipo:
                    nome, tipo = pendente[0], linha_tipo
                    nd = pendente[1]
        if not nome:
            continue

        partes = [bloco['texto']]
        # Corpo da ficha: desce enquanto o bloco estiver abaixo da Defesa (mesma coluna) e para em
        # Equipamento/Tesouro, que fecham a caixa.
        limite_y = bloco['y1'] + 450
        for j in range(i + 1, min(i + 30, len(lista))):
            vizinho = lista[j]
            if vizinho['y0'] > limite_y:
                break
            if sobrepoe(bloco, vizinho) < 0.3:
                continue
            achatado_viz = re.sub(r'\s+', ' ', vizinho['texto'])
            if RE_SO_NUMERO.match(achatado_viz.strip()):
                continue  # rodapé do caderno ("66   67")
            # Outra criatura começa aqui: linha de tipo ou outra `Defesa`. Sem esse corte a
            # caixa do vizinho entrava no texto (o Pua'Kai recebia PV 625 e o Ataque Furtivo
            # da Mimicasa) e o ator nascia com números de outra ficha.
            if RE_DEFESA.search(achatado_viz) or eh_criatura_nova(vizinho['texto']):
                break
            partes.append(vizinho['texto'])
            if re.match(r'^(Equipamento|Tesouro)\b', limpa(vizinho['texto']), re.I):
                break

        # ND: o rótulo da caixa fica na mesma faixa horizontal da criatura, à direita
        # do nome e próximo em Y da Defesa. Escolher por distância (e não "o primeiro
        # ND abaixo") evita herdar o ND da ficha vizinha na mesma página. Quando o ND já veio
        # do título (ficha de revista), a busca por proximidade é o vizinho de coluna: não roda.
        # A regra "mais perto do bloco da `Defesa`" escolhia o ND da ficha de BAIXO quando as
        # duas dividem a página: em DB-0207 p. 37 a Defesa de Arrax (y 260) fica a 6pt do
        # `ND 14` do Asaprata e a 22pt do próprio `ND 6`. O ND impresso pertence ao TÍTULO —
        # fica na mesma faixa Y do nome, à direita dele —, então a âncora é o nome e a
        # candidata precisa cair DENTRO da coluna da ficha.
        topo = bloco['y0']
        for vizinho in acima:
            if any(limpa(l) == nome for l in vizinho['texto'].splitlines()):
                topo = vizinho['y0']
        # Largura mínima de 150pt para reconhecer a coluna vizinha: o próprio `ND n` da ficha
        # fica ~180pt à direita do início da coluna e seria confundido com ela (Arrax, p. 37).
        direitas = [
            b['x0'] for b in lista
            if b['x0'] >= bloco['x0'] + 150 and not RE_ROTULO_ND.match(re.sub(r'\s+', ' ', b['texto']).strip())
        ]
        limite_direita = min(direitas) if direitas else bloco['x0'] + 400
        melhor = None
        for outro in lista:
            casou = RE_ND.search(re.sub(r'\s+', ' ', outro['texto']))
            if not casou:
                continue
            if not (bloco['x0'] - 5 <= outro['x0'] < limite_direita):
                continue
            distancia = abs(outro['y0'] - topo)
            if distancia <= 45 and (melhor is None or distancia < melhor[0]):
                melhor = (distancia, outro)
        if melhor is None:
            # Diagramação em que o ND abre a caixa, colado na Defesa: mantém a janela antiga,
            # mas só aceita o rótulo que está ACIMA do corpo da ficha (o de baixo é do vizinho).
            for outro in lista:
                casou = RE_ND.search(re.sub(r'\s+', ' ', outro['texto']))
                if not casou or outro['y0'] > bloco['y0'] + 10:
                    continue
                distancia = abs(outro['y0'] - bloco['y0'])
                if distancia <= 150 and (melhor is None or distancia < melhor[0]):
                    melhor = (distancia, outro)
        if melhor and nd is None:
            nd = nd_normalizado(RE_ND.search(re.sub(r'\s+', ' ', melhor[1]['texto'])).group(0))
            if melhor[1]['texto'] not in partes:
                partes.append(melhor[1]['texto'])

        texto = '\n'.join(limpa(p) for p in partes)
        achatado = re.sub(r'\s+', ' ', texto)
        # Caixa de ficha em DUAS colunas internas: o cabeçalho (tipo, Iniciativa, Defesa) fica na
        # coluna da esquerda e o corpo (PV, ataques, atributos, tesouro) na da direita, com o corpo
        # podendo começar ACIMA do cabeçalho no eixo Y. Em DB-0207 p. 45 o Vermax tem a `Defesa` em
        # y 595 e o `Corpo a Corpo` em y 68 da coluna vizinha; em DB-0201 p. 38 o Haku tem o PV a
        # 220pt acima da Defesa. Ler só o que está abaixo da Defesa perdia a ficha inteira.
        partes = costurar_campos_da_caixa(bloco, lista, partes, achatado)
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
        if not RE_ATRIBUTOS_LINHA.search(achatado):
            faltando.append('atributos')
        achadas.append({
            'pagina': numero,
            'nome': normalizar_versalete(nome),
            'tipo_linha': tipo,
            'nd': nd,
            'texto': texto,
            'faltando': faltando,
            'cabecalho': cabecalho,
            'y1': bloco['y1'],
            'pagina_altura': pagina.rect.height,
        })
    return achadas


RE_FIM_DE_CORPO = re.compile(r'Per[íi]cias|Equipamento|Tesouro', re.I)


def _faltando(texto, nd):
    achatado = re.sub(r'\s+', ' ', texto)
    faltando = []
    if not nd:
        faltando.append('ND')
    if not RE_PV.search(achatado):
        faltando.append('PV')
    if not RE_ATRIBUTOS.search(achatado):
        faltando.append('atributos')
    return faltando


def continuacao_de_corpo(ficha, proxima):
    """Corpo da ficha que estourou a página: ataque, atributos e perícias no topo da seguinte.

    Em Dragon Brasil a caixa do Javaporco Gigante (ND 1, p. 62) termina em `Deslocamento` no pé
    da coluna e continua na p. 63 com `Corpo a Corpo ...` e `for 16, Des 10, ...`. Sem juntar as
    duas metades a ficha fica sem atributos e o ator não nasce — e a fonte TEM a ficha.

    Só vale quando: a `Defesa` encosta no pé da página (> 140pt do rodapé), a página seguinte
    começa com corpo de ficha e os atributos aparecem ANTES da próxima `Defesa`. Depois de uma
    `Defesa` começa outra criatura, e juntar ali seria colar atributo do vizinho.
    """
    if not ({'atributos', 'PV'} & set(ficha.get('faltando', []))):
        return None
    # Ficha completa imprime Perícias/Equipamento/Tesouro DEPOIS dos atributos. Se algum deles
    # já aparece, o corpo não está truncado: a página seguinte é de outro assunto.
    # Faltar PV é sinal de truncamento por si só: a costura pode ter trazido o tesouro da
    # página seguinte (Dreamfyre), e aí `RE_FIM_DE_CORPO` casaria e abortaria a junção.
    if 'PV' not in ficha.get('faltando', []) and RE_FIM_DE_CORPO.search(ficha.get('texto', '')):
        return None
    partes = []
    lista = blocos(proxima)
    # Duas colunas podem abrir no topo: em DB-0207 p. 73 o título de OUTRA criatura ("A Besta da
    # Floresta") fica 2pt acima do corpo que continua a ficha. A coluna da continuação é a que
    # traz texto de corpo, não a que traz um nome solto — por isso o critério é o volume de texto.
    ordem = ordem_de_leitura(lista)
    cabeca = [b for b in lista if b['y0'] <= 150]
    if not cabeca:
        return None  # a página seguinte não abre com corpo de ficha
    # Corpo de ficha se reconhece pelo vocabulário do bloco (`Pontos de Vida`, `Deslocamento`,
    # `Corpo a Corpo`, os seis atributos), não pelo tamanho: na p. 73 a coluna vizinha abre com
    # 338 caracteres de PROSA de outra criatura, mais longa que o corpo do Gambá.
    corpo_de_ficha = [
        b for b in cabeca
        if re.search(r'Pontos [Dd]e [Vv]ida|Deslocamento|Corpo a Corpo|[ÀA] Dist[âa]ncia|For\s*' + VALOR_CHARS, b['texto'])
    ]
    if corpo_de_ficha:
        abertura = max(corpo_de_ficha, key=lambda b: len(b['texto']))
        candidatos = [b for b in ordem if sobrepoe(abertura, b) >= 0.3]
    else:
        candidatos = ordem
    for bloco in candidatos:
        if RE_SO_NUMERO.match(limpa(bloco['texto'])):
            continue
        achatado = re.sub(r'\s+', ' ', bloco['texto'])
        if RE_DEFESA.search(achatado) or eh_criatura_nova(bloco['texto']) or cabecalho_com_nd(bloco['texto']):
            return None
        partes.append(bloco['texto'])
        if RE_ATRIBUTOS_LINHA.search(achatado):
            return chr(10).join(limpa(p) for p in partes)
        if not corpo_de_ficha and bloco['y0'] > 720:
            return None
    return None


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
    pendente = None
    for numero in range(1, doc.page_count + 1):
        if args.limite and numero > args.limite:
            break
        pagina = doc[numero - 1]
        novas = fichas_da_pagina(numero, pagina, pendente)
        if numero < doc.page_count:
            proxima = doc[numero]
            for ficha in novas:
                extra = continuacao_de_corpo(ficha, proxima)
                if extra:
                    ficha['texto'] = ficha['texto'] + chr(10) + extra
                    ficha['continuacao_pagina'] = numero + 1
                    ficha['faltando'] = _faltando(ficha['texto'], ficha['nd'])
        fichas.extend(novas)
        pendente = cabecalho_pendente(pagina)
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
