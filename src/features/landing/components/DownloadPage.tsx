import React, { useEffect } from 'react';
import './DownloadPage.css';

const DownloadPage: React.FC = () => {

    useEffect(() => {
        // Trigger download
        const timer = setTimeout(() => {
            const link = document.createElement('a');
            link.href = '/Assistencialize-Setup.exe';
            link.download = 'Assistencialize-Setup.exe';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="download-page">
            <div className="download-badge">Obrigado por escolher o Assistencialize</div>

            <h1 className="download-title">Você está a poucos passos de otimizar seu atendimento</h1>

            <p className="download-subtitle">
                Sua transferência deve começar automaticamente. Se não começar, <a href="#" className="download-link" onClick={(e) => e.preventDefault()}>clique aqui para baixar manualmente</a>.
            </p>

            <div className="steps-container">
                {/* Passo 1 */}
                <div className="step-card">
                    <span className="step-number">Passo 01</span>
                    <h3 className="step-title">Instalar</h3>
                    <p className="step-description">
                        Execute o arquivo baixado. Se aparecer uma mensagem de segurança, clique em "Mais informações" e "Executar assim mesmo".
                    </p>
                    <div className="step-visual">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ width: 48, height: 48, background: '#27272a', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #3f3f46' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                            </div>
                            <span style={{ color: '#555' }}>➜</span>
                            <div style={{ width: 48, height: 48, background: '#ff4081', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Passo 2 */}
                <div className="step-card">
                    <span className="step-number">Passo 02</span>
                    <h3 className="step-title">Executar</h3>
                    <p className="step-description">
                        O Assistencialize será instalado e abrirá automaticamente. Um atalho será criado na sua área de trabalho.
                    </p>
                    <div className="step-visual" style={{ background: 'linear-gradient(180deg, #18181b 0%, #000 100%)' }}>
                        <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, #18181b 0%, #27272a 100%)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 16px rgba(0,0,0,0.5)', border: '1px solid #3f3f46' }}>
                            <span style={{ fontWeight: '900', fontSize: 28, color: '#fff' }}>A</span>
                        </div>
                    </div>
                </div>

                {/* Passo 3 */}
                <div className="step-card">
                    <span className="step-number">Passo 03</span>
                    <h3 className="step-title">Iniciar</h3>
                    <p className="step-description">
                        Faça login na sua conta. Se ainda não tiver uma, você pode criar gratuitamente dentro do aplicativo.
                    </p>
                    <div className="step-visual" style={{ background: '#09090b', alignItems: 'flex-end', paddingBottom: 0 }}>
                        <div style={{ background: '#18181b', border: '1px solid #27272a', borderTopLeftRadius: 12, borderTopRightRadius: 12, width: '80%', padding: '16px', paddingBottom: '32px' }}>
                            <div style={{ height: 8, background: '#3f3f46', borderRadius: 4, marginBottom: 16, width: '60%' }}></div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <div style={{ height: 32, flex: 1, background: '#27272a', borderRadius: 6 }}></div>
                                <div style={{ height: 32, flex: 1, background: '#ff4081', borderRadius: 6 }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DownloadPage;
