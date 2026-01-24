import React from 'react';

const SettingsPage: React.FC = () => {
    return (
        <div style={{ color: '#fff', padding: '40px', fontFamily: 'Manrope, sans-serif', height: '100%', overflow: 'auto', background: '#000' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Configurações</h1>
            <p style={{ color: '#a1a1aa' }}>Preferências do sistema.</p>

            <div style={{ marginTop: '24px', maxWidth: '600px' }}>
                <div style={{ background: '#18181b', padding: '24px', borderRadius: '12px', border: '1px solid #27272a', marginBottom: '16px' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '16px' }}>Sobre</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#a1a1aa', fontSize: '14px' }}>Versão do App</span>
                        <span style={{ color: '#fff', fontSize: '14px', fontWeight: 500 }}>1.0.0</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default SettingsPage;
