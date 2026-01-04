import React, { useEffect, useState } from 'react';
import type { UpdateStatus } from '../../../types/electron';
import './UpdateNotification.css';

const UpdateNotification: React.FC = () => {
    const [updateStatus, setUpdateStatus] = useState<UpdateStatus | null>(null);
    const [showNotification, setShowNotification] = useState(false);
    const [appVersion, setAppVersion] = useState<string>('');

    useEffect(() => {
        // Obter versão atual do app
        if (window.electron?.autoUpdater?.getAppVersion) {
            window.electron.autoUpdater.getAppVersion().then(setAppVersion);
        }

        // Escutar eventos de atualização
        if (window.electron?.autoUpdater?.onUpdateStatus) {
            const removeListener = window.electron.autoUpdater.onUpdateStatus((status: UpdateStatus) => {
                console.log('Update status:', status);
                setUpdateStatus(status);

                // Mostrar notificação para status relevantes
                if (['available', 'downloading', 'downloaded', 'error'].includes(status.status)) {
                    setShowNotification(true);
                }
            });

            return () => {
                if (removeListener) removeListener();
            };
        }
    }, []);

    const handleInstallUpdate = async () => {
        if (window.electron?.autoUpdater?.installUpdate) {
            await window.electron.autoUpdater.installUpdate();
        }
    };

    const handleDismiss = () => {
        setShowNotification(false);
    };

    if (!showNotification || !updateStatus) {
        return null;
    }

    return (
        <div className="update-notification">
            <div className="update-notification-content">
                <div className="update-notification-header">
                    <div className="update-icon">
                        {updateStatus.status === 'downloading' && (
                            <div className="spinner"></div>
                        )}
                        {updateStatus.status === 'available' && (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <polyline points="7 10 12 15 17 10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <line x1="12" y1="15" x2="12" y2="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                        {updateStatus.status === 'downloaded' && (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <polyline points="20 6 9 17 4 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                        {updateStatus.status === 'error' && (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <circle cx="12" cy="12" r="10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                    </div>

                    <div className="update-info">
                        <h3 className="update-title">
                            {updateStatus.status === 'available' && 'Atualização Disponível'}
                            {updateStatus.status === 'downloading' && 'Baixando Atualização'}
                            {updateStatus.status === 'downloaded' && 'Atualização Pronta'}
                            {updateStatus.status === 'error' && 'Erro na Atualização'}
                        </h3>
                        <p className="update-message">{updateStatus.message}</p>
                        {updateStatus.version && (
                            <p className="update-version">
                                Versão atual: {appVersion} → Nova versão: {updateStatus.version}
                            </p>
                        )}
                        {updateStatus.status === 'downloading' && updateStatus.progress !== undefined && (
                            <div className="update-progress">
                                <div className="update-progress-bar">
                                    <div
                                        className="update-progress-fill"
                                        style={{ width: `${updateStatus.progress}%` }}
                                    ></div>
                                </div>
                                <span className="update-progress-text">{Math.round(updateStatus.progress)}%</span>
                            </div>
                        )}
                    </div>

                    <button className="update-close" onClick={handleDismiss}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <line x1="18" y1="6" x2="6" y2="18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>

                {updateStatus.status === 'downloaded' && (
                    <div className="update-actions">
                        <button className="update-button update-button-secondary" onClick={handleDismiss}>
                            Instalar Depois
                        </button>
                        <button className="update-button update-button-primary" onClick={handleInstallUpdate}>
                            Reiniciar e Instalar
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UpdateNotification;
