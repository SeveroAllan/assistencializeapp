import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const LandingPage: React.FC = () => {
    const navigate = useNavigate();
    const [scrollProgress, setScrollProgress] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY;
            const windowHeight = window.innerHeight;
            // Calculate progress from 0 to 1 based on first screen scroll
            const progress = Math.min(scrollPosition / (windowHeight * 0.5), 1);
            setScrollProgress(progress);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleStart = () => {
        navigate('/download');
    };

    return (
        <div className="landing-container">
            {/* Header */}
            <header className="landing-header">
                <div className="brand-name">Assistencialize</div>
                <button className="header-cta" onClick={handleStart}>
                    Começar grátis
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                </button>
            </header>

            {/* Hero Section - Full Screen */}
            <section className="hero-fullscreen">
                <div className="hero-content-center">
                    <span className="hero-label">Feito para secretárias remotas</span>
                    <h1 className="hero-title">
                        Experimente como é atender múltiplos WhatsApp
                        <span className="highlight-text">sem trocar de tela</span>
                    </h1>

                    <div className="hero-actions">
                        <button className="btn-primary" onClick={handleStart}>
                            Começar grátis
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                        </button>
                        <button className="btn-secondary">
                            Agendar demonstração
                        </button>
                    </div>
                </div>

                {/* Central Content Area - Thumbnail transitions to Cards */}
                <div className="central-showcase">
                    {/* Thumbnail Image */}
                    <div
                        className="thumbnail-container"
                        style={{
                            opacity: 1 - scrollProgress,
                            transform: `scale(${1 - scrollProgress * 0.2})`,
                            pointerEvents: scrollProgress > 0.5 ? 'none' : 'auto'
                        }}
                    >
                        <img src="/imgs/capa-assistencialize.png" alt="Assistencialize Interface" className="thumbnail-image" />
                    </div>

                    {/* Feature Cards - Appear on scroll */}
                    <div
                        className="cards-showcase"
                        style={{
                            opacity: scrollProgress,
                            transform: `translateY(${(1 - scrollProgress) * 50}px)`,
                            pointerEvents: scrollProgress < 0.5 ? 'none' : 'auto'
                        }}
                    >
                        <div className="feature-card" style={{ animationDelay: '0s' }}>
                            <img src="/imagem-carrossel-1.png" alt="Feature 1" className="card-image" />
                        </div>
                        <div className="feature-card" style={{ animationDelay: '0.1s' }}>
                            <img src="/imagem-carrossel-2.png" alt="Feature 2" className="card-image" />
                        </div>
                        <div className="feature-card" style={{ animationDelay: '0.2s' }}>
                            <img src="/imagem-carrossel-3.png" alt="Feature 3" className="card-image" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Spacer for scroll effect */}
            <div className="scroll-spacer"></div>

            {/* Footer Info */}
            <footer className="landing-footer">
                <div className="footer-content">
                    <span className="footer-brand">Assistencialize by Grupo Crivo</span>
                    <span className="footer-text">Todos os direitos reservados</span>
                </div>
                <div className="footer-contact">
                    <span>Fale conosco:</span>
                    <a href="mailto:contato@grupocrivo.com.br">contato@grupocrivo.com.br</a>
                    <span>+55 (51) 9 8195-0135</span>
                </div>
            </footer>

            {/* FAB - Chat */}
            <button className="fab-chat" title="Chat com suporte">
                <svg className="fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    <path d="M12 11h.01" />
                    <path d="M8 11h.01" />
                    <path d="M16 11h.01" />
                </svg>
            </button>
        </div>
    );
};

export default LandingPage;
