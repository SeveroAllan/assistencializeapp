import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import './Login.css'; // Reusing the same styles

import { useAuth } from '../context/AuthContext';

const Register = () => {
    const navigate = useNavigate();
    const { session } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    React.useEffect(() => {
        if (session) {
            navigate('/dashboard');
        }
    }, [session, navigate]);

    const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        if (password !== confirmPassword) {
            setError("As senhas não coincidem.");
            setLoading(false);
            return;
        }

        try {
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
            });

            if (error) {
                throw error;
            }

            if (data.session) {
                navigate('/dashboard');
            } else if (data.user) {
                // Email confirmation required case, or just user created
                setSuccessMessage("Conta criada com sucesso! Verifique seu e-mail.");
            }

        } catch (error: any) {
            setError(error.message || 'Ocorreu um erro ao criar a conta.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-content-wrapper">
                <div className="login-left">
                    <h1 className="login-title">Crie sua conta e<br />comece agora</h1>

                    <form onSubmit={handleRegister} className="login-form">
                        {error && <div className="error-message">{error}</div>}
                        {successMessage && <div className="success-message" style={{ color: '#4ade80', marginBottom: '16px', textAlign: 'center' }}>{successMessage}</div>}

                        <div className="input-group">
                            <label htmlFor="email">E-mail</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="exemplo@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="password">Senha</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="confirmPassword">Confirmar Senha</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <button type="submit" className="login-submit-btn" disabled={loading}>
                            {loading ? 'Criando conta...' : 'Criar conta'}
                        </button>

                        <div style={{ marginTop: '20px', textAlign: 'center' }}>
                            <span style={{ color: '#a1a1aa', fontSize: '14px' }}>Já tem uma conta? </span>
                            <Link to="/" style={{ color: '#fff', fontSize: '14px', textDecoration: 'underline' }}>
                                Entrar
                            </Link>
                        </div>
                    </form>
                </div>

                <div className="login-right">
                    <div className="image-container">
                        <img
                            src="/imgs/img-capa-login.png"
                            alt="Workspace"
                            className="login-image"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
