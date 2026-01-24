import React from 'react';
import { useNavigate } from 'react-router-dom';
import BrowserShell from '../../../components/BrowserShell';
import './Onboarding.css';

const Onboarding = () => {
    const navigate = useNavigate();

    return (
        <BrowserShell activeTabTitle="Boas-vindas">
            <div className="onboarding-content">
                <h1 className="onboarding-title">
                    Você está a um passo da <span className="highlight">assistência com excelência</span>
                </h1>
                <p className="onboarding-subtitle">
                    Para começar, crie uma nova conta no Assistencialize, ou acesso uma que já existe.
                </p>
                <div className="onboarding-actions">
                    <button className="btn-primary" onClick={() => navigate('/register')}>
                        Crie uma nova conta
                    </button>
                    <button className="btn-text" onClick={() => navigate('/login')}>
                        Acessar minha conta
                    </button>
                </div>
            </div>
        </BrowserShell>
    );
};

export default Onboarding;
