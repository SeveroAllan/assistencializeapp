# 🚀 Configuração Final - Auto-Update Assistencialize

## ✅ Repositório Configurado

**GitHub:** https://github.com/SeveroAllan/assistencializeapp.git
- Owner: `SeveroAllan`
- Repo: `assistencializeapp`

## 📋 Próximos Passos

### 1️⃣ Gerar Token do GitHub (5 minutos)

1. Acesse: **https://github.com/settings/tokens**

2. Clique em **"Generate new token"** → **"Generate new token (classic)"**

3. Configure o token:
   - **Note:** `Assistencialize Auto-Update`
   - **Expiration:** `No expiration` (ou 1 ano)
   - **Scopes:** Marque apenas:
     - ✅ `repo` (Full control of private repositories)

4. Clique em **"Generate token"**

5. **COPIE O TOKEN** (você só verá uma vez!)
   - Exemplo: `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### 2️⃣ Configurar Token no PowerShell

Abra o PowerShell e execute:

```powershell
# Configurar token (temporário - só para esta sessão)
$env:GH_TOKEN = "cole-seu-token-aqui"

# OU configurar permanentemente (recomendado)
[System.Environment]::SetEnvironmentVariable('GH_TOKEN', 'cole-seu-token-aqui', 'User')
```

**⚠️ IMPORTANTE:** Substitua `cole-seu-token-aqui` pelo token que você copiou!

### 3️⃣ Testar a Configuração

```powershell
# Verificar se o token está configurado
echo $env:GH_TOKEN

# Deve mostrar: ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 4️⃣ Publicar Primeira Versão

```powershell
# Navegar até o diretório do projeto
cd "C:\Users\Allan\Documents\MICRO_SAAS\assistencialize-com-login"

# Publicar versão 0.1.0 usando o script automatizado
.\publish.ps1 -NewVersion "0.1.0"
```

**O que vai acontecer:**
1. ✅ Versão no `package.json` será atualizada para 0.1.0
2. ✅ Build da aplicação React será criado
3. ✅ Instalador do Electron será gerado
4. ✅ Release será criado no GitHub automaticamente
5. ✅ Arquivos serão enviados para o GitHub

### 5️⃣ Verificar no GitHub

Após a publicação, acesse:

**https://github.com/SeveroAllan/assistencializeapp/releases**

Você deve ver:
- 📦 Release `v0.1.0`
- 📄 Arquivo: `Assistencialize-Setup-0.1.0.exe`
- 📄 Arquivo: `latest.yml`

## 🎯 Publicar Próximas Versões

Sempre que quiser lançar uma atualização:

```powershell
# Exemplo: publicar versão 0.2.0
.\publish.ps1 -NewVersion "0.2.0"
```

**Todos os usuários que instalaram a versão 0.1.0 receberão a atualização automaticamente!** 🎉

## 🔍 Estrutura de Versionamento

Use **Semantic Versioning** (SemVer):

```
MAJOR.MINOR.PATCH
  │     │     │
  │     │     └─── Correções de bugs: 0.1.0 → 0.1.1
  │     └───────── Novas features: 0.1.0 → 0.2.0
  └─────────────── Mudanças incompatíveis: 0.1.0 → 1.0.0
```

**Exemplos:**
- `0.1.0` → `0.1.1` - Corrigiu bugs
- `0.1.0` → `0.2.0` - Adicionou nova feature
- `0.9.0` → `1.0.0` - Primeira versão estável

## 📊 Fluxo Completo

```
┌─────────────────────────────────────────────────────────┐
│ 1. VOCÊ DESENVOLVE                                      │
│    - Adiciona features                                  │
│    - Corrige bugs                                       │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 2. VOCÊ PUBLICA                                         │
│    .\publish.ps1 -NewVersion "0.2.0"                   │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 3. GITHUB RELEASE CRIADO                                │
│    https://github.com/SeveroAllan/assistencializeapp/  │
│    releases/tag/v0.2.0                                  │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 4. USUÁRIOS RECEBEM AUTOMATICAMENTE                     │
│    - App detecta nova versão                            │
│    - Download em background                             │
│    - Notificação aparece                                │
│    - Usuário instala com 1 clique                       │
└─────────────────────────────────────────────────────────┘
```

## 🛠️ Troubleshooting

### Erro: "GitHub token not found"
```powershell
# Configure o token novamente
$env:GH_TOKEN = "seu-token"
```

### Erro: "Repository not found"
- Verifique se o repositório existe
- Confirme que o nome está correto: `assistencializeapp`
- Verifique permissões do token

### Erro ao fazer build
```powershell
# Limpar cache e reinstalar dependências
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force build
Remove-Item -Recurse -Force dist
npm install
```

### Usuários não recebem atualização
- Verifique se a versão foi incrementada
- Confirme que o release foi criado no GitHub
- Aguarde alguns minutos (pode haver cache)

## 📞 Suporte

- **Documentação Completa:** `AUTO_UPDATE_GUIDE.md`
- **Referência Rápida:** `QUICK_START_UPDATES.md`
- **Logs do App:** `%APPDATA%\Assistencialize\logs\`

## ✅ Checklist Final

Antes de publicar a primeira versão:

- [ ] Token do GitHub configurado
- [ ] Testou: `echo $env:GH_TOKEN` mostra o token
- [ ] Repositório existe: https://github.com/SeveroAllan/assistencializeapp
- [ ] `package.json` tem owner: `SeveroAllan` e repo: `assistencializeapp`
- [ ] Pronto para executar: `.\publish.ps1 -NewVersion "0.1.0"`

---

**🎉 Tudo configurado! Agora é só gerar o token e publicar a primeira versão!**
