# 📦 Instalador Windows - Assistencialize

## ✅ Instalador Criado com Sucesso!

O instalador do Assistencialize para Windows foi criado com sucesso usando **Electron Builder** e **NSIS**.

### 📍 Localização do Instalador

- **Pasta dist**: `dist\Assistencialize Setup 0.2.0.exe` (101 MB)
- **Pasta public**: `public\Assistencialize-Setup.exe` (cópia para distribuição)

### 🎯 Características do Instalador

✨ **Recursos Incluídos:**
- ✅ Instalador NSIS personalizado
- ✅ Opção de escolher diretório de instalação
- ✅ Criação automática de atalho na área de trabalho
- ✅ Criação automática de atalho no menu iniciar
- ✅ Ícone personalizado do aplicativo
- ✅ Tela de licença durante a instalação
- ✅ Opção de executar o app após a instalação
- ✅ Desinstalador incluído

### 📋 Como Usar o Instalador

1. **Execute** o arquivo `Assistencialize-Setup.exe`
2. **Aceite** os termos de licença
3. **Escolha** o diretório de instalação (ou use o padrão)
4. **Aguarde** a instalação ser concluída
5. **Execute** o Assistencialize pelo atalho criado

### 🔄 Como Gerar Novamente o Instalador

Se você precisar gerar o instalador novamente (após fazer alterações no código):

```powershell
# 1. Fazer o build da aplicação React
npm run build

# 2. Criar o instalador Windows
npx electron-builder --win
```

Ou usar o comando combinado:

```powershell
npm run electron:build
```

### 📦 Estrutura de Arquivos Gerados

```
dist/
├── Assistencialize Setup 0.2.0.exe      # Instalador NSIS (101 MB)
├── Assistencialize Setup 0.2.0.exe.blockmap  # Mapa de blocos para atualizações
├── latest.yml                            # Metadados para auto-update
└── win-unpacked/                         # Versão descompactada (para testes)
    └── Assistencialize.exe               # Executável principal
```

### 🚀 Distribuição

#### Opção 1: Distribuição Manual
- Compartilhe o arquivo `Assistencialize-Setup.exe` diretamente
- Tamanho: ~101 MB
- Usuários executam e seguem o assistente de instalação

#### Opção 2: GitHub Releases (Recomendado)
O projeto já está configurado para publicar no GitHub:

```powershell
# Publicar nova versão no GitHub
npm run publish
```

Ou manualmente:
1. Crie uma nova release no GitHub
2. Faça upload do arquivo `Assistencialize Setup 0.2.0.exe`
3. Compartilhe o link da release

#### Opção 3: Auto-Update
O instalador já está configurado para auto-update via GitHub Releases:
- Quando você publicar uma nova versão no GitHub
- Os usuários serão notificados automaticamente
- Podem atualizar com um clique

### 🔧 Configurações do Instalador

As configurações estão em `package.json` na seção `build`:

```json
{
  "build": {
    "appId": "com.assistencialize.app",
    "productName": "Assistencialize",
    "win": {
      "target": "nsis",
      "icon": "assets/icon.png"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": true,
      "createStartMenuShortcut": true,
      "license": "LICENSE.txt"
    }
  }
}
```

### 📝 Personalizações Disponíveis

Para personalizar o instalador, edite `package.json`:

- **Ícone**: Altere `assets/icon.png`
- **Nome do produto**: Altere `productName`
- **Licença**: Edite `LICENSE.txt`
- **Instalação em um clique**: Mude `oneClick` para `true`
- **Atalhos**: Configure `createDesktopShortcut` e `createStartMenuShortcut`

### 🎨 Recursos Visuais

- **Ícone do App**: `assets/icon.png` (512x512px)
- **Ícone do Instalador**: `assets/icon.ico`
- **Tela de Licença**: `LICENSE.txt`

### ⚡ Próximos Passos

1. **Testar o Instalador**
   - Execute `Assistencialize-Setup.exe` em uma máquina limpa
   - Verifique se todos os recursos funcionam corretamente

2. **Criar Release no GitHub**
   - Vá para: https://github.com/SeveroAllan/assistencializeapp/releases
   - Clique em "Draft a new release"
   - Faça upload do instalador
   - Publique a release

3. **Configurar Auto-Update** (Opcional)
   - O sistema já está configurado
   - Basta publicar novas versões no GitHub
   - Os usuários receberão notificações automáticas

### 🐛 Solução de Problemas

**Erro: "Windows protected your PC"**
- Isso é normal para apps não assinados digitalmente
- Clique em "More info" → "Run anyway"
- Para evitar isso, você precisaria de um certificado de assinatura de código

**Erro durante a instalação**
- Verifique se há espaço em disco suficiente (~200 MB)
- Execute como administrador se necessário
- Desative temporariamente o antivírus

**App não inicia após instalação**
- Verifique se o .NET Framework está instalado
- Reinstale o aplicativo
- Verifique os logs em `%APPDATA%\Assistencialize\logs`

### 📊 Informações Técnicas

- **Versão**: 0.2.0
- **Plataforma**: Windows x64
- **Electron**: 25.9.8
- **Tamanho do Instalador**: ~101 MB
- **Tamanho Instalado**: ~200 MB
- **Formato**: NSIS (Nullsoft Scriptable Install System)

### 📞 Suporte

Para mais informações sobre o Electron Builder:
- Documentação: https://www.electron.build/
- Configuração Windows: https://www.electron.build/configuration/win
- Configuração NSIS: https://www.electron.build/configuration/nsis

---

**Criado em**: 26/01/2026  
**Versão do Instalador**: 0.2.0  
**Status**: ✅ Pronto para distribuição
