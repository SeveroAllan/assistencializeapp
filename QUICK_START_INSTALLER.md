# 🚀 Quick Start - Instalador Windows

## Criar Novo Instalador

### Opção 1: Script Automatizado (Recomendado)
```powershell
.\build-installer.ps1
```

### Opção 2: Comandos Manuais
```powershell
# Build da aplicação
npm run build

# Criar instalador
npx electron-builder --win
```

### Opção 3: Comando Único
```powershell
npm run electron:build
```

## Localização do Instalador

- **Instalador**: `dist\Assistencialize Setup 0.2.0.exe`
- **Cópia**: `public\Assistencialize-Setup.exe`

## Distribuir

1. Teste o instalador
2. Crie uma release no GitHub
3. Faça upload do `.exe`
4. Compartilhe o link

## Documentação Completa

Leia `INSTALADOR_WINDOWS.md` para informações detalhadas.

---

**Versão**: 0.2.0 | **Tamanho**: ~101 MB | **Status**: ✅ Pronto
