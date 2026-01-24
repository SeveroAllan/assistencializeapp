import React, { ReactNode } from 'react';
import '../features/dashboard/components/Dashboard.css';

interface BrowserShellProps {
    children: ReactNode;
    activeTabTitle?: string;
}

const BrowserShell: React.FC<BrowserShellProps> = ({ children, activeTabTitle = 'Nova Guia' }) => {
    return (
        <div className="dashboard-container">
            {/* HEADER: Tabs + Window Controls */}
            <div className="title-bar">
                <div className="tabs-container">
                    <div className="tab active" style={{ maxWidth: '200px' }}>
                        {/* Fake Favicon */}
                        <span className="tab-title">{activeTabTitle}</span>
                    </div>
                </div>

                <div className="window-controls">
                    <div className="control-btn minimize" onClick={() => window.electron?.ipcRenderer.send('window-minimize')} title="Minimizar">
                        <svg width="10" height="1" viewBox="0 0 10 1" fill="none" stroke="currentColor" strokeWidth="1.2">
                            <path d="M1 0.5H9" />
                        </svg>
                    </div>
                    <div className="control-btn maximize" onClick={() => window.electron?.ipcRenderer.send('window-maximize')} title="Expandir">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
                            <rect x="1" y="1" width="8" height="8" />
                        </svg>
                    </div>
                    <div className="control-btn close" onClick={() => window.electron?.ipcRenderer.send('window-close')} title="Fechar">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
                            <path d="M1 1L9 9M9 1L1 9" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* NAV BAR: Simple Mock */}
            <div className="nav-bar">
                <div className="nav-controls">
                    {/* Just decorative buttons for auth pages */}
                    <div className="nav-btn" style={{ opacity: 0.5 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                    </div>
                    <div className="nav-btn" style={{ opacity: 0.5 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                    </div>
                    <div className="nav-btn" style={{ opacity: 0.5 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>
                    </div>
                </div>

                {/* Fake Address Bar */}
                <div style={{
                    flex: 1,
                    margin: '0 12px',
                    background: '#27272a',
                    borderRadius: '16px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 12px',
                    color: '#71717a',
                    fontSize: '12px'
                }}>
                    <span role="img" aria-label="lock" style={{ marginRight: '6px', fontSize: '10px' }}>🔒</span>
                    assistencialize.com/{activeTabTitle?.toLowerCase().replace(/\s/g, '-')}
                </div>

                <div style={{ width: '32px' }}></div>
            </div>

            {/* WORKSPACE: Content */}
            <div className="workspace-area" style={{ background: '#000' }}>
                {/* No Sidebar for Auth Pages */}
                <main className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default BrowserShell;
