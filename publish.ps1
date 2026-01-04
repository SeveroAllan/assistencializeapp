# Script para Publicar Nova Versão
# Execute este script no PowerShell

param(
    [Parameter(Mandatory=$true)]
    [string]$NewVersion,
    
    [Parameter(Mandatory=$false)]
    [string]$GithubToken
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Publicando Assistencialize v$NewVersion" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se o token do GitHub está configurado
if ($GithubToken) {
    $env:GH_TOKEN = $GithubToken
    Write-Host "✓ Token do GitHub configurado" -ForegroundColor Green
} elseif ($env:GH_TOKEN) {
    Write-Host "✓ Usando token do GitHub das variáveis de ambiente" -ForegroundColor Green
} else {
    Write-Host "✗ ERRO: Token do GitHub não encontrado!" -ForegroundColor Red
    Write-Host "  Configure com: `$env:GH_TOKEN='seu-token'" -ForegroundColor Yellow
    Write-Host "  Ou passe como parâmetro: .\publish.ps1 -NewVersion '0.2.0' -GithubToken 'seu-token'" -ForegroundColor Yellow
    exit 1
}

# Atualizar versão no package.json
Write-Host ""
Write-Host "1. Atualizando versão no package.json..." -ForegroundColor Yellow

$packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
$oldVersion = $packageJson.version
$packageJson.version = $NewVersion
$packageJson | ConvertTo-Json -Depth 100 | Set-Content "package.json"

Write-Host "   Versão: $oldVersion → $NewVersion" -ForegroundColor Green

# Build da aplicação React
Write-Host ""
Write-Host "2. Fazendo build da aplicação React..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Erro no build da aplicação!" -ForegroundColor Red
    exit 1
}

Write-Host "   ✓ Build concluído" -ForegroundColor Green

# Build e publicação do Electron
Write-Host ""
Write-Host "3. Criando build do Electron e publicando..." -ForegroundColor Yellow
Write-Host "   (Isso pode levar alguns minutos)" -ForegroundColor Gray

npm run electron:build -- --publish always

if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Erro ao publicar!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✓ Versão $NewVersion publicada!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor Cyan
Write-Host "1. Verifique o release no GitHub" -ForegroundColor White
Write-Host "2. Adicione notas de versão (changelog)" -ForegroundColor White
Write-Host "3. Teste a atualização em uma instalação antiga" -ForegroundColor White
Write-Host ""
