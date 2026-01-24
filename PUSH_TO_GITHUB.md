# 🚀 Push para GitHub - Instruções

## ✅ Commit Criado com Sucesso!

Seu código foi commitado localmente com a mensagem:
```
feat: Implementar sistema de auto-atualização completo
```

**34 arquivos** foram adicionados/modificados, incluindo:
- ✅ Sistema de auto-atualização
- ✅ Componentes React
- ✅ Configurações do Electron
- ✅ Documentação completa

## 📤 Fazer Push para GitHub

### Opção 1: Usar GitHub CLI (Recomendado)

Se você tem o GitHub CLI instalado:

```powershell
gh auth login
git push -u origin main
```

### Opção 2: Usar Token de Acesso Pessoal

#### Passo 1: Gerar Token (se ainda não tem)

1. Acesse: https://github.com/settings/tokens
2. Clique em "Generate new token (classic)"
3. Configure:
   - **Note:** `Assistencialize Push`
   - **Scopes:** Marque `repo`
4. Copie o token

#### Passo 2: Configurar Credenciais

**Opção A - Usar Git Credential Manager (Mais Fácil):**

```powershell
# Fazer push (vai pedir credenciais)
git push -u origin main

# Quando pedir:
# Username: SeveroAllan
# Password: cole-seu-token-aqui
```

**Opção B - Configurar URL com Token:**

```powershell
# Configurar remote com token
git remote set-url origin https://SEU-TOKEN@github.com/SeveroAllan/assistencializeapp.git

# Fazer push
git push -u origin main
```

⚠️ **IMPORTANTE:** Substitua `SEU-TOKEN` pelo token que você copiou!

### Opção 3: Usar SSH (Mais Seguro)

Se você tem chave SSH configurada:

```powershell
# Mudar para SSH
git remote set-url origin git@github.com:SeveroAllan/assistencializeapp.git

# Fazer push
git push -u origin main
```

## 🔍 Verificar se Funcionou

Após o push, acesse:

**https://github.com/SeveroAllan/assistencializeapp**

Você deve ver:
- ✅ Todos os arquivos do projeto
- ✅ Commit: "feat: Implementar sistema de auto-atualização completo"
- ✅ 34 arquivos modificados

## 🎯 Próximos Passos

Depois que o código estiver no GitHub:

1. **Gerar Token para Auto-Update** (se ainda não fez)
   - https://github.com/settings/tokens
   - Scope: `repo`

2. **Configurar Token**
   ```powershell
   $env:GH_TOKEN = "seu-token"
   ```

3. **Publicar Primeira Versão**
   ```powershell
   .\publish.ps1 -NewVersion "0.1.0"
   ```

## ⚠️ Troubleshooting

### Erro 403: Permission Denied

**Causa:** Credenciais antigas ou incorretas

**Solução:**
```powershell
# Limpar credenciais antigas
git credential-manager delete https://github.com

# Tentar push novamente (vai pedir novas credenciais)
git push -u origin main
```

### Erro: Authentication Failed

**Causa:** Token inválido ou expirado

**Solução:**
1. Gerar novo token em: https://github.com/settings/tokens
2. Usar o novo token como senha

### Erro: Repository Not Found

**Causa:** Repositório não existe ou nome incorreto

**Solução:**
1. Verificar se o repositório existe: https://github.com/SeveroAllan/assistencializeapp
2. Se não existe, criar em: https://github.com/new
   - Nome: `assistencializeapp`
   - Público ou Privado (conforme preferir)
   - **NÃO** inicializar com README

## 📚 Recursos

- [GitHub Token](https://github.com/settings/tokens)
- [GitHub CLI](https://cli.github.com/)
- [Git Credential Manager](https://github.com/git-ecosystem/git-credential-manager)

---

**Precisa de ajuda?** Consulte a documentação do Git ou GitHub.
