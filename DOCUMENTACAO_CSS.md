# Documentação de CSS do Sistema

Esta documentação descreve os principais arquivos CSS e suas responsabilidades dentro do sistema.

## 1. `src/App.css`
Arquivo global da aplicação, geralmente utilizado para estilos de autenticação e reset básico (se hover).
*Atualmente vazio ou com poucas definições.*

## 2. `src/features/dashboard/components/Dashboard.css`
Controla o layout principal do Dashboard, incluindo:

*   **Layout Global (`.dashboard-container`)**: Flexbox coluna, tela cheia, fundo escuro (`#1B1B1B`).
*   **Barra de Título (`.title-bar`)**: Área superior com abas e controles de janela (Minimizar, Maximizar, Fechar).
*   **Abas (`.tab`)**: Estilo das abas do navegador interno (simulando Chrome/Browser).
*   **Barra de Navegação (`.nav-bar`)**: Botões de Voltar, Avançar e Reload, além do perfil do usuário.
*   **Sidebar (`.sidebar`)**:
    *   Largura fixa de **280px** (atualizado).
    *   Fundo `#1e1e24`.
    *   Borda direita sutil.
*   **Perfil de Usuário (`.user-profile`)**: Container para avatar e dropdown de menu.
*   **Menu Dropdown (`.user-menu-dropdown`)**: Menu flutuante com opções do usuário.

## 3. `src/features/dashboard/components/InstanceManager.css`
Estilos específicos do gerenciador de instâncias (Sidebar):

*   **Lista de Instâncias (`.instance-list`)**: Área com scroll para listar os WhatsApps conectados.
*   **Cartão da Instância (`.instance-card`)**:
    *   Fundo `#27272a`.
    *   Borda arredondada (`12px`).
    *   Efeito hover.
    *   Estado ativo com borda rosa (`#e91e63`).
*   **Avatar da Instância (`.instance-avatar`)**: Imagem redonda de 40px.
*   **Badge de Não Lido (`.unread-badge`)**: Indicador verde pulsante (`animation: pulse-green`).
*   **Texto da Instância (`.instance-name`)**: Fonte definida para **12px** (atualizado).
*   **Botão Adicionar Nova (`.add-new-btn`)**: Botão no rodapé da sidebar.
*   **Modo Colapsado (`.collapsed`)**: Ajustes para quando a sidebar está fechada (ícones centralizados, sem texto).

## 4. `src/features/billing/components/BillingPage.css`
Estilos da página de Checkout/Pagamento (Dark Mode):

*   **Container de Pagamento (`.billing-container`)**:
    *   Layout dividido em duas colunas (Esquerda: Planos, Direita: Pagamento).
    *   Fundo Preto Absoluto (`#000`) na esquerda e Zinco Escuro (`#18181b`) na direita.
*   **Tipografia**:
    *   Fonte *Inter*.
    *   Títulos grandes (`2rem`).
    *   Preços em destaque.
*   **Seleção de Plano (`.plan-item`)**:
    *   Cartões selecionáveis com "Radio Button" customizado.
    *   Borda e brilho Indigo (`#6366f1`) quando selecionado.
*   **Formulários (`.form-input`)**:
    *   Inputs modernos transparente com borda cinza (`#3f3f46`).
    *   Borda arredondada suave (**6px**).
    *   Foco em Indigo.
*   **Botões**:
    *   Toggle PIX/Cartão.
    *   Botão de Ação "Garantir agora" com gradiente roxo/indigo.
*   **Resumo do Pedido (`.order-summary`)**: Cálculos de total, desconto e timer de expiração (texto vermelho).

---
*Gerado automaticamente em 2026-01-21.*
