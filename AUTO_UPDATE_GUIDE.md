# Sistema de Auto-Atualização - Assistencialize

Este documento explica como funciona o sistema de auto-atualização implementado e como publicar novas versões.

## 📋 O que foi implementado

### 1. **Configuração do electron-updater**
- ✅ Instalado `electron-updater` e `electron-log`
- ✅ Configurado auto-download e auto-install
- ✅ Sistema desabilitado em modo desenvolvimento

### 2. **Backend (Electron Main Process)**
- ✅ Listeners para todos os eventos de atualização
- ✅ Verificação automática 3 segundos após o app carregar
- ✅ IPC handlers para controle manual de atualizações
- ✅ Logs detalhados de todo o processo

### 3. **Frontend (React)**
- ✅ Componente `UpdateNotification` com UI premium
- ✅ Notificações para diferentes estados (verificando, disponível, baixando, pronto)
- ✅ Barra de progresso durante o download
- ✅ Botões para instalar agora ou depois
- ✅ Animações suaves e design glassmorphism

### 4. **Preload Bridge**
- ✅ APIs expostas para o frontend interagir com o updater
- ✅ Tipos TypeScript completos

## 🚀 Como Publicar Atualizações

### Opção 1: GitHub Releases (Recomendado)

#### Passo 1: Configurar o package.json

No `package.json`, atualize a seção `build.publish`:

```json
"publish": [
  {
    "provider": "github",
    "owner": "SEU-USUARIO-GITHUB",
    "repo": "assistencialize-app",
    "private": false
  }
]
```

#### Passo 2: Gerar Token do GitHub

1. Acesse: https://github.com/settings/tokens
2. Clique em "Generate new token (classic)"
3. Marque o escopo `repo` (acesso total aos repositórios)
4. Copie o token gerado

#### Passo 3: Configurar Variável de Ambiente

No Windows PowerShell:
```powershell
$env:GH_TOKEN="seu-token-aqui"
```

Ou adicione ao sistema permanentemente:
```powershell
[System.Environment]::SetEnvironmentVariable('GH_TOKEN', 'seu-token-aqui', 'User')
```

#### Passo 4: Atualizar Versão

Edite o `package.json` e incremente a versão:
```json
{
  "version": "0.2.0"  // Era 0.1.0
}
```

#### Passo 5: Build e Publicar

```powershell
# Build da aplicação
npm run build

# Build do Electron e publicar
npm run electron:build -- --publish always
```

O `electron-builder` irá:
1. Criar os instaladores (NSIS para Windows, DMG para Mac)
2. Criar um release no GitHub automaticamente
3. Fazer upload dos arquivos
4. Gerar o arquivo `latest.yml` com informações da atualização

### Opção 2: Servidor Próprio

Se preferir hospedar em seu próprio servidor:

#### 1. Configurar o package.json

```json
"publish": [
  {
    "provider": "generic",
    "url": "https://seu-servidor.com/updates"
  }
]
```

#### 2. Estrutura de Arquivos no Servidor

```
https://seu-servidor.com/updates/
├── latest.yml              # Informações da última versão
├── Assistencialize-0.2.0.exe
└── Assistencialize-0.2.0.exe.blockmap
```

#### 3. Exemplo de latest.yml

```yaml
version: 0.2.0
files:
  - url: Assistencialize-0.2.0.exe
    sha512: [hash-do-arquivo]
    size: 123456789
path: Assistencialize-0.2.0.exe
sha512: [hash-do-arquivo]
releaseDate: '2026-01-04T18:30:00.000Z'
```

## 🔄 Fluxo de Atualização

### Para o Usuário:

1. **App inicia** → Verifica atualizações automaticamente após 3 segundos
2. **Atualização encontrada** → Notificação aparece no canto superior direito
3. **Download automático** → Barra de progresso mostra o andamento
4. **Download completo** → Usuário escolhe:
   - "Instalar Depois" → Instala quando fechar o app
   - "Reiniciar e Instalar" → Fecha e instala imediatamente

### Tecnicamente:

```
1. autoUpdater.checkForUpdates()
   ↓
2. 'update-available' event
   ↓
3. autoUpdater.downloadUpdate() (automático)
   ↓
4. 'download-progress' events (0-100%)
   ↓
5. 'update-downloaded' event
   ↓
6. Usuário clica "Reiniciar e Instalar"
   ↓
7. autoUpdater.quitAndInstall()
```

## 📝 Configurações Importantes

### No electron.js:

```javascript
autoUpdater.autoDownload = true;           // Baixar automaticamente
autoUpdater.autoInstallOnAppQuit = true;   // Instalar ao fechar
```

### Intervalo de Verificação:

Por padrão, verifica apenas ao iniciar. Para verificar periodicamente:

```javascript
// Verificar a cada 4 horas
setInterval(() => {
  if (!isDev) {
    autoUpdater.checkForUpdates();
  }
}, 4 * 60 * 60 * 1000);
```

## 🧪 Testando Atualizações

### Em Desenvolvimento:

O auto-updater está desabilitado em modo dev. Para testar:

1. Build da aplicação: `npm run electron:build`
2. Instale a versão 0.1.0
3. Publique a versão 0.2.0
4. Abra a versão 0.1.0 instalada
5. Aguarde a notificação de atualização

### Forçar Verificação Manual:

Adicione um botão no Dashboard:

```tsx
const handleCheckUpdates = async () => {
  if (window.electron?.autoUpdater) {
    await window.electron.autoUpdater.checkForUpdates();
  }
};

<button onClick={handleCheckUpdates}>
  Verificar Atualizações
</button>
```

## 🔐 Segurança

- ✅ Assinatura de código (code signing) recomendada para produção
- ✅ Verificação de hash SHA512 automática
- ✅ HTTPS obrigatório para downloads
- ✅ Validação de versão semântica

### Configurar Code Signing (Windows):

```json
"win": {
  "certificateFile": "path/to/certificate.pfx",
  "certificatePassword": "senha-do-certificado"
}
```

## 📊 Monitoramento

Logs são salvos automaticamente em:

**Windows:** `%USERPROFILE%\AppData\Roaming\Assistencialize\logs\`

Para visualizar logs em tempo real:

```javascript
autoUpdater.logger.transports.file.level = 'debug';
```

## ⚠️ Troubleshooting

### "Update not available" mesmo com nova versão:

- Verifique se a versão no `package.json` foi incrementada
- Confirme que o `latest.yml` foi atualizado no servidor
- Limpe o cache: delete `%APPDATA%\Assistencialize\`

### Download falha:

- Verifique a URL do servidor
- Confirme que os arquivos estão acessíveis publicamente
- Verifique o firewall/antivírus

### Atualização não instala:

- Verifique permissões de administrador
- Confirme que `autoInstallOnAppQuit` está `true`
- Tente fechar completamente o app

## 📚 Recursos Adicionais

- [Documentação electron-updater](https://www.electron.build/auto-update)
- [Documentação electron-builder](https://www.electron.build/)
- [GitHub Releases API](https://docs.github.com/en/rest/releases)

## 🎯 Próximos Passos

1. **Configurar GitHub Token** e testar primeira publicação
2. **Implementar code signing** para builds de produção
3. **Adicionar changelog** nas notificações de atualização
4. **Configurar CI/CD** para builds automáticos
5. **Implementar analytics** para rastrear taxa de atualização
