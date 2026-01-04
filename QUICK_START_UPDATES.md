# 🚀 Quick Start - Auto-Update

## Publicar Nova Versão

### Método Rápido (Script Automatizado):

```powershell
# Configure o token do GitHub (apenas uma vez)
$env:GH_TOKEN = "seu-token-github"

# Publique a nova versão
.\publish.ps1 -NewVersion "0.2.0"
```

### Método Manual:

```powershell
# 1. Configure o token
$env:GH_TOKEN = "seu-token-github"

# 2. Atualize a versão no package.json
# Edite manualmente: "version": "0.2.0"

# 3. Build e publique
npm run build
npm run electron:build -- --publish always
```

## Configuração Inicial

### 1. Obter Token do GitHub

1. Acesse: https://github.com/settings/tokens
2. "Generate new token (classic)"
3. Marque: `repo` (Full control of private repositories)
4. Copie o token

### 2. Configurar package.json

Atualize em `package.json`:

```json
"build": {
  "publish": [
    {
      "provider": "github",
      "owner": "SEU-USUARIO",
      "repo": "assistencialize-app",
      "private": false
    }
  ]
}
```

## Como Funciona

1. **Usuário abre o app** → Verifica atualizações automaticamente
2. **Nova versão disponível** → Download automático
3. **Download completo** → Notificação aparece
4. **Usuário clica "Reiniciar e Instalar"** → App atualiza

## Testar Atualizações

1. Instale a versão atual (ex: 0.1.0)
2. Publique uma nova versão (ex: 0.2.0)
3. Abra a versão 0.1.0 instalada
4. Aguarde ~5 segundos
5. Notificação deve aparecer

## Arquivos Importantes

- `public/electron.js` - Lógica do auto-updater
- `src/features/updates/components/UpdateNotification.tsx` - UI de notificação
- `package.json` - Configuração de publicação
- `AUTO_UPDATE_GUIDE.md` - Documentação completa

## Troubleshooting

**Atualização não aparece?**
- Verifique se incrementou a versão no package.json
- Confirme que o GitHub Release foi criado
- Veja os logs em: `%APPDATA%\Assistencialize\logs\`

**Erro ao publicar?**
- Verifique o token do GitHub
- Confirme que o repositório existe
- Verifique permissões do token

## Documentação Completa

Veja `AUTO_UPDATE_GUIDE.md` para informações detalhadas.
