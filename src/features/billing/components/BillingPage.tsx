import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './BillingPage.css';

interface BillingPageProps {
    onClose?: () => void;
    userEmail?: string | null;
}

const BillingPage: React.FC<BillingPageProps> = ({ onClose, userEmail }) => {
    const navigate = useNavigate();
    const [billingCycle, setBillingCycle] = useState<'yearly' | 'monthly'>('yearly');
    const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const plans = [
        {
            id: 'professional',
            name: 'Profissional',
            badge: 'Melhor opção',
            description: 'Ideal para assistentes que estão começando a criar uma carteira de clientes fixa.',
            price: billingCycle === 'yearly' ? '24,99' : '8,90',
            priceStrike: billingCycle === 'yearly' ? '29,90' : '29,90',
            period: billingCycle === 'yearly' ? 'em 12x ou R$299,90 por ano' : '1º mês, depois R$29,90/mês',
            paymentUrl: billingCycle === 'yearly'
                ? 'https://pay.kirvano.com/4865846e-0b37-4fcd-9e31-73a0a288f8a6'  // 299,90
                : 'https://pay.kirvano.com/f4c46d8a-ba9c-4a7c-811d-5cae87b8c2cd', // 29,90
            features: [
                '5 WhatsApp na mesma tela',
                'Comunidade vip Assistencialize',
                billingCycle === 'yearly' ? '2 meses gratis' : null,
                'Suporte prioritário'
            ].filter(Boolean)
        },
        {
            id: 'business',
            name: 'Empresária',
            description: 'Ideal para assistentes que escalaram sua carteira de clientes e precisam de muita agilidade.',
            price: billingCycle === 'yearly' ? '58,90' : '11,90',
            priceStrike: billingCycle === 'yearly' ? '69,90' : '69,90',
            period: billingCycle === 'yearly' ? 'em 12x ou R$699,90 por ano' : '1º mês, depois R$69,90/mês',
            paymentUrl: billingCycle === 'yearly'
                ? 'https://pay.kirvano.com/85fa222c-4709-4713-a54a-70105d8939b5'  // 699,90
                : 'https://pay.kirvano.com/af396ba2-0632-459a-b824-6d7c00915b8e', // 69,90
            features: [
                '18 WhatsApp na mesma tela',
                'Comunidade vip Assistencialize',
                billingCycle === 'yearly' ? '2 meses gratis' : null,
                'Suporte prioritário'
            ].filter(Boolean)
        },
        {
            id: 'owner',
            name: 'Dono',
            description: 'Ideal para quem quer liberdade total sem pagar mensalidade. O sistema se torna seu!',
            price: '977',
            priceStrike: null,
            period: 'pagamento único',
            paymentUrl: 'https://pay.kirvano.com/c0339270-73d6-48c4-b8a5-64ee59d77138', // 997
            isLifetime: true,
            features: [
                'WhatsApp ILIMITADOS na mesma tela',
                'Comunidade vip Assistencialize',
                '2 meses gratis',
                'Suporte prioritário'
            ]
        }
    ];

    const CheckIcon = () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ minWidth: '18px', marginTop: '2px' }}>
            <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
    );

    const handlePayment = (url: string) => {
        // Append user email if available
        let finalUrl = url;
        if (userEmail) {
            const separator = finalUrl.includes('?') ? '&' : '?';
            finalUrl = `${finalUrl}${separator}customer.email=${encodeURIComponent(userEmail)}`;
        }
        // Show payment page inside the app
        setIsLoading(true); // Start loading
        setPaymentUrl(finalUrl);
    };

    return (
        <div className="billing-container">
            {paymentUrl ? (
                /* Show Payment Webview */
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                    <div style={{ padding: '16px', background: '#09090b', borderBottom: '1px solid #27272a', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button
                            onClick={() => setPaymentUrl(null)}
                            style={{
                                background: '#27272a',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '8px 12px',
                                color: '#fff',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 600,
                                fontFamily: 'Manrope, sans-serif'
                            }}
                        >
                            ← Voltar aos planos
                        </button>
                        <span style={{ color: '#a1a1aa', fontSize: '13px' }}>Página de Pagamento</span>
                    </div>

                    {isLoading && (
                        <div className="payment-loading-overlay">
                            <div className="payment-spinner"></div>
                            <span className="payment-loading-text">Preparando com segurança...</span>
                        </div>
                    )}

                    <webview
                        src={paymentUrl}
                        style={{ width: '100%', height: '100%', flex: 1 }}
                        ref={(el: any) => {
                            if (el) {
                                el.addEventListener('did-start-loading', () => setIsLoading(true));
                                el.addEventListener('did-stop-loading', () => setIsLoading(false));
                            }
                        }}
                        {...({ allowpopups: "true" } as any)}
                    />
                </div>
            ) : (
                /* Show Billing Plans */
                <>
                    <div className="billing-header">
                        <div className="top-nav">
                            <span className="evolua-text">Evolua com o Assistencialize</span>
                            {onClose && (
                                <button className="back-btn" onClick={onClose}>
                                    ← Voltar
                                </button>
                            )}
                        </div>
                        <h1 className="main-title">Atualize para liberar recursos</h1>
                        <h2 className="sub-title">Você está utilizando a versão <span style={{ color: '#fff', fontWeight: 600 }}>Grátis</span> do Assistencialize.</h2>

                        <div className="billing-cycle-toggle">
                            <button
                                className={`toggle-btn ${billingCycle === 'yearly' ? 'active' : ''}`}
                                onClick={() => setBillingCycle('yearly')}
                            >
                                2 meses grátis <span className="discount-pill">-40%</span>
                            </button>
                            <button
                                className={`toggle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
                                onClick={() => setBillingCycle('monthly')}
                            >
                                Mensal
                            </button>
                        </div>
                    </div>

                    <div className="plans-grid">
                        {plans.map(plan => (
                            <div className="plan-card" key={plan.id}>
                                <div className="plan-header-row">
                                    <span className="plan-name">{plan.name}</span>
                                    {plan.badge && <span className="badge-best">{plan.badge}</span>}
                                </div>
                                <p className="plan-desc">{plan.description}</p>

                                <div className="price-container">
                                    {plan.priceStrike && <span className="price-strike">R$ {plan.priceStrike}</span>}
                                    <span className="price-current" style={{ color: '#ff4081' }}>R$ {plan.price}</span>
                                    <span className="price-period">{plan.period}</span>
                                </div>

                                <button className="action-btn" onClick={() => handlePayment(plan.paymentUrl)}>Experimentar grátis</button>

                                <div className="features-list">
                                    {plan.features.map((feat, i) => (
                                        <div className="feature-item" key={i}>
                                            <CheckIcon />
                                            <span style={{ textAlign: 'left' }}>{feat}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default BillingPage;
