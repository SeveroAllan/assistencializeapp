/**
 * Global type definitions for Electron APIs exposed via preload
 */

export interface UpdateStatus {
    status: 'checking' | 'available' | 'not-available' | 'downloading' | 'downloaded' | 'error';
    message: string;
    version?: string;
    progress?: number;
    error?: string;
}

export interface AutoUpdaterAPI {
    checkForUpdates: () => Promise<{ success: boolean; updateInfo?: any; error?: string }>;
    downloadUpdate: () => Promise<{ success: boolean; error?: string }>;
    installUpdate: () => Promise<{ success: boolean; error?: string }>;
    getAppVersion: () => Promise<string>;
    onUpdateStatus: (callback: (status: UpdateStatus) => void) => () => void;
}

export interface ElectronAPI {
    ipcRenderer: {
        send: (channel: string, data?: any) => void;
        on: (channel: string, func: (...args: any[]) => void) => void;
        removeAllListeners: (channel: string) => void;
    };
    openExternal: (url: string) => Promise<void>;
    autoUpdater: AutoUpdaterAPI;
}

declare global {
    interface Window {
        electron: ElectronAPI;
    }
}

export { };
