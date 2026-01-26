# Script para criar o instalador do Assistencialize para Windows
# Autor: Assistencialize Team
# Data: 26/01/2026

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ASSISTENCIALIZE - BUILD INSTALADOR  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está no diretório correto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Erro: Execute este script na raiz do projeto!" -ForegroundColor Red
    exit 1
}

# Passo 1: Limpar builds anteriores
Write-Host "🧹 Limpando builds anteriores..." -ForegroundColor Yellow
if (Test-Path "dist") {
    Remove-Item -Path "dist" -Recurse -Force
    Write-Host "✅ Pasta dist removida" -ForegroundColor Green
}
if (Test-Path "build") {
    Remove-Item -Path "build" -Recurse -Force
    Write-Host "✅ Pasta build removida" -ForegroundColor Green
}
Write-Host ""

# Passo 2: Instalar dependências (se necessário)
Write-Host "📦 Verificando dependências..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependências..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Erro ao instalar dependências!" -ForegroundColor Red
        exit 1
    }
}
Write-Host "✅ Dependências OK" -ForegroundColor Green
Write-Host ""

# Passo 3: Build da aplicação React
Write-Host "⚛️  Compilando aplicação React..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erro ao compilar a aplicação!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Aplicação compilada com sucesso" -ForegroundColor Green
Write-Host ""

# Passo 4: Criar instalador Windows
Write-Host "🔨 Criando instalador Windows..." -ForegroundColor Yellow
npx electron-builder --win
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erro ao criar o instalador!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Instalador criado com sucesso" -ForegroundColor Green
Write-Host ""

# Passo 5: Copiar instalador para pasta public
Write-Host "📋 Copiando instalador para pasta public..." -ForegroundColor Yellow
$installerPath = Get-ChildItem -Path "dist" -Filter "Assistencialize Setup*.exe" | Select-Object -First 1
if ($installerPath) {
    Copy-Item -Path $installerPath.FullName -Destination "public\Assistencialize-Setup.exe" -Force
    Write-Host "✅ Instalador copiado para public\Assistencialize-Setup.exe" -ForegroundColor Green
} else {
    Write-Host "⚠️  Aviso: Instalador não encontrado em dist/" -ForegroundColor Yellow
}
Write-Host ""

# Passo 6: Exibir informações do instalador
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INSTALADOR CRIADO COM SUCESSO! 🎉   " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($installerPath) {
    $fileSize = [math]::Round($installerPath.Length / 1MB, 2)
    Write-Host "📦 Arquivo: $($installerPath.Name)" -ForegroundColor White
    Write-Host "📏 Tamanho: $fileSize MB" -ForegroundColor White
    Write-Host "📍 Localização: dist\$($installerPath.Name)" -ForegroundColor White
    Write-Host "📍 Cópia: public\Assistencialize-Setup.exe" -ForegroundColor White
}

Write-Host ""
Write-Host "🚀 Próximos passos:" -ForegroundColor Cyan
Write-Host "   1. Teste o instalador em uma máquina limpa" -ForegroundColor White
Write-Host "   2. Crie uma release no GitHub" -ForegroundColor White
Write-Host "   3. Faça upload do instalador para a release" -ForegroundColor White
Write-Host ""
Write-Host "📖 Leia INSTALADOR_WINDOWS.md para mais informações" -ForegroundColor Yellow
Write-Host ""
