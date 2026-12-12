#!/usr/bin/env node
const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');
const { discoverPacksFromModuleJson } = require('./pack-discovery');

const ROOT_DIR = path.resolve(__dirname, '..');

const PACK_TYPES = {
  Ameacas_T20: 'actors',
  Itens_T20: 'items',
  Macros_T20: 'macros',
  Tabelas_T20: 'tables',
  Diarios_T20: 'journal',
  Playlist_T20: 'playlists'
};

// O mapa acima só cobre os packs legados de nome fixo. Pack hierárquico (`db-0123-equipamentos`)
// caía no default `documents` e a chave saía `!documents!<id>` num pack declarado como `Item` —
// o audit acusa "namespace esperado !items!" e o Foundry não abre o documento. O tipo está no
// module.json; é dele que o namespace tem de sair.
const TIPO_PARA_COLECAO = {
  Actor: 'actors',
  Item: 'items',
  JournalEntry: 'journal',
  RollTable: 'tables',
  Macro: 'macros',
  Playlist: 'playlists'
};

function colecaoDoPack(packName, declared) {
  if (PACK_TYPES[packName]) return PACK_TYPES[packName];
  return TIPO_PARA_COLECAO[(declared && declared.type) || ''] || 'documents';
}

async function packDirectory(packName, srcDir, destDir) {
  const sourcePath = path.join(srcDir, packName);
  if (!fs.existsSync(sourcePath)) {
    console.error(`Diretório fonte não encontrado: ${sourcePath}`);
    return;
  }

  const declared = discoverPacksFromModuleJson(ROOT_DIR).find(p => p.name === packName);
  const targetPath = declared ? declared.absPath : path.join(destDir, packName);
  console.log(`\n📦 Empacotando ${sourcePath} para ${targetPath}...`);

  fs.mkdirSync(targetPath, { recursive: true });

  const db = new ClassicLevel(targetPath, { valueEncoding: 'utf8' });
  await db.open();

  let folderCount = 0;
  let docCount = 0;
  let subDocCount = 0;

  // 1. Pack folders
  const foldersFile = path.join(sourcePath, '_folders.json');
  if (fs.existsSync(foldersFile)) {
    try {
      const folders = JSON.parse(fs.readFileSync(foldersFile, 'utf8'));
      for (const folder of folders) {
        const key = `!folders!${folder._id}`;
        await db.put(key, JSON.stringify(folder));
        folderCount++;
      }
    } catch (e) {
      console.error(`Erro ao carregar _folders.json:`, e.message);
    }
  }

  // 2. Pack docs
  const defaultCollection = colecaoDoPack(packName, declared);
  const files = fs.readdirSync(sourcePath).filter(f => f.endsWith('.json') && f !== '_folders.json');

  for (const f of files) {
    const fullPath = path.join(sourcePath, f);
    try {
      const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const dbKey = data._dbKey || `!${defaultCollection}!${data._id}`;
      const embedded = data._embedded || [];

      // Clean metadata before writing root doc
      delete data._dbKey;
      delete data._embedded;

      await db.put(dbKey, JSON.stringify(data));
      docCount++;

      // Write embedded documents
      if (Array.isArray(embedded)) {
        for (const item of embedded) {
          if (item.key && item.doc) {
            await db.put(item.key, JSON.stringify(item.doc));
            subDocCount++;
          }
        }
      }
    } catch (e) {
      console.error(`Erro ao processar ${f}:`, e.message);
    }
  }

  await db.close();
  console.log(`✅ ${packName} empacotado: ${docCount} documentos, ${folderCount} pastas, ${subDocCount} sub-documentos.`);
}

async function main() {
  const args = process.argv.slice(2);
  const target = args[0] || 'Macros_T20';
  const srcDir = 'src/packs';
  const destDir = 'packs';

  await packDirectory(target, srcDir, destDir);
}

main().catch(console.error);
