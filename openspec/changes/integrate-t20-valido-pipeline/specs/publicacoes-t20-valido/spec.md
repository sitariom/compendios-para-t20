# publicacoes-t20-valido Specification

## Purpose
Define o contrato arquitetural para descoberta, revalidação legada, segregação hierárquica e certificação 1-por-1 das 26 publicações individuais de `T20_valido`.

## ADDED Requirements

### Requirement: Descoberta e Registro Canônico de Publicações `T20_valido`
`scripts/catalogo-init.js` SHALL descobrir automaticamente os PDFs da pasta configurada em `T20_VALIDO_PATH` sem disparar downloads de arquivos *cloud-only* do OneDrive, mapeando cada publicação para um ID estável `PUB-*` com destino hierárquico sob `packs/publicacoes/<slug>/`.

#### Scenario: Inicialização do catálogo com fonte `T20_valido`
- **GIVEN** a existência da pasta `C:\Users\simoe\OneDrive\Documentos\t20\T20\T20_valido`
- **WHEN** `npm run catalogo:init` é executado sem `--hash-all`
- **THEN** todas as publicações ainda não processadas são registradas em `catalogo/catalogo.json` e `catalogo/CATALOGO.md` com status `REGISTRADO`
- **AND** scripts `inject-pub-*.js` e `validate-pub-*.js` são reconhecidos como produtores de artefatos `CRIADO_AGENTE`

### Requirement: Revalidação e Migração Canônica do Acervo Legado por Publicação
Ao processar uma publicação `PUB-*` que já possua documentos em `Ameacas_T20`, `Itens_T20`, `Diarios_T20`, `Tabelas_T20` ou `Macros_T20`, `scripts/legacy-revalidator.js` SHALL migrar e revalidar esses documentos preservando seus `_id`s válidos de 16 caracteres, reescrevendo eventuais `@UUID[...]` e removendo as cópias antigas dos packs legados somente após persistência verificada nos packs hierárquicos destino.

#### Scenario: Migração e revalidação de atores legados
- **GIVEN** atores ou itens legados vinculados à publicação em `Ameacas_T20` ou `Itens_T20`
- **WHEN** o injetor da publicação executa a revalidação canônica
- **THEN** cada ator migrado passa a possuir 34/34 perícias (`nobr` em `int`), token 2-Minute Tabletop PNG em `assets/tokens/`, ícones de subitens verificados em `scripts/valid-system-icons.json`, `defesa.base = value - des`, equipamentos instanciados com `equipado: false` e zero subdocumentos órfãos
- **AND** nenhuma duplicata permanece nos packs legados raiz
