/**
 * Auto-updater Configuration
 * Configurações para o sistema de atualização automática
 */

export const AUTO_UPDATER_CONFIG = {
    // Verificar atualizações automaticamente ao iniciar
    checkOnStart: true,

    // Intervalo para verificar atualizações (em milissegundos)
    // 4 horas = 4 * 60 * 60 * 1000
    checkInterval: 4 * 60 * 60 * 1000,

    // Baixar automaticamente quando uma atualização estiver disponível
    autoDownload: true,

    // Instalar automaticamente após o download (requer reinicialização)
    autoInstallOnAppQuit: true,

    // Permitir downgrade de versão
    allowDowngrade: false,

    // Permitir versões de pré-lançamento (beta, alpha, etc)
    allowPrerelease: false,
};

export const UPDATE_MESSAGES = {
    checking: 'Verificando atualizações...',
    available: 'Nova atualização disponível!',
    notAvailable: 'Você está usando a versão mais recente.',
    downloaded: 'Atualização baixada. Será instalada ao reiniciar o aplicativo.',
    error: 'Erro ao verificar atualizações.',
};
