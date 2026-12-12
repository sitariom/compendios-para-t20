# Empacota o módulo para release no Windows (equivalente ao `npm run zip`, sem o binário `zip`).
#
# Inclui apenas o que o Foundry consome: `module.json`, `packs/`, `assets/` e o `CHANGELOG.md`.
# Ficam de fora `node_modules`, `catalogo`, `openspec`, `docs`, `src`, `referencias_*` e `.git`.
#
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-module-zip.ps1

param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot),
  [string]$OutFile = 'module.zip'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$destino = Join-Path $Root $OutFile
if (Test-Path $destino) { Remove-Item $destino -Force }

$incluir = @('module.json', 'CHANGELOG.md', 'assets', 'packs')

$zip = [System.IO.Compression.ZipFile]::Open($destino, [System.IO.Compression.ZipArchiveMode]::Create)
$total = 0
try {
  foreach ($item in $incluir) {
    $caminho = Join-Path $Root $item
    if (-not (Test-Path $caminho)) { Write-Warning "ausente: $item"; continue }

    if (Test-Path $caminho -PathType Leaf) {
      $entry = $item -replace '\\', '/'
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $caminho, $entry, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
      $total++
      continue
    }

    $arquivos = Get-ChildItem -LiteralPath $caminho -Recurse -File -Force
    foreach ($arquivo in $arquivos) {
      $relativo = $arquivo.FullName.Substring($Root.Length + 1) -replace '\\', '/'
      if ($relativo -match '/(LOCK)$') { continue }
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $arquivo.FullName, $relativo, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
      $total++
    }
  }
}
finally {
  $zip.Dispose()
}

$tamanho = (Get-Item $destino).Length / 1MB
Write-Output ("OK {0} arquivos, {1:N1} MB -> {2}" -f $total, $tamanho, $OutFile)
