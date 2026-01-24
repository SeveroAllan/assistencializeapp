import React, { useState } from 'react';
import { AVAILABLE_APPS, TabType } from '../types/tabs';
import './HomeScreen.css';

interface HomeScreenProps {
    instanceName: string;
    onAppSelect: (appType: TabType) => void;
    onSearch: (query: string) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ instanceName, onAppSelect, onSearch }) => {
    const [query, setQuery] = useState('');

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && query.trim()) {
            onSearch(query);
        }
    };

    return (
        <div className="home-screen">
            <div className="home-header">
                <div className="home-logo">
                    <svg width="60" height="60" viewBox="0 0 67 70" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M33.7617 0C52.1186 0.000140639 66.9999 14.8814 67 33.2383C67 51.5953 52.1187 66.4764 33.7617 66.4766C28.8278 66.4765 24.1428 65.3985 19.9297 63.4678L2.18066 68.9766L0 69.6523L0.5625 67.4404L5.01367 49.9307C2.15895 45.0243 0.523438 39.3204 0.523438 33.2383C0.52353 14.8813 15.4047 4.74174e-05 33.7617 0ZM33.7617 2.55664C16.8168 2.55669 3.08017 16.2934 3.08008 33.2383C3.08008 39.0589 4.7002 44.4972 7.5127 49.1318L7.83398 49.2139L3.60254 65.8594L19.874 60.8076L19.9561 60.6465C24.1042 62.7402 28.7935 63.9199 33.7617 63.9199C50.7066 63.9198 64.4434 50.1832 64.4434 33.2383C64.4433 16.2934 50.7065 2.55678 33.7617 2.55664ZM46.0459 49.1963H39.707L37.7861 40.3594H30.0537L28.1328 49.1963H22.1299L30.2939 15.5791H37.7373L46.0459 49.1963ZM31.3506 34.7412H36.585L33.9443 22.4473L31.3506 34.7412Z" fill="#e91e63" />
                    </svg>
                    <h1>assistencialize</h1>
                </div>
                {/* <p className="home-subtitle">Área de trabalho - {instanceName}</p> */}
            </div>

            <div className="search-bar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="11" cy="11" r="8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <input
                    type="text"
                    placeholder="Pesquise no Google ou digite um URL"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
            </div>

            <div className="apps-section">
                <h2 className="section-title">Sugestões do Assistencialize</h2>
                <div className="apps-grid">
                    {AVAILABLE_APPS.map((app) => (
                        <button
                            key={app.type}
                            className="app-card"
                            onClick={() => onAppSelect(app.type)}
                        >
                            <div className="app-icon">
                                <img
                                    src={app.icon}
                                    alt={app.title}
                                    style={{ width: '28px', height: '28px', objectFit: 'contain', borderRadius: '4px' }}
                                />
                            </div>
                            {/* <div className="app-info">
                                <h3 className="app-title">{app.title}</h3>
                                <p className="app-description">{app.description}</p>
                            </div> */}
                            {/* Mimicking the image which seems to show simpler tiles or keep existing if better */}
                            {/* The image shows Icon + Name below. Our current app-card has side-by-side or similar. 
                                Let's stick to existing app-card but maybe simplify it if CSS allows. 
                                I will keep existing structure for now, but CSS updates might be needed for 'grid' look like image.
                                Actually the image has Icon above Text.
                            */}
                            <div className="app-info-centered">
                                <span className="app-title-simple">{app.title}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="home-footer">
                {/* <p>Clique em uma ferramenta para abrir em uma nova aba</p> */}
            </div>
        </div>
    );
};

export default HomeScreen;
